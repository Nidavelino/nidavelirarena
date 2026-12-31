-- Arena de Aurin: atualização da Taverna local e migração de visitante para conta.
-- Execute UMA vez no Supabase SQL Editor, depois de SUPABASE_PROFILE_SETUP.sql.
-- Não contém chaves secretas. A função só pode ser chamada por usuários autenticados.

alter table public.player_profiles
  add column if not exists avatar_id text not null default 'claire',
  add column if not exists equipped_arena text not null default 'aurin';

create table if not exists public.player_guest_migrations (
  user_id uuid not null references auth.users(id) on delete cascade,
  migration_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, migration_id)
);
alter table public.player_guest_migrations enable row level security;
revoke all on public.player_guest_migrations from anon, authenticated;

-- Mantém o catálogo SQL alinhado ao catálogo da Taverna do jogo.
insert into public.tavern_catalog(item_id, category, name, description, price, target_id, character_id)
values
  ('skin:claire:crimson', 'skins', 'Nêmesis Carmesim', 'Uma paleta rubra para a alquimista de sangue.', 250, 'skin:claire:crimson', 'claire'),
  ('skin:guts:ashen', 'skins', 'Lobo Cinzento', 'A armadura de Guts ganha tons de cinza e aço frio.', 250, 'skin:guts:ashen', 'guts'),
  ('skin:severino:watcher', 'skins', 'Vigia Carmesim', 'Tons escuros e vinho inspirados no observador.', 250, 'skin:severino:watcher', 'severino'),
  ('skin:darkkano:void', 'skins', 'Vazio Violeta', 'Uma presença violeta para o samurai negro.', 250, 'skin:darkkano:void', 'darkkano'),
  ('skin:ember:blueflame', 'skins', 'Chama Azul', 'O prodígio do fogo assume uma paleta de chamas azuis.', 250, 'skin:ember:blueflame', 'ember'),
  ('skin:claire:ivory', 'skins', 'Voto de Marfim', 'Véus claros e tons de porcelana para a alquimista.', 250, 'skin:claire:ivory', 'claire'),
  ('skin:guts:berserker', 'skins', 'Fúria Escarlate', 'Aço escurecido e detalhes de vermelho profundo.', 250, 'skin:guts:berserker', 'guts'),
  ('skin:severino:ivory', 'skins', 'Oráculo de Marfim', 'Uma variação pálida e dourada do Rei Demônio.', 250, 'skin:severino:ivory', 'severino'),
  ('skin:darkkano:eclipse', 'skins', 'Eclipse Carmesim', 'Violeta profundo, carvão e marcas rubras.', 300, 'skin:darkkano:eclipse', 'darkkano'),
  ('skin:ember:ash', 'skins', 'Cinzas do Dragão', 'Uma armadura de carvão com brasas alaranjadas.', 250, 'skin:ember:ash', 'ember'),
  ('skin:ember:trunks', 'skins', 'Ember — Guerreiro do Amanhã', 'Jaqueta azul de combate, espada nas costas e aura dourada que cresce com o Superaquecimento.', 700, 'skin:ember:trunks', 'ember'),
  ('skin:ember:forjador', 'skins', 'Ember — Forjador', 'Motoqueiro infernal com caveira em chamas, espada ardente, correntes flutuantes e escapamentos acesos.', 250, 'skin:ember:forjador', 'ember'),
  ('skin:kahel:abyss', 'skins', 'Abismo Vivo', 'Uma presença sombria marcada por tons de violeta.', 250, 'skin:kahel:abyss', 'kahel'),
  ('skin:kahel:ashen', 'skins', 'Príncipe das Cinzas', 'Cinza, osso e bronze envelhecido.', 300, 'skin:kahel:ashen', 'kahel'),
  ('skin:wanheada:obsidian', 'skins', 'Obsidiana', 'Uma paleta escura com reflexos de brasa.', 250, 'skin:wanheada:obsidian', 'wanheada'),
  ('skin:wanheada:ember', 'skins', 'Dança das Brasas', 'Vermelho vivo e cobre incandescente.', 250, 'skin:wanheada:ember', 'wanheada'),
  ('skin:zahir:royal', 'skins', 'Realeza Turquesa', 'Uma variação régia em azul e ouro.', 250, 'skin:zahir:royal', 'zahir'),
  ('skin:zahir:reef', 'skins', 'Náufrago do Recife', 'Tons oceânicos e couro desgastado.', 250, 'skin:zahir:reef', 'zahir'),
  ('skin:zahir:mendigo-dos-mares', 'skins', 'Mendigo dos Mares', 'Dreads loiro-sujos, estrela-do-mar no rosto, capa rasgada, limo verde, prancha remendada e invocações marinhas.', 150, 'skin:zahir:mendigo-dos-mares', 'zahir'),
  ('skin:john:storm', 'skins', 'Olho da Tempestade', 'Azul elétrico e grafite para o Avatar.', 250, 'skin:john:storm', 'john'),
  ('skin:john:earth', 'skins', 'Guardião da Terra', 'Verde mineral, areia e pedra.', 300, 'skin:john:earth', 'john'),
  ('skin:john:avatar', 'skins', 'Avatar Jhon', 'O mestre dos quatro elementos veste as cores dos Nômades do Ar e leva seu planador para a batalha.', 700, 'skin:john:avatar', 'john'),
  ('skin:john:lucy', 'skins', 'Lucy', 'Cabelos loiros longos, vestido preto com renda, gargantilha e cruzes prateadas, com efeitos elementais.', 300, 'skin:john:lucy', 'john'),
  ('skin:bruce:iron', 'skins', 'Punho de Ferro', 'Aço frio e couro negro para o veterano.', 250, 'skin:bruce:iron', 'bruce'),
  ('skin:bruce:veteran', 'skins', 'Cicatrizes de Guerra', 'Tons militares gastos pelo tempo.', 250, 'skin:bruce:veteran', 'bruce'),
  ('skin:kryde:chrono', 'skins', 'Cronarca', 'O Senhor do Tempo assume tons de bronze e azul.', 250, 'skin:kryde:chrono', 'kryde'),
  ('skin:kryde:ghost', 'skins', 'Fantasma de Aço', 'Uma silhueta fria em branco e chumbo.', 250, 'skin:kryde:ghost', 'kryde'),
  ('skin:draella:moon', 'skins', 'Caçadora Lunar', 'Prata, azul noturno e couro escuro.', 300, 'skin:draella:moon', 'draella'),
  ('skin:draella:thorn', 'skins', 'Espinhos da Mata', 'Verde profundo e tons terrosos.', 250, 'skin:draella:thorn', 'draella'),
  ('skin:yukio:midnight', 'skins', 'Chama da Meia-Noite', 'O fogo azul contrasta com uma armadura escura.', 250, 'skin:yukio:midnight', 'yukio'),
  ('skin:yukio:crystal', 'skins', 'Cristal Boreal', 'Branco, azul glacial e brilho de gelo.', 300, 'skin:yukio:crystal', 'yukio'),
  ('skin:valefor:twilight', 'skins', 'Crepúsculo', 'Uma mistura de luz pálida e sombra violeta.', 250, 'skin:valefor:twilight', 'valefor'),
  ('skin:valefor:golden', 'skins', 'Aurora Dourada', 'Dourado antigo e vinho para Luz e Sombra.', 250, 'skin:valefor:golden', 'valefor'),
  ('skin:inosuke:boar', 'skins', 'Fera das Montanhas', 'Uma paleta selvagem de pedra e couro.', 250, 'skin:inosuke:boar', 'inosuke'),
  ('skin:inosuke:scarlet', 'skins', 'Javali Escarlate', 'Marrom escuro com detalhes vermelhos.', 250, 'skin:inosuke:scarlet', 'inosuke'),
  ('skin:glando:frostbite', 'skins', 'Mordida Boreal', 'Gelo profundo e azul glacial para o Coração de Gelo.', 250, 'skin:glando:frostbite', 'glando'),
  ('skin:brunj:nebula', 'skins', 'Corsário Nebular', 'Branco estelar e azul cósmico para o pirata espacial.', 250, 'skin:brunj:nebula', 'brunj'),
  ('skin:misty:golden-dawn', 'skins', 'Aurora Dourada', 'Ouro claro e tons solares para a Arqueira Dourada.', 250, 'skin:misty:golden-dawn', 'misty'),
  ('skin:lucifer:fallen-angel', 'skins', 'Anjo Caído', 'Marfim queimado e vermelho infernal para Lúcifer.', 250, 'skin:lucifer:fallen-angel', 'lucifer'),
  ('character:kahel', 'characters', 'Khael', 'Desbloqueia o Lado Sombrio para todos os modos compatíveis.', 600, 'kahel', null),
  ('character:kryde', 'characters', 'Kryde', 'Desbloqueia o Senhor do Tempo.', 600, 'kryde', null),
  ('character:glando', 'characters', 'Glando', 'Desbloqueia o Coração de Gelo.', 1000, 'glando', null),
  ('character:brunj', 'characters', 'Brunj', 'Desbloqueia o Pirata do Espaço.', 1000, 'brunj', null),
  ('character:misty', 'characters', 'Misty', 'Desbloqueia a Arqueira Dourada.', 1000, 'misty', null),
  ('character:lucifer', 'characters', 'Lúcifer', 'Desbloqueia o Anjo Caído.', 2000, 'lucifer', null),
  ('arena:aurin', 'arenas', 'Pátio de Aurin', 'A arena clássica do reino. Mantida como a experiência padrão.', 0, 'aurin', null),
  ('arena:coliseu', 'arenas', 'Coliseu de Aurin', 'Um anfiteatro de areia, pedra, arquibancadas e tochas acesas.', 0, 'coliseu', null),
  ('arena:campanarios', 'arenas', 'Campanário das Corujas', 'Uma torre cinzenta sob tempestade roxa, com sinos, relâmpagos e chuva.', 0, 'campanario-das-corujas', null),
  ('arena:geada-vermelha', 'arenas', 'Geada', 'Geada: complexo industrial abandonado, com contêineres, gelo, alarmes vermelhos e nevasca dinâmica.', 0, 'operacao-geada-vermelha', null),
  ('arena:ruinas-01', 'arenas', 'Espaço de Modelagem I', 'Base vazia reservada para uma futura arena de ruínas.', 0, 'arena-ruinas-01', null),
  ('arena:astral-02', 'arenas', 'Espaço de Modelagem II', 'Base vazia reservada para uma futura arena astral.', 0, 'arena-astral-02', null),
  ('arena:industrial-03', 'arenas', 'Espaço de Modelagem III', 'Base vazia reservada para uma futura arena industrial.', 0, 'arena-industrial-03', null),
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

