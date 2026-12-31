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


-- Atualiza os preços das skins no catálogo online:
-- 1 estrela = 150, 2 estrelas = 250, 5 estrelas (lendária) = 700.
update public.tavern_catalog
set price = case
  when item_id = 'skin:zahir:mendigo-dos-mares' then 150
  when item_id in (
    'skin:claire:chapeuzinho',
    'skin:claire:sangue-gelido',
    'skin:ember:trunks',
    'skin:wanheada:pirate',
    'skin:wanheada:exe',
    'skin:zahir:fada-bailarina',
    'skin:john:avatar',
    'skin:bruce:cavaleiro'
  ) then 700
  else 250
end
where category = 'skins';

-- Garante que as duas skins recentes do Ember estejam disponíveis no catálogo online.
insert into public.tavern_catalog(item_id, category, name, description, price, target_id, character_id)
values
  ('skin:ember:trunks', 'skins', 'Ember — Guerreiro do Amanhã', 'Jaqueta azul de combate, espada nas costas e aura dourada que cresce com o Superaquecimento.', 700, 'skin:ember:trunks', 'ember'),
  ('skin:ember:forjador', 'skins', 'Ember — Forjador', 'Motoqueiro infernal com caveira em chamas, espada ardente, correntes flutuantes e escapamentos acesos.', 250, 'skin:ember:forjador', 'ember'),
  ('skin:zahir:mendigo-dos-mares', 'skins', 'Mendigo dos Mares', 'Dreads loiro-sujos, estrela-do-mar no rosto, capa rasgada, limo verde, prancha remendada e invocações marinhas.', 150, 'skin:zahir:mendigo-dos-mares', 'zahir')
on conflict (item_id) do update set
  category = excluded.category,
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  target_id = excluded.target_id,
  character_id = excluded.character_id,
  active = true;


-- Severino — Invocador: skin especial de duas estrelas (250 moedas).
insert into public.tavern_catalog(item_id, category, name, description, price, target_id, character_id)
values (
  'skin:severino:invocador',
  'skins',
  'Severino — Invocador',
  'Manto de sombras líquidas sem pés, cabelo pálido, tentáculos de sombra e fragmentos glitch ciano, magenta e violeta.',
  250,
  'skin:severino:invocador',
  'severino'
)
on conflict (item_id) do update set
  category = excluded.category,
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  target_id = excluded.target_id,
  character_id = excluded.character_id,
  active = true;

-- Severino — Cangaceiro: skin especial de duas estrelas (250 moedas).
insert into public.tavern_catalog(item_id, category, name, description, price, target_id, character_id)
values (
  'skin:severino:cangaceiro',
  'skins',
  'Severino — Cangaceiro',
  'Gibão e chapéu de couro ornamentado, lenço vermelho, cartucheira de latão, peixeira, carabina e miragem glitch do sertão.',
  250,
  'skin:severino:cangaceiro',
  'severino'
)
on conflict (item_id) do update set
  category = excluded.category,
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  target_id = excluded.target_id,
  character_id = excluded.character_id,
  active = true;

-- Severino — Cultista: skin especial de duas estrelas (250 moedas).
insert into public.tavern_catalog(item_id, category, name, description, price, target_id, character_id)
values (
  'skin:severino:cultista',
  'skins',
  'Severino — Cultista',
  'Manto carmesim remendado com runas, chapéu de bruxo escalonado, olhos de brasa, ombreiras espinhadas e barra flamejante.',
  250,
  'skin:severino:cultista',
  'severino'
)
on conflict (item_id) do update set
  category = excluded.category,
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  target_id = excluded.target_id,
  character_id = excluded.character_id,
  active = true;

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
