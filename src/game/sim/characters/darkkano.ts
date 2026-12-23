import type { CharacterDef, Fighter } from "../types";
import { addStatus, after, burn, emit, explode, face, melee, setAnim, spawnProjectile, startDash } from "../world";

const VOID = 0x9333ea;
export const MAX_RUNES = 5;
export const RUNE_BONUS = 0.1;
export const VOID_BASE = 24;
export const VOID_PER_RUNE = 9;

export function runes(f: Fighter): number {
  return f.statuses.find((s) => s.kind === "runa")?.stacks ?? 0;
}

export const darkkano: CharacterDef = {
  id: "darkkano",
  name: "Darkkano",
  title: "O Samurai Negro",
  color: VOID,
  maxHp: 105,
  speed: 7.8,
  basic: { name: "Katana", damage: 11, range: 3.1, arc: 1.15, cooldown: 0.5, hitDelay: 0.14, kb: 3, anim: "slash" },
  abilities: [
    {
      id: "chicote",
      name: "Chicote de Cabelo",
      description: "O cabelo estala longe e puxa o inimigo para perto.",
      icon: "wind",
      cooldown: 5,
      ai: { type: "ranged", range: 6.5, minRange: 2.5 },
      cast(world, f) {
        face(world, f, 12);
        setAnim(f, "slash2", 0.45);
        f.busy = 0.35;
        after(world, f, 0.14, () => {
          melee(world, f, { range: 7, arc: 0.45, damage: 12, kb: -11, color: 0x3b0764 });
        });
      },
    },
    {
      id: "runa",
      name: "Runa de Chama Negra",
      description: "Não causa dano. Cada runa dá 10% a mais de dano e fortalece a ultimate. Acumula até 5.",
      icon: "gem",
      cooldown: 4,
      ai: { type: "buff", range: 30 },
      cast(world, f) {
        setAnim(f, "cast", 0.4);
        f.busy = 0.25;
        const n = Math.min(MAX_RUNES, runes(f) + 1);
        addStatus(f, { kind: "runa", label: `Runas ×${n}`, color: "#c084fc", t: 16, damage: 1 + RUNE_BONUS * n, stacks: n });
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 2.5, color: VOID, kind: "ring" });
      },
    },
    {
      id: "corte-katana",
      name: "Corte de Katana",
      description: "O cabelo o impulsiona num dash para a frente, seguido por um corte de katana.",
      icon: "slice",
      cooldown: 5,
      ai: { type: "melee", range: 4.5 },
      cast(world, f) {
        face(world, f, 10);
        setAnim(f, "hairdash", 0.6);
        f.busy = 0.55;
        startDash(f, { speed: 20, time: 0.2, damage: 0, kb: 0, radius: 0 });
        after(world, f, 0.22, () => {
          melee(world, f, { range: 3.9, arc: 1.1, damage: 20, kb: 6, heavy: true });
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
            damage: 14,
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
      description: "ULTIMATE. Uma explosão do vazio ao redor. Gasta todas as runas, e cada uma soma dano.",
      icon: "moon",
      cooldown: 2,
      ai: { type: "zone", range: 7 },
      cast(world, f) {
        setAnim(f, "ult", 0.85);
        f.busy = 0.75;
        f.rootT = 0.6;
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 6, color: VOID, kind: "ult" });
        after(world, f, 0.5, () => {
          const n = runes(f);
          // The runes are spent before the blast, so their damage bonus does not count twice.
          f.statuses = f.statuses.filter((s) => s.kind !== "runa");
          explode(world, f, f.team, f.x, f.z, { radius: 8.5, damage: VOID_BASE + VOID_PER_RUNE * n, kb: 15, kbUp: 7, color: VOID });
        });
      },
    },
  ],
};
