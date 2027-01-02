-- Account persistence and online room fighter selection.
-- Safe to re-run; preserves player profiles, balances, inventory and existing room membership.

insert into public.tavern_catalog(item_id, category, name, description, price, target_id, character_id)
values
('skin:claire:chapeuzinho','skins','Chapeuzinho Vermelho','',700,'skin:claire:chapeuzinho','claire'),
('skin:claire:peste','skins','Médica da Peste','',250,'skin:claire:peste','claire'),
('skin:guts:ashen','skins','Guts Strife — Cloud','',700,'skin:guts:ashen','guts'),
('skin:severino:invocador','skins','Severino — Invocador','',250,'skin:severino:invocador','severino'),
('skin:severino:cangaceiro','skins','Severino — Cangaceiro','',250,'skin:severino:cangaceiro','severino'),
('skin:yukio:human-torch','skins','Yukio — Tocha Humana','',700,'skin:yukio:human-torch','yukio'),
('skin:yukio:dragon-slayer','skins','Yukio — Dragon Slayer','',700,'skin:yukio:dragon-slayer','yukio'),
('skin:inosuke:unmasked','skins','Inosuke — Desmascarado','',700,'skin:inosuke:unmasked','inosuke'),
('skin:inosuke:zoro','skins','Inosuke — Zoro','',700,'skin:inosuke:zoro','inosuke'),
('skin:valefor:darth-vader','skins','Valefor — Darth Vader','',700,'skin:valefor:darth-vader','valefor'),
('skin:valefor:doctor-doom','skins','Valefor — Doutor Destino','',700,'skin:valefor:doctor-doom','valefor'),
('skin:darkkano:velho-mestre','skins','Darkkano — Lorde Vampiro','',700,'skin:darkkano:velho-mestre','darkkano'),
('skin:darkkano:cientista','skins','Darkkano Bruxo','',700,'skin:darkkano:cientista','darkkano'),
('skin:ember:trunks','skins','Ember — Guerreiro do Amanhã','',700,'skin:ember:trunks','ember'),
('skin:ember:forjador','skins','Ember — Forjador','',250,'skin:ember:forjador','ember'),
('skin:guts:berserker','skins','Guts — Zabuza, Executor da Névoa','',700,'skin:guts:berserker','guts'),
('skin:wanheada:pirate','skins','Wanheada Pirata','',700,'skin:wanheada:pirate','wanheada'),
('skin:wanheada:ferias','skins','Wanheada de Férias','',250,'skin:wanheada:ferias','wanheada'),
('skin:zahir:mendigo-dos-mares','skins','Mendigo dos Mares','',150,'skin:zahir:mendigo-dos-mares','zahir'),
('skin:zahir:fada-bailarina','skins','Zahir Fada Bailarina','',700,'skin:zahir:fada-bailarina','zahir'),
('skin:john:avatar','skins','Avatar Jhon','',700,'skin:john:avatar','john'),
('skin:john:lucy','skins','Lucy','',250,'skin:john:lucy','john'),
('skin:bruce:aurin','skins','Bruce Soldado de Aurin','',250,'skin:bruce:aurin','bruce'),
('skin:bruce:monster-hunter','skins','Bruce Caçador','',250,'skin:bruce:monster-hunter','bruce'),
('skin:bruce:cavaleiro','skins','B.R.U.C.E.','',700,'skin:bruce:cavaleiro','bruce'),
('skin:draella:adventurer','skins','Draella Spec.Ops','',250,'skin:draella:adventurer','draella'),
('skin:draella:druid','skins','Draella Druida','',250,'skin:draella:druid','draella'),
('character:kahel','characters','Khael','Desbloqueia o Lado Sombrio para todos os modos compatíveis.',600,'kahel',null),
('character:kryde','characters','Kryde','Desbloqueia o Senhor do Tempo.',600,'kryde',null),
('character:glando','characters','Glando','Desbloqueia o Coração de Gelo.',1000,'glando',null),
('character:brunj','characters','Brunj','Desbloqueia o Pirata do Espaço.',1000,'brunj',null),
('character:misty','characters','Misty','Desbloqueia a Arqueira Dourada.',1000,'misty',null),
('character:lucifer','characters','Lúcifer','Desbloqueia o Anjo Caído.',2000,'lucifer',null),
('arena:aurin','arenas','Arena de Aurin','A arena clássica do reino. Acesso padrão para todos.',0,'aurin',null),
('arena:coliseu','arenas','Coliseu','Um anfiteatro de pedra e areia, cercado por arquibancadas e tochas.',10,'coliseu',null),
('arena:geada-vermelha','arenas','Arena da Geada','Complexo industrial congelado, com contêineres, gelo e alarmes vermelhos.',10,'operacao-geada-vermelha',null),
('arena:campanario','arenas','Campanário das Corujas','Há noites em que o silêncio é mais assustador que qualquer grito. Nas proximidades de um antigo campanário, moradores começaram a desaparecer, enquanto estranhos cantos de corujas ecoam mesmo quando não há pássaros no céu. O sino toca sozinho, e algo parece estar usando a torre como abrigo. Os avatares foram convocados para investigar o local e descobrir o que está causando os desaparecimentos. Se não interromperem o fenômeno a tempo, a ameaça poderá deixar o campanário e alcançar as cidades vizinhas. A missão é simples: descobrir o que está lá dentro e impedir que saia.',10,'campanario-das-corujas',null),
('arena:observatorio','arenas','Observatório Flutuante','A arena suspensa entre as estrelas, associada a Brunj.',10,'observatorio',null),
('arena:arcanium','arenas','Arcanium — Biblioteca Mágica','Uma biblioteca arcana de luz azul e arquitetura mística, associada a Misty.',10,'arcanium',null),
('arena:lucifer','arenas','Trono de Lúcifer','Um cenário infernal que se transforma em cosmos.',10,'lucifer',null),
('arena:ruinas-01','arenas','Espaço de Modelagem I','Em breve... este espaço será usado para criar uma nova arena.',0,'arena-ruinas-01',null),
('arena:astral-02','arenas','Espaço de Modelagem II','Em breve... este espaço será usado para criar uma nova arena.',0,'arena-astral-02',null),
('arena:industrial-03','arenas','Espaço de Modelagem III','Em breve... este espaço será usado para criar uma nova arena.',0,'arena-industrial-03',null),
('music:battle-default','music','Trilha Padrão de Batalha','A música padrão das lutas, já liberada para todos.',100,'battle',null),
('music:battle-alt','music','Ritmo de Combate Alternativo','Trilha alternativa para as lutas comuns.',100,'battleAlt',null),
('music:rising-fight-spirit','music','Rising Fight Spirit — Naruto','Trilha intensa inspirada no universo Naruto, disponível para equipar como música das lutas comuns.',100,'risingFightSpirit',null),
('music:boss-brunj','music','Tema de Brunj — JoJo','Tema de JoJo associado ao confronto contra Brunj.',100,'bossBrunj',null),
('music:boss-misty','music','My Own Summer (Shove It) — Misty','Tema de Misty.',100,'bossMisty',null),
('music:boss-glando','music','Awaken — Glando','Tema do confronto contra Glando.',100,'bossGlando',null),
('music:boss-lucifer','music','Dragon Slayer — Lúcifer','Tema do confronto contra Lúcifer.',100,'bossLucifer',null),
('music:boss-rasga-mortalha','music','Raining Blood — Rasga Mortalha','Slayer • Reign in Blood (1986). Tema de Rasga Mortalha.',100,'bossRasgaMortalha',null),
('music:boss-baba-yaga','music','Refuse / Resist — Baba Yaga','Sepultura • Chaos A.D. (1993). Tema de Baba Yaga.',100,'bossBabaYaga',null),
('music:campanario','music','Campanário das Corujas','Trilha associada à missão de Rasga Mortalha.',100,'campanario',null),
('music:geada','music','Operação Geada Vermelha','Trilha associada à missão de Baba Yaga.',100,'geada',null)
on conflict (item_id) do update set
  category = excluded.category,
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  target_id = excluded.target_id,
  character_id = excluded.character_id,
  active = true;

