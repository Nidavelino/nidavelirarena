# Dev hooks

In development only, `window.__game` is the running `GameSession` (set in `Game.tsx` once a match starts):

- `__game.world` — the match state (`phase`, `fighters`, `wins`).
- `__game.player` / `__game.enemy` — fighters; set `ult = 100` or `hp` to reach a state fast.
- `__game.input.pressAbility(i)` — cast ability `i` (0 to 4) on the next frame.
- `__game.input.holdAbility(i, true)` after `pressAbility(i)` keeps a charged ability held; `holdAbility(i, false)` releases it. `__game.player.charging.t` is the time held.
- A bot keeps its last movement intent when `isBot` is set to false: zero `intent.mx`, `intent.mz` and `intent.attack` to make it stand still.
- `/?luta=guts,claire,dificil` (any build) starts a match directly: player, enemy, difficulty.
- The normal flow is mode menu → 1x1 select (tabs "Você"/"Rival" choose which side a portrait sets) → versus screen (`canvas[data-versus-ready]`, button "Começar luta") → fight; the deep link skips all three.
- Arcade (development only): `/?arcade=claire,7` opens a tower floor directly (0 to 6 random fighters, 7 Brunj, 8 Misty, 9 Lúcifer); `/?arcade=claire,kryde` opens the mysterious challenger. `__game.config.arcade` holds the floor label.
- To end a fight through the real damage path (second life bars, unlocks), set `enemy.hp = 1` and push a status `{kind:'teste',label:'Teste',color:'#fff',t:6,dur:6,dps:60,acc:0}` onto `enemy.statuses`; setting `hp = 0` by hand skips `onLastHit`.
- The normal Arcade flow is mode menu → "Arcade" (select, button "Escolher torre") → tower ("Torre Arcanium") → versus → fight; a win shows "Próxima luta", the last boss "Continuar" → challenger alert ("Enfrentar"). Unlocks live in localStorage `aurin-unlocks`.
