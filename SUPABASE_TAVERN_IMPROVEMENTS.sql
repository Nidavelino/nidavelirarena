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
  when 'character:lucifer' then 1600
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
