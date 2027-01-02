# Configuração de conta, progresso, Taverna e Online

## 1. Variáveis do jogo

No Lovable, mantenha estas variáveis de ambiente:

- `VITE_SUPABASE_URL`: URL principal do projeto, por exemplo `https://SEU-PROJETO.supabase.co`. **Não acrescente `/rest/v1/`.**
- `VITE_SUPABASE_PUBLISHABLE_KEY`: chave publicável `sb_publishable_...`.

No desenvolvimento local, copie `.env.example` para `.env` e preencha os valores. Na hospedagem, configure as mesmas variáveis no painel de ambiente e publique novamente.

## 2. Banco de dados de perfis e Taverna

Se ainda não executou, abra **Supabase → SQL Editor → New query** e execute `SUPABASE_PROFILE_SETUP.sql`.

Depois execute também `SUPABASE_USERNAME_ACCOUNTS_SETUP.sql`. Esse segundo script acrescenta o retrato ao perfil, garante nomes de jogador únicos e atualiza o gatilho usado na criação de contas. Se já existirem nomes repetidos, os perfis excedentes recebem um sufixo curto para preservar as contas.

O perfil novo começa com **500 moedas**. A Taverna usa o catálogo do banco e as operações de compra/equipamento são executadas por funções transacionais: o saldo não fica negativo e um item comprado não pode ser cobrado duas vezes para o mesmo jogador.

## 3. Login por nome e senha

Para não exigir e-mail na tela, a Arena usa uma função segura do Supabase:

1. Abra **Supabase → Edge Functions**.
2. Clique em **Deploy a new function → Via Editor**.
3. Dê o nome `player-auth`.
4. No editor, substitua o exemplo pelo conteúdo de `supabase/functions/player-auth/index.ts` deste repositório.
   Adicione também o arquivo `publicKeys.ts` da mesma pasta ao editor da função. A validação aceita as chaves públicas nomeadas do ambiente e a chave anon legada, mas continua recusando chaves desconhecidas.
5. Desative **Verify JWT** para essa função. O jogador ainda não tem sessão quando cria a conta; a própria função valida os campos e chama o Supabase Auth.
6. Clique em **Deploy function**.

A configuração `supabase/config.toml` já contém `verify_jwt = false` para quem publicar pela CLI. Pela tela do Dashboard, ajuste a opção equivalente antes de publicar.

No painel, mantenha **Authentication → Sign In / Providers → Email** habilitado. Embora o jogador não informe e-mail, o Supabase Auth usa internamente uma identidade de e-mail vinculada ao domínio do projeto para autenticar nome e senha. A função confirma a conta no servidor; o fluxo não envia e-mail de confirmação.

A função usa as chaves administrativas fornecidas internamente pelo ambiente do Supabase. **Não coloque chave secreta/service-role em `VITE_*`, no navegador ou no GitHub.** O código também mantém compatibilidade com os nomes antigos das variáveis de chave e com contas antigas que entravam usando e-mail.

**Importante:** as novas contas são identificadas por nome e senha, sem e-mail de recuperação. O jogador precisa guardar os dados de acesso. A opção de recuperação de senha poderá ser adicionada depois, quando definirmos um método de contato.

O Dashboard permite criar e publicar Edge Functions diretamente pelo editor do navegador. Consulte também:
- https://supabase.com/docs/guides/functions/quickstart-dashboard
- https://supabase.com/docs/guides/functions/secrets

## 4. Salas privadas do Online

Para habilitar as salas privadas, execute `SUPABASE_ONLINE_SETUP.sql` depois dos scripts de perfil. O lobby cria salas com código de convite e permite que o segundo jogador entre. Nesta versão, a luta em si ainda não está sincronizada.

## 5. Recompensas e limites atuais

- Uma conta recém-criada recebe 500 moedas.
- O jogo solicita moedas ao encerrar uma partida; o histórico evita creditar duas vezes o mesmo identificador.
- A Taverna consulta o mesmo saldo salvo no perfil.

Para alinhar o catálogo e ativar o envio de sugestões de skins, execute também
`SUPABASE_TAVERN_IMPROVEMENTS.sql` uma vez. As ideias enviadas pelo jogo são
guardadas em `public.skin_suggestions`; consulte-as em **Supabase → Table Editor
→ skin_suggestions** (ordenando por `created_at`, do mais recente para o mais antigo).
O formulário exige que o jogador esteja conectado a uma conta. Nesta versão, o
registro fica salvo no banco, mas não envia e-mail nem notificação instantânea.
- A recompensa de partida ainda é informada pelo cliente e limitada pela função do banco. Portanto, esta economia é adequada para testes e progressão inicial, mas ainda não é anti-cheat autoritativa. Antes de competições ranqueadas, o resultado e a quantidade de moedas devem ser validados por um servidor de partida.

## Segurança

A chave publicável é própria para o navegador quando as políticas RLS estão corretas. Senhas nunca são gravadas no perfil. Chaves secretas/service-role e senhas do banco devem permanecer somente no ambiente seguro do Supabase.