# Conteúdo da Taverna: guia de expansão

A Taverna usa `src/game/tavernCatalog.ts` como catálogo central. A interface descobre
os itens desse catálogo automaticamente, então novas entradas não exigem criar uma
nova tela.

## Adicionar uma skin de paleta

1. Em `CORE_ITEMS`, adicione um item com ID estável no formato
   `skin:<personagem>:<slug>`. Informe também `characterId`.
2. Em `SKIN_PALETTES`, adicione uma paleta com as cores `skin`, `torso`,
   `arms` e `legs`.
3. Acrescente o mesmo ID, nome, descrição, preço e personagem em
   `SUPABASE_TAVERN_LOCAL_MIGRATION.sql`, no bloco de catálogo.

O preview da Taverna e os modelos durante a luta usam automaticamente a paleta
associada ao ID equipado. A aparência original continua disponível pelo botão
“Usar aparência original”.

## Adicionar uma arena completa

1. Crie a implementação em
   `src/game/scene/arenas/custom/<slug>/`.
2. Exporte uma função que monte um `THREE.Group` com o cenário.
3. Registre o tema em `src/game/scene/arenas/index.ts`, usando um ID estável.
4. Adicione a opção em `CORE_ITEMS` no catálogo e o mesmo registro no SQL.

As três pastas `arena-ruinas-01`, `arena-astral-02` e
`arena-industrial-03` já têm arenas-base sem obstáculos no centro. Quando
chegarem os modelos finais, basta substituir o construtor registrado; os IDs
salvos pelos jogadores continuam iguais.

## Pastas de torres

Os futuros modelos de torre ficam em `src/game/scene/towers/models/`, e suas
paletas/iluminação em `src/game/scene/towers/themes/`. A estrutura atual da
Torre de Aurin e a progressão do modo Torre foram preservadas nesta atualização.

## Salvamento local e contas

O perfil visitante é guardado no navegador em `aurin-local-player-v1`.
Ao criar ou acessar uma conta, o jogo tenta transferir ouro, vitórias, derrotas,
itens, skins equipadas, música e arena selecionada. O perfil local só é removido
depois que a função SQL confirma a migração; antes disso, ele permanece como
cópia de segurança no aparelho.

Para ativar a transferência e sincronizar o catálogo novo, execute
`SUPABASE_TAVERN_LOCAL_MIGRATION.sql` no SQL Editor do projeto, depois de
`SUPABASE_PROFILE_SETUP.sql`. A função de migração é idempotente por usuário
e identificador, para evitar duplicar o saldo caso a resposta da rede se perca.
