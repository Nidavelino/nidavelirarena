-- Arena de Aurin: salas privadas do modo Online
-- Execute depois de SUPABASE_PROFILE_SETUP.sql no Supabase SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.online_rooms (
  room_code text primary key check (room_code ~ '^[A-F0-9]{6}$'),
  host_user_id uuid not null references auth.users(id) on delete cascade,
  host_username text not null,
  guest_user_id uuid references auth.users(id) on delete cascade,
  guest_username text,
  status text not null default 'waiting' check (status in ('waiting', 'ready')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint online_room_distinct_players check (guest_user_id is null or guest_user_id <> host_user_id)
);

create index if not exists online_rooms_host_idx on public.online_rooms(host_user_id);
create index if not exists online_rooms_guest_idx on public.online_rooms(guest_user_id);

alter table public.online_rooms enable row level security;

drop policy if exists "Players can view their own online rooms" on public.online_rooms;
create policy "Players can view their own online rooms" on public.online_rooms
  for select to authenticated
  using (host_user_id = auth.uid() or guest_user_id = auth.uid());

revoke all on public.online_rooms from anon, authenticated;
grant select on public.online_rooms to authenticated;

create or replace function public.create_online_room()
returns setof public.online_rooms
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_username text;
  v_code text;
  v_room public.online_rooms%rowtype;
begin
  if v_user is null then raise exception 'Entre na sua conta para criar uma sala.'; end if;

  select username into v_username
  from public.player_profiles
  where user_id = v_user;
  v_username := coalesce(nullif(v_username, ''), 'Jogador');

  delete from public.online_rooms
  where host_user_id = v_user or guest_user_id = v_user;

  loop
    v_code := upper(substr(encode(gen_random_bytes(4), 'hex'), 1, 6));
    exit when not exists (select 1 from public.online_rooms where room_code = v_code);
  end loop;

  insert into public.online_rooms(room_code, host_user_id, host_username)
  values (v_code, v_user, v_username)
  returning * into v_room;

  return next v_room;
end;
$$;

create or replace function public.join_online_room(p_room_code text)
returns setof public.online_rooms
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_username text;
  v_room public.online_rooms%rowtype;
begin
  if v_user is null then raise exception 'Entre na sua conta para entrar em uma sala.'; end if;

  select username into v_username
  from public.player_profiles
  where user_id = v_user;
  v_username := coalesce(nullif(v_username, ''), 'Jogador');

  select * into v_room
  from public.online_rooms
  where room_code = upper(trim(p_room_code))
  for update;

  if not found then raise exception 'Sala não encontrada. Confira o código.'; end if;
  if v_room.host_user_id = v_user then return next v_room; return; end if;
  if v_room.guest_user_id is not null and v_room.guest_user_id <> v_user then
    raise exception 'Esta sala já está cheia.';
  end if;

  update public.online_rooms
  set guest_user_id = v_user,
      guest_username = v_username,
      status = 'ready',
      updated_at = now()
  where room_code = v_room.room_code
  returning * into v_room;

  return next v_room;
end;
$$;

create or replace function public.leave_online_room()
returns void
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then raise exception 'Entre na sua conta para continuar.'; end if;

  delete from public.online_rooms where host_user_id = v_user;

  update public.online_rooms
  set guest_user_id = null,
      guest_username = null,
      status = 'waiting',
      updated_at = now()
  where guest_user_id = v_user;
end;
$$;

revoke all on function public.create_online_room() from public, anon;
revoke all on function public.join_online_room(text) from public, anon;
revoke all on function public.leave_online_room() from public, anon;
grant execute on function public.create_online_room() to authenticated;
grant execute on function public.join_online_room(text) to authenticated;
grant execute on function public.leave_online_room() to authenticated;
