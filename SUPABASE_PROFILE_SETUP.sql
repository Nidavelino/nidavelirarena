-- Arena de Aurin: contas, progresso e Taverna
-- Execute uma única vez no Supabase SQL Editor.
-- Esta configuração usa somente a chave publicável no navegador. Nunca exponha service_role/secret keys.

create extension if not exists pgcrypto;

create table if not exists public.player_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  gold integer not null default 500 check (gold >= 0),
  wins integer not null default 0 check (wins >= 0),
  losses integer not null default 0 check (losses >= 0),
  equipped_music text not null default 'battle',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- A função player-auth usa service_role para verificar nomes no servidor.
-- Ignorar RLS não substitui a permissão de acesso à tabela.
grant all on table public.player_profiles to service_role;

create table if not exists public.player_inventory (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null,
  acquired_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

create table if not exists public.player_loadouts (
  user_id uuid not null references auth.users(id) on delete cascade,
  character_id text not null,
  skin_id text not null default 'default',
  updated_at timestamptz not null default now(),
  primary key (user_id, character_id)
);

create table if not exists public.tavern_catalog (
  item_id text primary key,
  category text not null check (category in ('skins', 'characters', 'arenas', 'music')),
  name text not null,
  description text not null default '',
  price integer not null check (price >= 0),
  target_id text not null,
  character_id text,
  active boolean not null default true
);

create table if not exists public.player_match_rewards (
  user_id uuid not null references auth.users(id) on delete cascade,
  source_id text not null,
  amount integer not null check (amount between 0 and 100),
  won boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (user_id, source_id)
);

create table if not exists public.player_tower_rewards (
  user_id uuid not null references auth.users(id) on delete cascade,
  run_id text not null,
  character_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, run_id)
);

alter table public.player_profiles enable row level security;
alter table public.player_inventory enable row level security;
alter table public.player_loadouts enable row level security;
alter table public.tavern_catalog enable row level security;
alter table public.player_match_rewards enable row level security;
alter table public.player_tower_rewards enable row level security;

drop policy if exists "Players can read their profile" on public.player_profiles;
create policy "Players can read their profile" on public.player_profiles
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "Players can read their inventory" on public.player_inventory;
create policy "Players can read their inventory" on public.player_inventory
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "Players can read their loadouts" on public.player_loadouts;
create policy "Players can read their loadouts" on public.player_loadouts
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "Anyone can read active Tavern items" on public.tavern_catalog;
create policy "Anyone can read active Tavern items" on public.tavern_catalog
  for select to anon, authenticated using (active = true);

drop policy if exists "Players can read their match rewards" on public.player_match_rewards;
create policy "Players can read their match rewards" on public.player_match_rewards
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "Players can read their tower rewards" on public.player_tower_rewards;
create policy "Players can read their tower rewards" on public.player_tower_rewards
  for select to authenticated using (user_id = auth.uid());

grant select on public.player_profiles, public.player_inventory, public.player_loadouts,
  public.player_match_rewards, public.player_tower_rewards to authenticated;
grant select on public.tavern_catalog to anon, authenticated;
revoke insert, update, delete on public.player_profiles, public.player_inventory,
  public.player_loadouts, public.player_match_rewards, public.player_tower_rewards from anon, authenticated;

create or replace function public.handle_new_aurin_player()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  chosen_name text;
begin
  chosen_name := coalesce(
    nullif(btrim(new.raw_user_meta_data ->> 'username'), ''),
    nullif(split_part(coalesce(new.email, 'aventureiro'), '@', 1), ''),
    'Aventureiro'
  );
  insert into public.player_profiles(user_id, username, gold)
  values (new.id, chosen_name, 500)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_aurin on auth.users;
create trigger on_auth_user_created_aurin
  after insert on auth.users
  for each row execute procedure public.handle_new_aurin_player();

