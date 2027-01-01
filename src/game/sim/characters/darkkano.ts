import type { CharacterDef, Fighter, World } from "../types";
import { after, burn, emit, enemiesOf, explode, face, melee, setAnim, spawnProjectile, spawnZone, startDash, tierOf } from "../world";

const VOID = 0x9333ea;
/** Black-fire mines one Darkkano may keep on the floor. */
export const MAX_MINES = 3;
export const MINE_DAMAGE = 20;
export const VOID_DAMAGE = 44;
export const KATANA_DAMAGE = 26;
const WHIP = ["Empurrão", "Puxão", "Pilar de Cabelo"];

function mine(world: World, f: Fighter): void {
  const mine = world.zones.filter((z) => z.kind === "blackmine" && z.ownerId === f.id);
  // The oldest mine burns out when a new one would pass the limit.
  for (let i = 0; i <= mine.length - MAX_MINES; i++) {
    const old = mine[i];
    if (old) old.life = 0;
  }
  spawnZone(world, f, {
    kind: "blackmine",
    x: f.x,
    z: f.z,
    radius: 2.2,
    life: 14,
    interval: 0.1,
    color: VOID,
    onTick(w, zone, inside) {
      // Arms after a moment, then goes off under the first enemy.
      if (zone.dur - zone.life < 0.6 || inside.length === 0) return;
      zone.life = 0;
      const near = enemiesOf(w, zone).filter((e) => Math.hypot(e.x - zone.x, e.z - zone.z) <= 3.5);
      explode(w, f, zone.team, zone.x, zone.z, { radius: 3.2, damage: MINE_DAMAGE, kb: 6, kbUp: 6, color: VOID });
      for (const e of near) burn(e, f, 4, 3, "Chama Negra", "#c084fc");
    },
  });
}

export const darkkano: CharacterDef = {
  id: "darkkano",
  name: "Darkkano",
  title: "O Samurai Negro",
  color: VOID,
  maxHp: 105,
  speed: 7.8,
  defense: {
    kind: "dodge",
    name: "Impulso de Cabelo",
    description: "O cabelo se ancora no chão e o lança lateralmente para escapar do golpe.",
    anim: "dash",
    color: 0x7c3aed,
    onDodge(_world, f) {
      if (f.dash) { f.dash.dx = Math.cos(f.yaw); f.dash.dz = -Math.sin(f.yaw); f.dash.speed = 30; }
    },
  },
  basic: { name: "Katana", damage: 13, range: 3.1, arc: 1.15, cooldown: 0.5, hitDelay: 0.14, kb: 3, anim: "slash" },
  abilities: [
    {
      id: "chicote",
      name: "Chicote de Cabelo",
      description: "O cabelo estala longe. Um toque empurra; segurando um pouco, puxa; no máximo, crava no chão e ergue à frente um pilar que arremessa o inimigo e bloqueia projéteis.",
      icon: "wind",
      cooldown: 5,
      ai: { type: "ranged", range: 6.5, minRange: 2 },
      cast(world, f) {
        face(world, f, 12);
        setAnim(f, "cast", 1.4);
      },
      charge: {
        max: 1.1,
        tiers: WHIP,
        release(world, f, p) {
          const tier = tierOf(p, 3);
          face(world, f, 12);
          f.busy = 0.35;
          if (tier < 2) {
            setAnim(f, "whip", 0.45);
            after(world, f, 0.14, () => {
              melee(world, f, { range: 7, arc: 0.45, damage: 14, kb: tier === 0 ? 13 : -11, hitstun: 0.30, color: 0xf8fafc });
            });
            return;
          }
          setAnim(f, "heavy", 0.6);
          const x = f.x + Math.sin(f.yaw) * 3.4;
          const z = f.z + Math.cos(f.yaw) * 3.4;
          after(world, f, 0.3, () => {
            explode(world, f, f.team, x, z, { radius: 2.6, damage: 18, kb: 4, kbUp: 12, hitstun: 0.30, color: 0xf8fafc });
            spawnZone(world, f, {
              kind: "hairpillar",
              x,
              z,
              radius: 1.7,
              life: 3.5,
              interval: 0.05,
              color: 0x15091c,
              onTick(w, zone) {
                for (const pr of w.projectiles) {
                  if (pr.team !== zone.team && Math.hypot(pr.x - zone.x, pr.z - zone.z) <= zone.radius + pr.radius) pr.life = 0;
                }
              },
            });
          });
        },
      },
    },
    {
      id: "runa",
      name: "Runa de Chama Negra",
      description: "Grava no chão uma runa que vira mina de fogo negro: explode sob o primeiro inimigo que pisar e o deixa queimando. Até 3 minas.",
      icon: "gem",
      cooldown: 4,
      ai: { type: "buff", range: 9 },
      cast(world, f) {
        setAnim(f, "cast", 0.4);
        f.busy = 0.25;
        mine(world, f);
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 2.2, color: VOID, kind: "ring" });
      },
    },
    {
      id: "corte-katana",
      name: "Corte de Katana",
      description: "O cabelo o impulsiona num dash para a frente, seguido por um corte de katana de dano alto.",
      icon: "slice",
      cooldown: 5,
      ai: { type: "melee", range: 4.5 },
      cast(world, f) {
        face(world, f, 10);
        setAnim(f, "hairdash", 0.6);
        f.busy = 0.55;
        startDash(f, { speed: 20, time: 0.2, damage: 0, kb: 0, radius: 0 });
        after(world, f, 0.22, () => {
          melee(world, f, { range: 3.9, arc: 1.1, damage: KATANA_DAMAGE, kb: 6, heavy: true });
        });
      },
    },
    {
      id: "fogo-negro",
      name: "Corte de Fogo Negro",
      description: "Lança um corte de chama negra que atravessa os inimigos e os deixa queimando.",
      icon: "flame",
      cooldown: 8,
      ai: { type: "ranged", range: 16, minRange: 2 },
      cast(world, f) {
        face(world, f, 30);
        setAnim(f, "slash2", 0.5);
        f.busy = 0.36;
        after(world, f, 0.16, () => {
          spawnProjectile(world, f, {
            kind: "blackwave",
            speed: 22,
            radius: 1.3,
            damage: 17,
            kb: 4,
            life: 0.9,
            pierce: true,
            onHit: (_w, _p, target) => burn(target, f, 4, 3, "Chama Negra", "#c084fc"),
          });
        });
      },
    },
    {
      id: "fim-runico",
      name: "Fim Rúnico do Vazio",
      description: "ULTIMATE. Uma grande explosão de fogo negro ao redor. Quem morrer nela é desintegrado.",
      icon: "moon",
      cooldown: 2,
      ai: { type: "zone", range: 7 },
      cast(world, f) {
        setAnim(f, "ult", 0.85);
        f.busy = 0.75;
        f.rootT = 0.6;
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 6, color: VOID, kind: "ult" });
        after(world, f, 0.5, () => {
          const alive = enemiesOf(world, f);
          explode(world, f, f.team, f.x, f.z, { radius: 9.5, damage: VOID_DAMAGE, kb: 15, kbUp: 7, color: VOID });
          for (const e of alive) {
            if (!e.dead) continue;
            e.vars["disintegrate"] = 1;
            emit(world, { type: "burst", x: e.x, y: 1, z: e.z, radius: 3, color: 0x12001f, kind: "blast" });
          }
        });
      },
    },
  ],
};
