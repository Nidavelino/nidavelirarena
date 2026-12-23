<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Game

- The game is built on three.js with the `3d-game` skill. Before any change to the game, its rendering or its performance, small fixes included, read that skill when it is in your skill list. Why: flicker, freezes and lag in a three.js scene have causes that the obvious fix misses.
- Rules live in `src/game/sim` as plain TypeScript with no React or three.js; `src/game/scene` only draws that state and `src/game/ui` is the HUD. Why: the rules stay unit-testable (`bunx vitest run src/game`).
- A character is data: one file in `src/game/sim/characters` (stats and five abilities built from the helpers in `sim/world.ts`), one look in `src/game/scene/looks`, both listed in their `index.ts`, and `playable: true` in `src/game/roster.ts`. New projectile or zone kinds register a view in `scene/fx.ts`; new poses go in the `switch` in `scene/rig.ts`. Why: characters are added one or two at a time without touching the engine.
- The scene is built imperatively in three.js inside one R3F `useFrame` stepper (`scene/GameCanvas.tsx`); per-frame state never goes through React state. Why: a state setter in the loop re-renders 60 times a second.

- Held abilities use `AbilityDef.charge` and the input hold bitmask; the simulation releases them, not UI timers. Why: keyboard, touch and bots use the same charge rules.
- Summons use `spawnFighter` with a finite lifetime and allowed ability slots; only primary fighters decide rounds and timeout health. Why: clones cannot keep a defeated player in the match or survive a round reset.
- A charged ability with levels names them in `charge.tiers` and picks one with `tierOf`; the HUD reads the same list. Why: the level shown while holding is always the one released.
- An ally that is not humanoid hides the rig's body in its look (`scene/looks/minions.ts`) and draws its own shape on the same rig. Why: every fighter keeps one update path, hit flash and knockout.

- Rendering is one cel-shaded pipeline: `plastic()` in `scene/rig.ts` makes every toon material, and `ToonPass` renders the scene to one target and inks depth-edge outlines in a single pass; the HUD is DOM. Why: per-mesh outline hulls would double the draw calls on phones.
- The look of the whole image (how muted, how dark, the vignette) is graded in the `ToonPass` shader, which keeps colors brighter than white vivid; arena and character materials stay lit normally. Why: one place restyles every screen, and spell effects stay readable against a muted world.
- Menu and HUD colors and fonts come only from the tokens in `src/styles.css`. Why: a change of visual direction is a token change, not a hunt through components.
- Device preferences (sound, outlines, shake, image quality) live in `src/game/settings.ts` and are read through `useSettings`/`getSettings`. Why: the menu, the preview, the versus screen and the fight share them without prop drilling.

- Tower bosses are ordinary `CharacterDef`s listed in `BOSSES` (`sim/characters/index.ts`) with their versus text in `BOSS_ENTRIES`; they never enter `ROSTER`. Why: bosses reuse the whole fight engine and stay out of the character select.
- A tower is data in `src/game/arcade.ts` (the ladder, each floor's bot tuning, the `MatchConfig.arcade` label); `Game.tsx` only moves between screens and the HUD reads `ArcadeHud`. Why: a new tower is added without touching the fight.
- A fighter won in a tower is `locked` in the roster and opened through `src/game/unlocks.ts`. Why: the select, the alert and the fight agree on who is available.