-- Also create profiles for accounts that already existed before this script.
insert into public.player_profiles(user_id, username, gold)
select
  u.id,
  coalesce(nullif(btrim(u.raw_user_meta_data ->> 'username'), ''), nullif(split_part(coalesce(u.email, 'aventureiro'), '@', 1), ''), 'Aventureiro'),
  500
from auth.users u
on conflict (user_id) do nothing;

insert into public.tavern_catalog(item_id, category, name, description, price, target_id, character_id)
values
  ('skin:claire:chapeuzinho', 'skins', 'Chapeuzinho Vermelho', 'Capuz e capa escarlates, cesta na mão e uma forma lupina aterradora.', 700, 'skin:claire:chapeuzinho', 'claire'),
  ('skin:claire:peste', 'skins', 'Médica da Peste', 'Sobretudo de couro escuro, máscara de bico com lentes rubras e cicatrizes alquímicas verdes.', 250, 'skin:claire:peste', 'claire'),
  ('skin:guts:ashen', 'skins', 'Lobo Cinzento', 'A armadura de Guts ganha tons de cinza e aço frio.', 250, 'skin:guts:ashen', 'guts'),
  ('skin:severino:invocador', 'skins', 'Severino — Invocador', 'Manto de sombras líquidas sem pés, cabelo pálido, tentáculos de sombra e fragmentos glitch ciano, magenta e violeta.', 250, 'skin:severino:invocador', 'severino'),
  ('skin:severino:cangaceiro', 'skins', 'Severino — Cangaceiro', 'Gibão e chapéu de couro ornamentado, lenço vermelho, cartucheira de latão, peixeira, carabina e miragem glitch do sertão.', 250, 'skin:severino:cangaceiro', 'severino'),
  ('skin:severino:cultista', 'skins', 'Severino — Cultista', 'Manto carmesim remendado com runas, chapéu de bruxo escalonado, olhos de brasa, ombreiras espinhadas e barra flamejante.', 250, 'skin:severino:cultista', 'severino'),
  ('skin:darkkano:void', 'skins', 'Vazio Violeta', 'Uma presença violeta para o samurai negro.', 250, 'skin:darkkano:void', 'darkkano'),
  ('skin:ember:blueflame', 'skins', 'Chama Azul', 'O prodígio do fogo assume uma paleta de chamas azuis.', 250, 'skin:ember:blueflame', 'ember'),
  ('skin:ember:trunks', 'skins', 'Ember — Guerreiro do Amanhã', 'Jaqueta azul de combate, espada nas costas e aura dourada. O cabelo lilás se transforma em dourado e relâmpagos azuis surgem conforme o Superaquecimento aumenta.', 700, 'skin:ember:trunks', 'ember'),
  ('skin:ember:forjador', 'skins', 'Ember — Forjador', 'Motoqueiro infernal com jaqueta de couro, caveira em chamas, espada ardente, correntes flutuantes e escapamentos que acendem durante o voo. A transformação acompanha o Superaquecimento.', 250, 'skin:ember:forjador', 'ember'),
  ('skin:claire:ivory', 'skins', 'Voto de Marfim', 'Véus claros e tons de porcelana para a alquimista.', 250, 'skin:claire:ivory', 'claire'),
  ('skin:guts:berserker', 'skins', 'Fúria Escarlate', 'Aço escurecido e detalhes de vermelho profundo.', 250, 'skin:guts:berserker', 'guts'),
  ('skin:darkkano:eclipse', 'skins', 'Eclipse Carmesim', 'Violeta profundo, carvão e marcas rubras.', 250, 'skin:darkkano:eclipse', 'darkkano'),
  ('skin:kahel:abyss', 'skins', 'Abismo Vivo', 'Uma presença sombria marcada por tons de violeta.', 250, 'skin:kahel:abyss', 'kahel'),
  ('skin:kahel:ashen', 'skins', 'Príncipe das Cinzas', 'Cinza, osso e bronze envelhecido.', 250, 'skin:kahel:ashen', 'kahel'),
  ('skin:wanheada:pirate', 'skins', 'Wanheada Pirata', 'Corsária demoníaca de casaca escura com detalhes carmesins e dourados, chapéu tricórnio, asas rasgadas, rapieira incandescente e pistola de pederneira.', 700, 'skin:wanheada:pirate', 'wanheada'),
  ('skin:wanheada:exe', 'skins', 'Wanheada.EXE', 'Forma cibernética com bodysuit preto, circuitos neon ciano e magenta, chifres tecnológicos, asas holográficas e armamento de plasma.', 700, 'skin:wanheada:exe', 'wanheada'),
  ('skin:wanheada:ferias', 'skins', 'Wanheada de Férias', 'Vestido praiano ciano, óculos escuros, colar havaiano, asas tropicais, espada solar e pistola de água.', 250, 'skin:wanheada:ferias', 'wanheada'),
  ('skin:zahir:reef', 'skins', 'Náufrago do Recife', 'Tons oceânicos e couro desgastado.', 250, 'skin:zahir:reef', 'zahir'),
  ('skin:zahir:mendigo-dos-mares', 'skins', 'Mendigo dos Mares', 'Dreads loiro-sujos, estrela-do-mar no rosto, capa rasgada, limo verde, prancha remendada e invocações marinhas.', 150, 'skin:zahir:mendigo-dos-mares', 'zahir'),
  ('skin:zahir:fada-bailarina', 'skins', 'Zahir Fada Bailarina', 'Colete rosa, tutu em camadas, sapatilhas, asas translúcidas e varinhas mágicas brilhantes.', 700, 'skin:zahir:fada-bailarina', 'zahir'),
  ('skin:john:avatar', 'skins', 'Avatar Jhon', 'O mestre dos quatro elementos veste as cores dos Nômades do Ar e leva seu planador para a batalha.', 700, 'skin:john:avatar', 'john'),
  ('skin:john:detetive', 'skins', 'Jhon Detetive', 'Sobretudo bege gasto, gravata frouxa, runas ocultas nos braços, cigarro aceso e domínio dos quatro elementos.', 250, 'skin:john:detetive', 'john'),
  ('skin:john:lucy', 'skins', 'Lucy', 'Cabelos loiros longos, vestido preto com renda, gargantilha e cruzes prateadas, com efeitos elementais.', 250, 'skin:john:lucy', 'john'),
  ('skin:bruce:aurin', 'skins', 'Bruce Soldado de Aurin', 'Traje tático preto, placas de aço e luzes azuis de combate.', 250, 'skin:bruce:aurin', 'bruce'),
  ('skin:bruce:monster-hunter', 'skins', 'Bruce Caçador', 'Bruce grisalho, com armadura de caçador marcada por batalhas, pingente de urso e espada nas costas.', 250, 'skin:bruce:monster-hunter', 'bruce'),
  ('skin:bruce:cavaleiro', 'skins', 'B.R.U.C.E.', 'Unidade robótica de combate fortemente blindada, equipada com lasers vermelhos e descarga de faíscas carmesins durante o Pacto.', 700, 'skin:bruce:cavaleiro', 'bruce'),
  ('skin:kryde:chrono', 'skins', 'Cronarca', 'O Senhor do Tempo assume tons de bronze e azul.', 250, 'skin:kryde:chrono', 'kryde'),
  ('skin:kryde:ghost', 'skins', 'Fantasma de Aço', 'Uma silhueta fria em branco e chumbo.', 250, 'skin:kryde:ghost', 'kryde'),
  ('skin:draella:adventurer', 'skins', 'Draella Aventureira', 'Armadura élfica verde com placas inspiradas em folhas, tiara dourada e proteção leve para explorar e lutar.', 250, 'skin:draella:adventurer', 'draella'),
  ('skin:draella:valente', 'skins', 'Agente Draella', 'Agente de campo com cabelo vermelho preso, uniforme verde-oliva, calça bege, botas de couro e fuzil.', 250, 'skin:draella:valente', 'draella'),
  ('skin:draella:druid', 'skins', 'Draella Druida', 'Draella veste os mantos do bosque, com cabelo ruivo cacheado, arco vivo, aljava e magia esmeralda que faz folhas orbitarem ao seu redor.', 250, 'skin:draella:druid', 'draella'),
  ('skin:yukio:midnight', 'skins', 'Chama da Meia-Noite', 'O fogo azul contrasta com uma armadura escura.', 250, 'skin:yukio:midnight', 'yukio'),
  ('skin:yukio:crystal', 'skins', 'Cristal Boreal', 'Branco, azul glacial e brilho de gelo.', 250, 'skin:yukio:crystal', 'yukio'),
  ('skin:valefor:twilight', 'skins', 'Crepúsculo', 'Uma mistura de luz pálida e sombra violeta.', 250, 'skin:valefor:twilight', 'valefor'),
  ('skin:valefor:golden', 'skins', 'Aurora Dourada', 'Dourado antigo e vinho para Luz e Sombra.', 250, 'skin:valefor:golden', 'valefor'),
  ('skin:inosuke:boar', 'skins', 'Fera das Montanhas', 'Uma paleta selvagem de pedra e couro.', 250, 'skin:inosuke:boar', 'inosuke'),
  ('skin:inosuke:scarlet', 'skins', 'Javali Escarlate', 'Marrom escuro com detalhes vermelhos.', 250, 'skin:inosuke:scarlet', 'inosuke'),
  ('skin:glando:frostbite', 'skins', 'Mordida Boreal', 'Gelo profundo e azul glacial para o Coração de Gelo.', 250, 'skin:glando:frostbite', 'glando'),
  ('skin:brunj:nebula', 'skins', 'Corsário Nebular', 'Branco estelar e azul cósmico para o pirata espacial.', 250, 'skin:brunj:nebula', 'brunj'),
  ('skin:misty:golden-dawn', 'skins', 'Aurora Dourada', 'Ouro claro e tons solares para a Arqueira Dourada.', 250, 'skin:misty:golden-dawn', 'misty'),
  ('skin:lucifer:fallen-angel', 'skins', 'Anjo Caído', 'Marfim queimado e vermelho infernal para Lúcifer.', 250, 'skin:lucifer:fallen-angel', 'lucifer'),
  ('character:kahel', 'characters', 'Khael', 'Desbloqueia o Lado Sombrio.', 850, 'kahel', null),
  ('character:kryde', 'characters', 'Kryde', 'Desbloqueia o Senhor do Tempo.', 950, 'kryde', null),
  ('character:glando', 'characters', 'Glando', 'Desbloqueia o Coração de Gelo.', 1200, 'glando', null),
  ('character:brunj', 'characters', 'Brunj', 'Desbloqueia o Pirata do Espaço.', 1200, 'brunj', null),
  ('character:misty', 'characters', 'Misty', 'Desbloqueia a Arqueira Dourada.', 1200, 'misty', null),
  ('character:lucifer', 'characters', 'Lúcifer', 'Desbloqueia o Anjo Caído.', 2000, 'lucifer', null),
  ('arena:brunj', 'arenas', 'Torre de Brunj', 'Uma torre sob o brilho frio da lua azul.', 700, 'brunj', null),
  ('arena:misty', 'arenas', 'Santuário de Misty', 'Um campo branco e futurista banhado em luz azul.', 700, 'misty', null),
  ('arena:lucifer', 'arenas', 'Trono de Lúcifer', 'Um cenário infernal que se transforma em cosmos.', 900, 'lucifer', null),
  ('music:battle-default', 'music', 'Trilha Padrão de Batalha', 'A música padrão das lutas, já liberada para todos.', 0, 'battle', null),
  ('music:battle-alt', 'music', 'Ritmo de Combate Alternativo', 'Trilha alternativa para as lutas comuns.', 10, 'battleAlt', null),
  ('music:boss-brunj', 'music', 'Tema de Brunj — JoJo', 'Tema de JoJo associado ao confronto contra Brunj.', 10, 'bossBrunj', null),
  ('music:boss-misty', 'music', 'Tema de Misty', 'Trilha do confronto contra Misty.', 10, 'bossMisty', null),
  ('music:boss-glando', 'music', 'Tema de Glando', 'Trilha do confronto contra Glando.', 10, 'bossGlando', null),
  ('music:boss-lucifer', 'music', 'Tema de Lúcifer', 'Trilha do confronto contra Lúcifer.', 10, 'bossLucifer', null),
  ('music:boss-rasga-mortalha', 'music', 'Raining Blood — Rasga Mortalha', 'Slayer — Reign in Blood (1986).', 10, 'bossRasgaMortalha', null),
  ('music:boss-baba-yaga', 'music', 'Refuse / Resist — Baba Yaga', 'Sepultura — Chaos A.D. (1993).', 10, 'bossBabaYaga', null),
  ('music:campanario', 'music', 'Campanário das Corujas', 'Trilha associada à missão de Rasga Mortalha.', 10, 'campanario', null),
  ('music:geada', 'music', 'Operação Geada Vermelha', 'Trilha associada à missão de Baba Yaga.', 10, 'geada', null),
  ('music:boss-brunj', 'music', 'Tema de Brunj — JoJo', 'Trilha de JoJo associada ao confronto contra Brunj.', 10, 'bossBrunj', null),
  ('music:boss-misty', 'music', 'Tema de Misty', 'Trilha do confronto contra Misty.', 10, 'bossMisty', null),
  ('music:boss-glando', 'music', 'Tema de Glando', 'Trilha do confronto contra Glando.', 10, 'bossGlando', null),
  ('music:boss-lucifer', 'music', 'Tema de Lúcifer', 'Trilha do confronto contra Lúcifer.', 10, 'bossLucifer', null)