-- Transfere o progresso local uma única vez por identificador de migração.
-- Em conta nova, preserva o saldo final do visitante; em conta existente,
-- transfere apenas moedas obtidas em partidas, sem descontar o saldo anterior.
create or replace function public.merge_guest_tavern_state(
  p_migration_id text,
  p_is_new_account boolean,
  p_guest_gold integer,
  p_guest_wins integer,
  p_guest_losses integer,
  p_item_ids text[],
  p_loadouts jsonb,
  p_equipped_music text,
  p_equipped_arena text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_loadout record;
  v_music_item text;
  v_arena_item text;
begin
  if v_user is null then raise exception 'Entre na sua conta para migrar o progresso.'; end if;
  if p_migration_id is null or length(p_migration_id) < 8 or length(p_migration_id) > 120 then
    raise exception 'Identificador de migração inválido.';
  end if;
  if p_guest_gold is null or p_guest_gold < 0 or p_guest_gold > 10000000 then
    raise exception 'Saldo local inválido.';
  end if;
  if coalesce(p_guest_wins, 0) < 0 or coalesce(p_guest_losses, 0) < 0 then
    raise exception 'Estatísticas locais inválidas.';
  end if;

  insert into public.player_guest_migrations(user_id, migration_id)
  values (v_user, p_migration_id)
  on conflict (user_id, migration_id) do nothing;
  if not found then
    return;
  end if;

  if coalesce(p_is_new_account, false) then
    -- New account already received its starting 500 coins; replace that
    -- starter balance with the visitor's final balance (after purchases).
    update public.player_profiles
      set gold = p_guest_gold,
          wins = wins + least(coalesce(p_guest_wins, 0), 100000),
          losses = losses + least(coalesce(p_guest_losses, 0), 100000),
          updated_at = now()
      where user_id = v_user;
  else
    -- Existing accounts keep their current balance; only visitor earnings
    -- above the visitor's original 500 coins are added.
    update public.player_profiles
      set gold = gold + greatest(0, p_guest_gold - 500),
          wins = wins + least(coalesce(p_guest_wins, 0), 100000),
          losses = losses + least(coalesce(p_guest_losses, 0), 100000),
          updated_at = now()
      where user_id = v_user;
  end if;

  insert into public.player_inventory(user_id, item_id)
  select v_user, supplied.item_id
    from unnest(coalesce(p_item_ids, array[]::text[])) as supplied(item_id)
    join public.tavern_catalog catalog
      on catalog.item_id = supplied.item_id and catalog.active = true
  on conflict (user_id, item_id) do nothing;

  for v_loadout in
    select key as character_id, value as skin_id
      from jsonb_each_text(coalesce(p_loadouts, '{}'::jsonb))
  loop
    if v_loadout.skin_id = 'default' then
      insert into public.player_loadouts(user_id, character_id, skin_id)
      values (v_user, v_loadout.character_id, 'default')
      on conflict (user_id, character_id) do update
        set skin_id = excluded.skin_id, updated_at = now();
    elsif exists (
      select 1 from public.tavern_catalog catalog
      join public.player_inventory inventory
        on inventory.user_id = v_user and inventory.item_id = catalog.item_id
      where catalog.item_id = v_loadout.skin_id
        and catalog.category = 'skins'
        and catalog.character_id = v_loadout.character_id
        and catalog.active = true
    ) then
      insert into public.player_loadouts(user_id, character_id, skin_id)
      values (v_user, v_loadout.character_id, v_loadout.skin_id)
      on conflict (user_id, character_id) do update
        set skin_id = excluded.skin_id, updated_at = now();
    end if;
  end loop;

  if coalesce(p_equipped_music, 'battle') = 'battle' then
    update public.player_profiles set equipped_music = 'battle' where user_id = v_user;
  else
    select item_id into v_music_item
      from public.tavern_catalog
      where category = 'music' and target_id = p_equipped_music and active = true
      limit 1;
    if v_music_item is not null and exists (
      select 1 from public.player_inventory where user_id = v_user and item_id = v_music_item
    ) then
      update public.player_profiles set equipped_music = p_equipped_music where user_id = v_user;
    end if;
  end if;

  select item_id into v_arena_item
    from public.tavern_catalog
    where category = 'arenas' and target_id = p_equipped_arena and active = true
    limit 1;
  if v_arena_item is not null and (
    exists (select 1 from public.tavern_catalog where item_id = v_arena_item and price = 0)
    or exists (select 1 from public.player_inventory where user_id = v_user and item_id = v_arena_item)
  ) then
    update public.player_profiles set equipped_arena = p_equipped_arena where user_id = v_user;
  end if;
end;
$$;

create or replace function public.equip_tavern_arena(p_arena_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_item_id text;
  v_price integer;
begin
  if v_user is null then raise exception 'Entre na sua conta para sincronizar a arena.'; end if;
  select item_id, price into v_item_id, v_price
    from public.tavern_catalog
    where category = 'arenas' and target_id = p_arena_id and active = true
    limit 1;
  if not found then raise exception 'Arena não encontrada.'; end if;
  if v_price > 0 and not exists (
    select 1 from public.player_inventory where user_id = v_user and item_id = v_item_id
  ) then
    raise exception 'Você ainda não possui esta arena.';
  end if;
  update public.player_profiles
    set equipped_arena = p_arena_id, updated_at = now()
    where user_id = v_user;
end;
$$;

revoke all on function public.merge_guest_tavern_state(text, boolean, integer, integer, integer, text[], jsonb, text, text) from public;
revoke all on function public.equip_tavern_arena(text) from public;
grant execute on function public.merge_guest_tavern_state(text, boolean, integer, integer, integer, text[], jsonb, text, text) to authenticated;
grant execute on function public.equip_tavern_arena(text) to authenticated;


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
