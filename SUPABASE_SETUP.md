# Configuração de conta, progresso e Taverna

1. No Supabase, abra **SQL Editor → New query**.
2. Cole e execute o conteúdo de `SUPABASE_PROFILE_SETUP.sql`.
3. Em **Authentication → Providers → Email**, mantenha Email habilitado. Para testes, pode desabilitar a confirmação de e-mail; para produção, mantenha-a ativa e configure SMTP.
4. Crie as variáveis de ambiente no projeto:
   - `VITE_SUPABASE_URL`: Project URL.
   - `VITE_SUPABASE_PUBLISHABLE_KEY`: chave publicável `sb_publishable_...`.
5. No desenvolvimento local, copie `.env.example` para `.env` e preencha os valores. Na hospedagem, configure as mesmas variáveis no painel de ambiente e faça novo deploy.
6. Para habilitar as salas privadas do Online, execute também `SUPABASE_ONLINE_SETUP.sql` no SQL Editor, depois do script de perfil.

A chave publicável é a única chave usada no navegador. A senha do banco e qualquer chave `sb_secret_`/service-role/JWT signing jamais devem ser colocadas em variáveis `VITE_*` nem no GitHub.

O script cria perfis com 500 de ouro inicial, inventário, skins equipadas, catálogo e funções transacionais de compra/recompensa. O RPC impede saldo negativo e duplicação do mesmo identificador de recompensa; ainda assim, as recompensas de partidas são uma versão inicial baseada no cliente, não um sistema anti-cheat autoritativo. O servidor de partidas deverá validar resultados antes de tornar a economia competitiva. O script `SUPABASE_ONLINE_SETUP.sql` cria salas privadas com códigos de convite e acesso restrito aos dois participantes. A primeira versão do lobby atualiza a presença por consulta periódica; a sincronização da luta será uma etapa separada.
