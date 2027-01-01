-- Arena de Aurin: preços atualizados e caixa de sugestões de skins.
-- Execute UMA vez no Supabase SQL Editor, depois de SUPABASE_PROFILE_SETUP.sql
-- e SUPABASE_TAVERN_LOCAL_MIGRATION.sql.
--
-- As sugestões enviadas pelo jogo ficam na tabela public.skin_suggestions.
-- Para ler as mensagens no painel do Supabase, abra Table Editor > skin_suggestions
-- ou execute: select * from public.skin_suggestions order by created_at desc;

begin;

update public.tavern_catalog
set price = case item_id
  when 'character:kahel' then 600
  when 'character:kryde' then 600
  when 'character:glando' then 1000
  when 'character:brunj' then 1000
  when 'character:misty' then 1000
  when 'character:lucifer' then 2000
  else price
end
where item_id in (
  'character:kahel',
  'character:kryde',
  'character:glando',
  'character:brunj',
  'character:misty',
  'character:lucifer'
);


-- Sincroniza o catálogo online com os 42 IDs ativos no catálogo do jogo.
-- IDs antigos ficam inativos (compras antigas são preservadas); loadouts quebrados voltam ao visual-base.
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
  ('skin:lucifer:fallen-angel', 'skins', 'Anjo Caído', 'Marfim queimado e vermelho infernal para Lúcifer.', 250, 'skin:lucifer:fallen-angel', 'lucifer')
on conflict (item_id) do update set
  category = excluded.category,
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  target_id = excluded.target_id,
  character_id = excluded.character_id,
  active = true;

update public.tavern_catalog
set active = false
where category = 'skins'
  and item_id not in (
    'skin:claire:chapeuzinho',
    'skin:claire:peste',
    'skin:guts:ashen',
    'skin:severino:invocador',
    'skin:severino:cangaceiro',
    'skin:severino:cultista',
    'skin:darkkano:void',
    'skin:ember:blueflame',
    'skin:ember:trunks',
    'skin:ember:forjador',
    'skin:claire:ivory',
    'skin:guts:berserker',
    'skin:darkkano:eclipse',
    'skin:kahel:abyss',
    'skin:kahel:ashen',
    'skin:wanheada:pirate',
    'skin:wanheada:exe',
    'skin:wanheada:ferias',
    'skin:zahir:reef',
    'skin:zahir:mendigo-dos-mares',
    'skin:zahir:fada-bailarina',
    'skin:john:avatar',
    'skin:john:detetive',
    'skin:john:lucy',
    'skin:bruce:aurin',
    'skin:bruce:monster-hunter',
    'skin:bruce:cavaleiro',
    'skin:kryde:chrono',
    'skin:kryde:ghost',
    'skin:draella:adventurer',
    'skin:draella:valente',
    'skin:draella:druid',
    'skin:yukio:midnight',
    'skin:yukio:crystal',
    'skin:valefor:twilight',
    'skin:valefor:golden',
    'skin:inosuke:boar',
    'skin:inosuke:scarlet',
    'skin:glando:frostbite',
    'skin:brunj:nebula',
    'skin:misty:golden-dawn',
    'skin:lucifer:fallen-angel'
  );

update public.player_loadouts loadout
set skin_id = 'default', updated_at = now()
where loadout.skin_id <> 'default'
  and not exists (
    select 1
    from public.tavern_catalog catalog
    where catalog.item_id = loadout.skin_id
      and catalog.category = 'skins'
      and catalog.character_id = loadout.character_id
      and catalog.active = true
  );

create table if not exists public.skin_suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  username text not null,
  character_id text not null,
  suggestion text not null,
  created_at timestamptz not null default now(),
  constraint skin_suggestions_username_length check (char_length(btrim(username)) between 1 and 40),
  constraint skin_suggestions_character_length check (char_length(btrim(character_id)) between 1 and 64),
  constraint skin_suggestions_text_length check (char_length(btrim(suggestion)) between 5 and 600)
);

create index if not exists skin_suggestions_created_at_idx
  on public.skin_suggestions (created_at desc);

alter table public.skin_suggestions enable row level security;

drop policy if exists "Players can submit their own skin suggestions" on public.skin_suggestions;
create policy "Players can submit their own skin suggestions"
  on public.skin_suggestions
  for insert
  to authenticated
  with check (user_id = auth.uid());

revoke all on public.skin_suggestions from anon, authenticated;
grant insert on public.skin_suggestions to authenticated;

commit;
