# Dev hooks

In development only, `window.__game` is the running `GameSession` (set in `Game.tsx` once a match starts):

- `__game.world` — the match state (`phase`, `fighters`, `wins`).
- `__game.player` / `__game.enemy` — fighters; set `ult = 100` or `hp` to reach a state fast.
- `__game.input.pressAbility(i)` — cast ability `i` (0 to 4) on the next frame.
- `__game.input.holdAbility(i, true)` after `pressAbility(i)` keeps a charged ability held; `holdAbility(i, false)` releases it. `__game.player.charging.t` is the time held.
- A bot keeps its last movement intent when `isBot` is set to false: zero `intent.mx`, `intent.mz` and `intent.attack` to make it stand still.
- `/?luta=guts,claire,dificil` (any build) starts a match directly: player, enemy, difficulty.
- The normal flow is mode menu → 1x1 select (tabs "Você"/"Rival" choose which side a portrait sets) → versus screen (`canvas[data-versus-ready]`, button "Começar luta") → fight; the deep link skips all three.
