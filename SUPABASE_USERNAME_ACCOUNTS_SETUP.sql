-- Arena de Aurin: nomes de jogador, retratos e login por nome
-- Execute DEPOIS de SUPABASE_PROFILE_SETUP.sql e antes de publicar a nova versão.

-- Corrige também projetos que executaram a configuração antiga sem esse grant.
-- Somente o servidor pode verificar nomes; não conceder acesso a anon.
grant all on table public.player_profiles to service_role;

-- Cada perfil recebe um retrato padrão. Novas contas terão o avatar escolhido
-- na criação; contas antigas continuam com Claire até que o jogador troque.
alter table public.player_profiles
  add column if not exists avatar_id text not null default 'claire';

-- Nomes precisam ser únicos sem diferenciar maiúsculas/minúsculas.
-- Se contas antigas tiverem nomes repetidos, preserva a primeira e acrescenta
-- um sufixo curto às demais para que todos continuem podendo entrar.
with ranked_names as (
  select
    user_id,
    row_number() over (
      partition by lower(btrim(username))
      order by created_at asc, user_id asc
    ) as position
  from public.player_profiles
)
update public.player_profiles as profile
set username =
  left(coalesce(nullif(btrim(profile.username), ''), 'Aventureiro'), 11)
  || '_'
  || left(replace(profile.user_id::text, '-', ''), 6)
from ranked_names
where ranked_names.user_id = profile.user_id
  and ranked_names.position > 1;

create unique index if not exists player_profiles_username_ci_unique
  on public.player_profiles (lower(btrim(username)));

-- O trigger cria perfil com 500 de ouro e salva o retrato escolhido pelo jogador.
create or replace function public.handle_new_aurin_player()
returns trigger
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  chosen_name text;
  chosen_avatar text;
begin
  chosen_name := coalesce(
    nullif(btrim(new.raw_user_meta_data ->> 'username'), ''),
    nullif(split_part(coalesce(new.email, 'aventureiro'), '@', 1), ''),
    'Aventureiro'
  );

  chosen_avatar := coalesce(nullif(btrim(new.raw_user_meta_data ->> 'avatar_id'), ''), 'claire');
  if chosen_avatar not in (
    'claire', 'guts', 'severino', 'darkkano', 'zahir',
    'wanheada', 'ember', 'glando', 'kahel', 'kryde',
    'brunj', 'misty', 'lucifer', 'john', 'bruce',
    'draella', 'yukio', 'valefor', 'inosuke'
  ) then
    chosen_avatar := 'claire';
  end if;

  insert into public.player_profiles(user_id, username, gold, avatar_id)
  values (new.id, chosen_name, 500, chosen_avatar)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_aurin on auth.users;
create trigger on_auth_user_created_aurin
  after insert on auth.users
  for each row execute procedure public.handle_new_aurin_player();