on conflict (item_id) do update set
  category = excluded.category,
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  target_id = excluded.target_id,
  character_id = excluded.character_id,
  active = true;

create or replace function public.purchase_tavern_item(p_item_id text)
returns table (gold integer, item_id text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_item public.tavern_catalog%rowtype;
  v_gold integer;
begin
  if v_user is null then raise exception 'Entre na sua conta para comprar.'; end if;
  select * into v_item from public.tavern_catalog where tavern_catalog.item_id = p_item_id and active = true for share;
  if not found then raise exception 'Este item não está disponível.'; end if;
  if exists (select 1 from public.player_inventory i where i.user_id = v_user and i.item_id = p_item_id) then
    raise exception 'Você já possui este item.';
  end if;
  update public.player_profiles p
    set gold = p.gold - v_item.price, updated_at = now()
    where p.user_id = v_user and p.gold >= v_item.price
    returning p.gold into v_gold;
  if not found then raise exception 'Ouro insuficiente.'; end if;
  insert into public.player_inventory(user_id, item_id) values (v_user, p_item_id);
  return query select v_gold, p_item_id;
end;
$$;

create or replace function public.equip_tavern_skin(p_character_id text, p_skin_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_character text;
begin
  if v_user is null then raise exception 'Entre na sua conta para equipar uma skin.'; end if;
  if p_skin_id <> 'default' then
    select character_id into v_character
      from public.tavern_catalog
      where item_id = p_skin_id and category = 'skins' and active = true;
    if not found or v_character <> p_character_id then raise exception 'Skin inválida para este personagem.'; end if;
    if not exists (select 1 from public.player_inventory where user_id = v_user and item_id = p_skin_id) then
      raise exception 'Você ainda não possui esta skin.';
    end if;
  end if;
  insert into public.player_loadouts(user_id, character_id, skin_id)
  values (v_user, p_character_id, p_skin_id)
  on conflict (user_id, character_id) do update
    set skin_id = excluded.skin_id, updated_at = now();
end;
$$;

create or replace function public.equip_tavern_music(p_track_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_item text;
begin
  if v_user is null then raise exception 'Entre na sua conta para equipar músicas.'; end if;
  select item_id into v_item from public.tavern_catalog
    where category = 'music' and target_id = p_track_id and active = true;
  if not found or not exists (select 1 from public.player_inventory where user_id = v_user and item_id = v_item) then
    raise exception 'Você ainda não possui esta música.';
  end if;
  update public.player_profiles set equipped_music = p_track_id, updated_at = now() where user_id = v_user;
end;
$$;

create or replace function public.claim_match_reward(p_source_id text, p_amount integer, p_won boolean)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_gold integer;
begin
  if v_user is null then raise exception 'Entre na sua conta para salvar recompensas.'; end if;
  if p_source_id is null or length(p_source_id) < 8 then raise exception 'Identificador de partida inválido.'; end if;
  if p_amount < 0 or p_amount > 100 then raise exception 'Recompensa fora do limite.'; end if;
  insert into public.player_match_rewards(user_id, source_id, amount, won)
  values (v_user, p_source_id, p_amount, coalesce(p_won, false))
  on conflict (user_id, source_id) do nothing;
  if not found then
    select gold into v_gold from public.player_profiles where user_id = v_user;
    return v_gold;
  end if;
  update public.player_profiles
    set gold = gold + p_amount,
        wins = wins + case when p_won then 1 else 0 end,
        losses = losses + case when p_won then 0 else 1 end,
        updated_at = now()
    where user_id = v_user
    returning gold into v_gold;
  return v_gold;
end;
$$;

create or replace function public.claim_tower_character(p_character_id text, p_run_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_item text := 'character:' || p_character_id;
begin
  if v_user is null then raise exception 'Entre na sua conta para salvar desbloqueios.'; end if;
  if p_run_id is null or length(p_run_id) < 8 then raise exception 'Identificador da torre inválido.'; end if;
  if not exists (select 1 from public.tavern_catalog where item_id = v_item and category = 'characters' and active = true) then
    raise exception 'Personagem não é uma recompensa válida.';
  end if;
  insert into public.player_tower_rewards(user_id, run_id, character_id)
  values (v_user, p_run_id, p_character_id)
  on conflict (user_id, run_id) do nothing;
  if found then
    insert into public.player_inventory(user_id, item_id)
    values (v_user, v_item) on conflict do nothing;
  end if;
end;
$$;

revoke all on function public.purchase_tavern_item(text) from public;
revoke all on function public.equip_tavern_skin(text, text) from public;
revoke all on function public.equip_tavern_music(text) from public;
revoke all on function public.claim_match_reward(text, integer, boolean) from public;
revoke all on function public.claim_tower_character(text, text) from public;
grant execute on function public.purchase_tavern_item(text) to authenticated;
grant execute on function public.equip_tavern_skin(text, text) to authenticated;
grant execute on function public.equip_tavern_music(text) to authenticated;
grant execute on function public.claim_match_reward(text, integer, boolean) to authenticated;
grant execute on function public.claim_tower_character(text, text) to authenticated;


-- Permite equipar trilhas gratuitas sem exigir uma compra/inventário.
create or replace function public.equip_tavern_music(p_track_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_item text;
  v_price integer;
begin
  if v_user is null then raise exception 'Entre na sua conta para equipar músicas.'; end if;
  select item_id, price into v_item, v_price from public.tavern_catalog
    where category = 'music' and target_id = p_track_id and active = true;
  if not found then raise exception 'Música não encontrada.'; end if;
  if v_price > 0 and not exists (select 1 from public.player_inventory where user_id = v_user and item_id = v_item) then
    raise exception 'Você ainda não possui esta música.';
  end if;
  update public.player_profiles set equipped_music = p_track_id, updated_at = now() where user_id = v_user;
end;
$$;
revoke all on function public.equip_tavern_music(text) from public;
grant execute on function public.equip_tavern_music(text) to authenticated;