create or replace function public.equip_tavern_arena(p_arena_id text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_item text;
  v_price integer;
begin
  if v_user is null then raise exception 'Entre na sua conta para equipar arenas.'; end if;
  select item_id, price into v_item, v_price
  from public.tavern_catalog
  where category = 'arenas' and target_id = p_arena_id and active = true
  limit 1;
  if not found then raise exception 'Arena inválida ou indisponível.'; end if;
  if v_price > 0 and not exists (
    select 1 from public.player_inventory where user_id = v_user and item_id = v_item
  ) then
    raise exception 'Você ainda não possui esta arena.';
  end if;
  update public.player_profiles
  set equipped_arena = p_arena_id, updated_at = now()
  where user_id = v_user;
  if not found then raise exception 'Perfil do jogador não encontrado.'; end if;
end;
$$;

revoke all on function public.equip_tavern_arena(text) from public, anon;
grant execute on function public.equip_tavern_arena(text) to authenticated;

alter table public.online_rooms
  add column if not exists host_fighter_id text not null default 'claire',
  add column if not exists guest_fighter_id text,
  add column if not exists host_ready boolean not null default false,
  add column if not exists guest_ready boolean not null default false;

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
  select username into v_username from public.player_profiles where user_id = v_user;
  v_username := coalesce(nullif(v_username, ''), 'Jogador');
  select * into v_room from public.online_rooms
  where room_code = upper(trim(p_room_code)) for update;
  if not found then raise exception 'Sala não encontrada. Confira o código.'; end if;
  if v_room.host_user_id = v_user then return next v_room; return; end if;
  if v_room.guest_user_id is not null and v_room.guest_user_id <> v_user then
    raise exception 'Esta sala já está cheia.';
  end if;
  update public.online_rooms
  set guest_user_id = v_user,
      guest_username = v_username,
      guest_fighter_id = coalesce(guest_fighter_id, 'guts'),
      host_ready = false,
      guest_ready = false,
      status = 'ready',
      updated_at = now()
  where room_code = v_room.room_code
  returning * into v_room;
  return next v_room;
end;
$$;

create or replace function public.set_online_fighter(p_character_id text)
returns setof public.online_rooms
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_room public.online_rooms%rowtype;
begin
  if v_user is null then raise exception 'Entre na sua conta para escolher um lutador.'; end if;
  if p_character_id not in (
    'claire','severino','guts','wanheada','zahir','darkkano','john','ember',
    'bruce','draella','yukio','valefor','inosuke','kahel','kryde','glando','brunj','misty','lucifer'
  ) then raise exception 'Lutador inválido.'; end if;
  if p_character_id in ('kahel','kryde','glando','brunj','misty','lucifer')
     and not exists (
       select 1 from public.player_inventory
       where user_id = v_user and item_id = 'character:' || p_character_id
     ) then
    raise exception 'Você ainda não desbloqueou este lutador.';
  end if;
  select * into v_room from public.online_rooms
  where host_user_id = v_user or guest_user_id = v_user
  for update;
  if not found then raise exception 'Você não está em uma sala.'; end if;
  if v_room.host_user_id = v_user then
    update public.online_rooms
    set host_fighter_id = p_character_id, host_ready = false, updated_at = now()
    where room_code = v_room.room_code returning * into v_room;
  else
    update public.online_rooms
    set guest_fighter_id = p_character_id, guest_ready = false, updated_at = now()
    where room_code = v_room.room_code returning * into v_room;
  end if;
  return next v_room;
end;
$$;

create or replace function public.set_online_ready(p_ready boolean)
returns setof public.online_rooms
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_room public.online_rooms%rowtype;
begin
  if v_user is null then raise exception 'Entre na sua conta para confirmar presença.'; end if;
  select * into v_room from public.online_rooms
  where host_user_id = v_user or guest_user_id = v_user
  for update;
  if not found then raise exception 'Você não está em uma sala.'; end if;
  if p_ready and (v_room.guest_user_id is null or v_room.guest_fighter_id is null) then
    raise exception 'Aguardando o segundo jogador escolher um lutador.';
  end if;
  if v_room.host_user_id = v_user then
    if p_ready and v_room.host_fighter_id is null then raise exception 'Escolha seu lutador primeiro.'; end if;
    update public.online_rooms set host_ready = coalesce(p_ready,false), updated_at = now()
    where room_code = v_room.room_code returning * into v_room;
  else
    if p_ready and v_room.guest_fighter_id is null then raise exception 'Escolha seu lutador primeiro.'; end if;
    update public.online_rooms set guest_ready = coalesce(p_ready,false), updated_at = now()
    where room_code = v_room.room_code returning * into v_room;
  end if;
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
      guest_fighter_id = null,
      host_ready = false,
      guest_ready = false,
      status = 'waiting',
      updated_at = now()
  where guest_user_id = v_user;
end;
$$;

revoke all on function public.set_online_fighter(text) from public, anon;
revoke all on function public.set_online_ready(boolean) from public, anon;
grant execute on function public.set_online_fighter(text) to authenticated;
grant execute on function public.set_online_ready(boolean) to authenticated;


-- Follow-up hardening: preserve the other player's room when a guest creates a room,
-- reject null fighter IDs, and optimize auth.uid() policy evaluation.
-- Harden account/room persistence and keep the server catalog aligned with the current game.
update public.tavern_catalog set active = false where item_id not in ('skin:claire:chapeuzinho','skin:claire:peste','skin:guts:ashen','skin:severino:invocador','skin:severino:cangaceiro','skin:yukio:human-torch','skin:yukio:dragon-slayer','skin:inosuke:unmasked','skin:inosuke:zoro','skin:valefor:darth-vader','skin:valefor:doctor-doom','skin:darkkano:velho-mestre','skin:darkkano:cientista','skin:ember:trunks','skin:ember:forjador','skin:guts:berserker','skin:wanheada:pirate','skin:wanheada:ferias','skin:zahir:mendigo-dos-mares','skin:zahir:fada-bailarina','skin:john:avatar','skin:john:lucy','skin:bruce:aurin','skin:bruce:monster-hunter','skin:bruce:cavaleiro','skin:draella:adventurer','skin:draella:druid','character:kahel','character:kryde','character:glando','character:brunj','character:misty','character:lucifer','arena:aurin','arena:coliseu','arena:geada-vermelha','arena:campanario','arena:observatorio','arena:arcanium','arena:lucifer','arena:ruinas-01','arena:astral-02','arena:industrial-03','music:battle-default','music:battle-alt','music:rising-fight-spirit','music:boss-brunj','music:boss-misty','music:boss-glando','music:boss-lucifer','music:boss-rasga-mortalha','music:boss-baba-yaga','music:campanario','music:geada');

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
  select username into v_username from public.player_profiles where user_id = v_user;
  v_username := coalesce(nullif(v_username, ''), 'Jogador');

  -- If this player was a guest elsewhere, release that seat instead of deleting the host's room.
  update public.online_rooms
  set guest_user_id = null, guest_username = null, guest_fighter_id = null,
      guest_ready = false, host_ready = false, status = 'waiting', updated_at = now()
  where guest_user_id = v_user;
  delete from public.online_rooms where host_user_id = v_user;

  loop
    v_code := upper(substr(encode(gen_random_bytes(4), 'hex'), 1, 6));
    exit when not exists (select 1 from public.online_rooms where room_code = v_code);
  end loop;
  insert into public.online_rooms(room_code, host_user_id, host_username, host_fighter_id, host_ready)
  values (v_code, v_user, v_username, 'claire', false)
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
  select username into v_username from public.player_profiles where user_id = v_user;
  v_username := coalesce(nullif(v_username, ''), 'Jogador');
  select * into v_room from public.online_rooms
  where room_code = upper(trim(p_room_code)) for update;
  if not found then raise exception 'Sala não encontrada. Confira o código.'; end if;
  if v_room.host_user_id = v_user then return next v_room; return; end if;
  if v_room.guest_user_id is not null and v_room.guest_user_id <> v_user then
    raise exception 'Esta sala já está cheia.';
  end if;

  update public.online_rooms
  set guest_user_id = null, guest_username = null, guest_fighter_id = null,
      guest_ready = false, host_ready = false, status = 'waiting', updated_at = now()
  where guest_user_id = v_user and room_code <> v_room.room_code;
  delete from public.online_rooms
  where host_user_id = v_user and room_code <> v_room.room_code;

  update public.online_rooms
  set guest_user_id = v_user, guest_username = v_username,
      guest_fighter_id = coalesce(guest_fighter_id, 'guts'),
      host_ready = false, guest_ready = false, status = 'ready', updated_at = now()
  where room_code = v_room.room_code returning * into v_room;
  return next v_room;
end;
$$;

create or replace function public.set_online_fighter(p_character_id text)
returns setof public.online_rooms
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_room public.online_rooms%rowtype;
begin
  if v_user is null then raise exception 'Entre na sua conta para escolher um lutador.'; end if;
  if p_character_id is null or p_character_id not in (
    'claire','severino','guts','wanheada','zahir','darkkano','john','ember',
    'bruce','draella','yukio','valefor','inosuke','kahel','kryde','glando','brunj','misty','lucifer'
  ) then raise exception 'Lutador inválido.'; end if;
  if p_character_id in ('kahel','kryde','glando','brunj','misty','lucifer')
     and not exists (
       select 1 from public.player_inventory
       where user_id = v_user and item_id = 'character:' || p_character_id
     ) then
    raise exception 'Você ainda não desbloqueou este lutador.';
  end if;
  select * into v_room from public.online_rooms
  where host_user_id = v_user or guest_user_id = v_user
  order by created_at desc limit 1 for update;
  if not found then raise exception 'Você não está em uma sala.'; end if;
  if v_room.host_user_id = v_user then
    update public.online_rooms set host_fighter_id = p_character_id, host_ready = false, updated_at = now()
    where room_code = v_room.room_code returning * into v_room;
  else
    update public.online_rooms set guest_fighter_id = p_character_id, guest_ready = false, updated_at = now()
    where room_code = v_room.room_code returning * into v_room;
  end if;
  return next v_room;
end;
$$;

create or replace function public.set_online_ready(p_ready boolean)
returns setof public.online_rooms
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_room public.online_rooms%rowtype;
begin
  if v_user is null then raise exception 'Entre na sua conta para confirmar presença.'; end if;
  select * into v_room from public.online_rooms
  where host_user_id = v_user or guest_user_id = v_user
  order by created_at desc limit 1 for update;
  if not found then raise exception 'Você não está em uma sala.'; end if;
  if p_ready and (v_room.guest_user_id is null or v_room.guest_fighter_id is null) then
    raise exception 'Aguardando o segundo jogador escolher um lutador.';
  end if;
  if v_room.host_user_id = v_user then
    if p_ready and v_room.host_fighter_id is null then raise exception 'Escolha seu lutador primeiro.'; end if;
    update public.online_rooms set host_ready = coalesce(p_ready,false), updated_at = now()
    where room_code = v_room.room_code returning * into v_room;
  else
    if p_ready and v_room.guest_fighter_id is null then raise exception 'Escolha seu lutador primeiro.'; end if;
    update public.online_rooms set guest_ready = coalesce(p_ready,false), updated_at = now()
    where room_code = v_room.room_code returning * into v_room;
  end if;
  return next v_room;
end;
$$;

drop policy if exists "Players can view their own online rooms" on public.online_rooms;
create policy "Players can view their own online rooms" on public.online_rooms
  for select to authenticated
  using (host_user_id = (select auth.uid()) or guest_user_id = (select auth.uid()));

drop policy if exists "Players can read their profile" on public.player_profiles;
create policy "Players can read their profile" on public.player_profiles
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Players can read their inventory" on public.player_inventory;
create policy "Players can read their inventory" on public.player_inventory
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Players can read their loadouts" on public.player_loadouts;
create policy "Players can read their loadouts" on public.player_loadouts
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Players can read their match rewards" on public.player_match_rewards;
create policy "Players can read their match rewards" on public.player_match_rewards
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Players can read their tower rewards" on public.player_tower_rewards;
create policy "Players can read their tower rewards" on public.player_tower_rewards
  for select to authenticated using (user_id = (select auth.uid()));
