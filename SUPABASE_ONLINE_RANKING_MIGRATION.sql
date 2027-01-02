-- Arena de Aurin: base do ranking competitivo online.
-- Uma vitória só entra no ranking quando os dois jogadores autenticados
-- confirmam o mesmo vencedor para a mesma partida iniciada pelo anfitrião.

alter table public.player_profiles
  add column if not exists online_wins integer not null default 0,
  add column if not exists online_losses integer not null default 0;

create table if not exists public.online_match_results (
  match_id uuid primary key default gen_random_uuid(),
  room_code text not null,
  host_user_id uuid not null references auth.users(id) on delete cascade,
  guest_user_id uuid not null references auth.users(id) on delete cascade,
  is_ranked boolean not null default false,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'disputed', 'unranked')),
  host_reported_winner uuid references auth.users(id),
  guest_reported_winner uuid references auth.users(id),
  winner_user_id uuid references auth.users(id),
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  constraint online_match_distinct_players check (host_user_id <> guest_user_id),
  constraint online_match_winner_is_player check (
    winner_user_id is null or winner_user_id in (host_user_id, guest_user_id)
  ),
  constraint online_match_host_report_is_player check (
    host_reported_winner is null or host_reported_winner in (host_user_id, guest_user_id)
  ),
  constraint online_match_guest_report_is_player check (
    guest_reported_winner is null or guest_reported_winner in (host_user_id, guest_user_id)
  )
);

create index if not exists online_match_results_room_created_idx
  on public.online_match_results (room_code, created_at desc);
create index if not exists online_match_results_host_user_idx
  on public.online_match_results (host_user_id);
create index if not exists online_match_results_guest_user_idx
  on public.online_match_results (guest_user_id);
create index if not exists online_match_results_host_report_idx
  on public.online_match_results (host_reported_winner);
create index if not exists online_match_results_guest_report_idx
  on public.online_match_results (guest_reported_winner);
create index if not exists online_match_results_winner_idx
  on public.online_match_results (winner_user_id);
create index if not exists player_profiles_online_leaderboard_idx
  on public.player_profiles (online_wins desc, online_losses asc, username asc)
  where online_wins > 0;

alter table public.online_match_results enable row level security;
revoke all on public.online_match_results from public, anon, authenticated;

create or replace function public.begin_online_match(p_room_code text)
returns uuid
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_room public.online_rooms%rowtype;
  v_match_id uuid;
  v_ranked boolean := false;
begin
  if v_user is null then
    raise exception 'Entre na sua conta para iniciar uma partida.';
  end if;

  select * into v_room
  from public.online_rooms
  where room_code = upper(trim(p_room_code))
    and host_user_id = v_user
  for update;

  if not found then
    raise exception 'Somente o anfitrião pode iniciar a partida.';
  end if;
  if v_room.guest_user_id is null or not v_room.host_ready or not v_room.guest_ready then
    raise exception 'Os dois jogadores precisam estar na sala e confirmar Pronto.';
  end if;

  select match_id into v_match_id
  from public.online_match_results
  where room_code = v_room.room_code and status = 'pending'
  order by created_at desc
  limit 1;

  if v_match_id is not null then
    return v_match_id;
  end if;

  select not (
    coalesce(host_user.is_anonymous, false)
    or coalesce(guest_user.is_anonymous, false)
  )
  into v_ranked
  from auth.users host_user
  join auth.users guest_user on guest_user.id = v_room.guest_user_id
  where host_user.id = v_room.host_user_id;

  insert into public.online_match_results (
    room_code, host_user_id, guest_user_id, is_ranked
  )
  values (
    v_room.room_code, v_room.host_user_id, v_room.guest_user_id, coalesce(v_ranked, false)
  )
  returning match_id into v_match_id;

  return v_match_id;
end;
$$;

create or replace function public.submit_online_match_result(
  p_match_id uuid,
  p_winner_user_id uuid
)
returns text
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_match public.online_match_results%rowtype;
begin
  if v_user is null then
    raise exception 'Entre na sua conta para confirmar o resultado.';
  end if;

  select * into v_match
  from public.online_match_results
  where match_id = p_match_id
  for update;

  if not found then
    raise exception 'Partida não encontrada.';
  end if;
  if v_user not in (v_match.host_user_id, v_match.guest_user_id) then
    raise exception 'Você não participou desta partida.';
  end if;
  if p_winner_user_id is null or p_winner_user_id not in (v_match.host_user_id, v_match.guest_user_id) then
    raise exception 'Vencedor inválido.';
  end if;
  if v_match.status <> 'pending' then
    return v_match.status;
  end if;
  if not v_match.is_ranked then
    update public.online_match_results
    set status = 'unranked', completed_at = now()
    where match_id = p_match_id;
    return 'unranked';
  end if;

  if v_user = v_match.host_user_id then
    if v_match.host_reported_winner is not null
       and v_match.host_reported_winner <> p_winner_user_id then
      raise exception 'Você já confirmou outro resultado para esta partida.';
    end if;
    update public.online_match_results
    set host_reported_winner = p_winner_user_id
    where match_id = p_match_id
    returning * into v_match;
  else
    if v_match.guest_reported_winner is not null
       and v_match.guest_reported_winner <> p_winner_user_id then
      raise exception 'Você já confirmou outro resultado para esta partida.';
    end if;
    update public.online_match_results
    set guest_reported_winner = p_winner_user_id
    where match_id = p_match_id
    returning * into v_match;
  end if;

  if v_match.host_reported_winner is null or v_match.guest_reported_winner is null then
    return 'awaiting_opponent';
  end if;

  if v_match.host_reported_winner <> v_match.guest_reported_winner then
    update public.online_match_results
    set status = 'disputed', completed_at = now()
    where match_id = p_match_id;
    return 'disputed';
  end if;

  update public.online_match_results
  set status = 'confirmed',
      winner_user_id = v_match.host_reported_winner,
      completed_at = now()
  where match_id = p_match_id
    and status = 'pending';

  if found then
    update public.player_profiles
    set online_wins = online_wins + case when user_id = v_match.host_reported_winner then 1 else 0 end,
        online_losses = online_losses + case when user_id <> v_match.host_reported_winner then 1 else 0 end,
        updated_at = now()
    where user_id in (v_match.host_user_id, v_match.guest_user_id);
  end if;

  return 'confirmed';
end;
$$;

create or replace function public.get_online_leaderboard(p_limit integer default 50)
returns table (
  rank_position bigint,
  username text,
  avatar_id text,
  wins integer,
  losses integer
)
language sql
stable
security definer
set search_path = public, auth, pg_temp
as $$
  select
    row_number() over (order by p.online_wins desc, p.online_losses asc, p.username asc) as position,
    p.username,
    p.avatar_id,
    p.online_wins,
    p.online_losses
  from public.player_profiles p
  join auth.users u on u.id = p.user_id
  where coalesce(u.is_anonymous, false) = false
    and p.online_wins > 0
  order by p.online_wins desc, p.online_losses asc, p.username asc
  limit greatest(1, least(coalesce(p_limit, 50), 100));
$$;

revoke all on function public.begin_online_match(text) from public, anon;
revoke all on function public.submit_online_match_result(uuid, uuid) from public, anon;
revoke all on function public.get_online_leaderboard(integer) from public, anon;
grant execute on function public.begin_online_match(text) to authenticated;
grant execute on function public.submit_online_match_result(uuid, uuid) to authenticated;
grant execute on function public.get_online_leaderboard(integer) to authenticated;
