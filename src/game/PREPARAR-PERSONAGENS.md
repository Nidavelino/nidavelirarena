# Preparar Glando e Khael

As pastas necessárias já existiam. Foram reservados quatro arquivos, sem alterar a luta nem colocar personagens incompletos no menu.

1. Preencha `sim/characters/glando.ts` e `sim/characters/khael.ts` com as regras. Use `misty.ts` e `zahir.ts` da mesma pasta como exemplos. Substitua `export {};` pela definição completa, com os imports necessários.
2. Preencha `scene/looks/glando.ts` e `scene/looks/khael.ts` com os visuais. Use `bosses.ts` e `zahir.ts` dessa pasta como exemplos.
3. Somente quando estiverem completos, importe Glando em `sim/characters/index.ts` e registre em `BOSSES`; Khael em `CHARACTERS`.
4. Importe os dois visuais em `scene/looks/index.ts` e registre em `LOOKS`.
5. Em `roster.ts`, coloque Glando em `BOSS_ENTRIES` com `playable: false` e Khael em `ROSTER` com `playable: true`. Defina também as frases.
6. Para enfrentar Glando na Arcanium, acrescente seu id em `BOSS_ORDER` de `arcade.ts` na posição desejada. Isso não foi feito agora.
7. Efeitos com novos nomes precisam de visual em `scene/fx.ts`; poses próprias ficam em `scene/rig.ts`.

`public/music/` e `public/portraits/` também estão reservadas para seus arquivos. Ainda não há integração com o tocador ou a seleção.

Mira vertical, música pré-carregada, skins e Online ficaram para outra etapa, para manter esta preparação pequena.
