# Arena de Aurin — roteiro

Detalhes das etapas: memória `feature/atualizacao-etapas.md`. Estilo: memória `design/nome-e-estilo.md`.

- [x] Etapa 1: menu de modos, configurações e tela de versus.
- [x] Estética sombria (Dark Souls): paleta e menus, tela inicial, seleção no layout da referência, HUD, mensagens, arena e cores mutadas.
- [x] Etapa 2: ajustes nos personagens (sem mexer no Bruce nem na Draella), Guts de volta e Wanheada reformulada.
- [x] Etapa 4: modo Arcade com a torre Arcanium, chefes Brunj, Misty e Lúcifer, desafiante misterioso e Kryde desbloqueável.
- [x] Etapa 3: Yukio, Valefor e Inosuke; defesa/esquiva de cada lutador; arenas dos chefes.
- [x] Bloco 1: erro de compilação corrigido, Misty com 130 de vida, Lúcifer com 100 por fase.
- [ ] Bloco 2: novo visual do Ember (imagem enviada) e espada preta no ataque básico (aguarda o usuário pedir).
- [x] Glando: regras e visual do usuário integrados, jogador/adversário no Debug; Praga na apresentação antes da luta.
- [ ] Glando no Arcade: posição na torre aguarda a lista de torres do usuário.
- [x] Chefes, Khael e Kryde desbloqueáveis como escolha após vencer uma torre, sem batalha secreta.
- [ ] Códigos secretos: ainda não solicitados nesta etapa.
- [ ] Modo Online: salas privadas por código, contas de jogadores e ranking de vitórias (escolhas confirmadas; implementação pendente).
- [x] Preparação econômica: arquivos reservados de regras e visual para Glando (chefe) e Khael (jogável), instruções e pastas de músicas/retratos; sem registrar personagens incompletos.
- [x] Khael integrado com regras e visual do usuário, Urso Polar e acesso no Debug.
- [ ] Mira vertical, música pré-carregada com troca/repetição e seleção com retratos: aguardam uma próxima etapa autorizada.

## Pedido atual
- [x] Glando: Corte Congelante com carregamento, Prisão de Gelo com espinhos e fases de 120/90 de vida.
- [ ] Conferir visualmente os novos efeitos do Glando em uma luta.
- [x] Corrigir nos scripts a permissão de service_role para consultar perfis e documentar o reparo do erro 500 na verificação de nome.
- [ ] Aplicar a permissão no Supabase externo e testar um cadastro real (aguarda execução pelo proprietário; sem conexão administrativa disponível).
- [x] Corrigir a validação de chaves públicas da função player-auth e testar chaves atuais, secundárias, legadas e inválidas.
- [ ] Publicar a função player-auth corrigida no Supabase externo e confirmar acesso real (aguarda publicação pelo proprietário).
- [x] Hitstun nos básicos, empurrões/puxões, baleia, Corte Vampírico e sniper.
- [x] Impactos leves, zoom de golpes pesados/ultimates e queda com onda de choque, reutilizando efeitos.
- [x] Conferir testes, compilação e impacto na luta pelo navegador.
- Adiados para manter o escopo econômico: crateras detalhadas, rastros dedicados e pulo duplo.

## Survival
- [x] Base: dados das 4 regiões e 8 histórias (`src/data/survivalStories.ts`), tela Região → História → Jogar e botão no menu.
- [ ] Ondas: carregar a paleta da história na arena e rodar as 5 ondas com inimigos placeholder por função (próxima etapa).
- [ ] Depois: modelos 3D dos inimigos e perigos ambientais de cada região.

## Visuais do Campanário
- [x] Localizar os seis modelos existentes e corrigir os erros de animação que impedem a compilação.
- [x] Testar montagem/animação dos seis modelos e abrir a missão no navegador, conferindo os IDs nas cinco ondas.
