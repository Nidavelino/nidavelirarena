# Dev hooks

In development only, `window.__game` is the running `GameSession` (set in `Game.tsx` once a match starts):

- `__game.world` — the match state (`phase`, `fighters`, `wins`).
- `__game.player` / `__game.enemy` — fighters; set `ult = 100` or `hp` to reach a state fast.
- `__game.input.pressAbility(i)` — cast ability `i` (0 to 4) on the next frame.
- `/?luta=guts,claire,dificil` (any build) starts a match directly: player, enemy, difficulty.
- The normal flow is mode menu → 1x1 select → versus screen (`canvas[data-versus-ready]`, button "Começar luta") → fight; the deep link skips all three.
