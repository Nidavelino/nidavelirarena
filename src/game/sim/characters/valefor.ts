import type { CharacterDef, DefenseDef, Fighter, World } from "../types";
import { addStatus, after, emit, enemiesOf, explode, face, hasStatus, melee, setAnim, slow, spawnProjectile, startDash } from "../world";

const CRIMSON = 0xe11d48;
const SHADE = 0x3b0764;
const LIGHT = 0xfff3b0;
/** Seconds the hybrid form lasts. */
export const SHIVA_TIME = 10;
/** Seconds without healing after the shadow verdict. */
export const NO_HEAL_TIME = 5;

export type Form = "sombra" | "luz" | "shiva";

export function formOf(f: Fighter): Form {
  if (hasStatus(f, "shiva")) return "shiva";
  return f.vars["form"] === 1 ? "luz" : "sombra";
}

const usesShadow = (f: Fighter) => formOf(f) !== "luz";
const usesLight = (f: Fighter) => formOf(f) !== "sombra";

const SHADOW_GUARD: DefenseDef = { kind: "block", name: "Véu de Sombra", description: "Sombra: segure para barrar a maior parte do dano. Luz: desvia num passo rápido. Na forma híbrida, faz os dois.", anim: "guard", color: SHADE };
const LIGHT_STEP: DefenseDef = { kind: "dodge", name: "Passo de Luz", description: SHADOW_GUARD.description, anim: "dash", color: LIGHT };
const BOTH: DefenseDef = { kind: "both", name: "Luz e Sombra", description: SHADOW_GUARD.description, anim: "guard", color: CRIMSON };

function shoot(world: World, f: Fighter): void {
  face(world, f, 40);
  if (usesShadow(f)) {
    spawnProjectile(world, f, { kind: "sandorb", speed: 13, radius: 1, damage: 16, kb: 5, life: 2, color: SHADE, onHit: (_w, _p, t) => slow(t, 3, 0.5) });
  }
  if (usesLight(f)) {
    spawnProjectile(world, f, { kind: "lightlance", speed: 60, radius: 0.5, damage: 11, kb: 3, life: 0.5, height: 1.5, pierce: true, color: LIGHT });
  }
}

/** Valefor, Luz e Sombra: two swords, two forms, and a board where both play at once. */
export const valefor: CharacterDef = {
  id: "valefor",
  name: "Valefor",
  title: "Luz e Sombra",
  color: CRIMSON,
  maxHp: 110,
  speed: 7.8,
  defense: (f) => (formOf(f) === "shiva" ? BOTH : formOf(f) === "luz" ? LIGHT_STEP : SHADOW_GUARD),
  basic: { name: "Lâminas Gêmeas", damage: 11, range: 3.2, arc: 1.15, cooldown: 0.46, hitDelay: 0.13, kb: 4, anim: "slash" },
  abilities: [
    {
      id: "julgamento",
      name: "Julgamento",
      description: "Toque: dispara. Sombra lança uma esfera lenta de areia negra que deixa lento; Luz, um laser rápido que atravessa. Segure para trocar de forma antes do disparo.",
      icon: "refresh",
      cooldown: 4,
      ai: { type: "ranged", range: 22, minRange: 2 },
      cast(world, f) {
        face(world, f, 40);
        setAnim(f, "cast", 1);
      },
      charge: {
        max: 0.9,
        tiers: ["Disparar", "Trocar de forma"],
        release(world, f, power) {
          if (power >= 0.5 && formOf(f) !== "shiva") {
            f.vars["form"] = f.vars["form"] === 1 ? 0 : 1;
            const luz = f.vars["form"] === 1;
            emit(world, { type: "text", fighterId: f.id, text: luz ? "Luz!" : "Sombra!", color: luz ? "#fff3b0" : "#c084fc" });
            emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 2, color: luz ? LIGHT : SHADE, kind: "ring" });
          }
          setAnim(f, "throw", 0.35);
          shoot(world, f);
        },
      },
    },
    {
      id: "veredito",
      name: "Veredito",
      description: "Sombra: uma onda ao redor que fere, deixa lento e impede a cura por 5 segundos. Luz: espinhos de luz em todas as direções.",
      icon: "spikes",
      cooldown: 8,
      ai: { type: "zone", range: 5 },
      cast(world, f) {
        setAnim(f, "ult", 0.5);
        f.busy = 0.4;
        after(world, f, 0.15, () => {
          if (usesShadow(f)) {
            explode(world, f, f.team, f.x, f.z, { radius: 5, damage: 14, kb: 5, color: SHADE });
            for (const e of enemiesOf(world, f)) {
              if (Math.hypot(e.x - f.x, e.z - f.z) > 5.4) continue;
              slow(e, 3, 0.55);
              addStatus(e, { kind: "sem-cura", label: "Sem cura", color: "#6b21a8", t: NO_HEAL_TIME, noHeal: true });
            }
          }
          if (usesLight(f)) {
            for (let i = 0; i < 10; i++) {
              spawnProjectile(world, f, { kind: "lightarrow", angle: (i / 10) * Math.PI * 2, speed: 30, radius: 0.4, damage: 7, kb: 3, life: 0.5, height: 1.4, color: LIGHT });
            }
          }
        });
      },
    },
    {
      id: "dash-cortante",
      name: "Dash Cortante",
      description: "Sombra: atravessa num corte horizontal que deixa lento. Luz: três estocadas rápidas.",
      icon: "dash",
      cooldown: 6,
      ai: { type: "dash", range: 9 },
      cast(world, f) {
        face(world, f, 14);
        const shadow = usesShadow(f);
        const light = usesLight(f);
        let wait = 0;
        if (shadow) {
          setAnim(f, "dash", 0.3);
          f.busy = 0.32;
          startDash(f, { speed: 30, time: 0.28, damage: 15, kb: 6, radius: 2 });
          after(world, f, 0.3, () => {
            emit(world, { type: "slash", fighterId: f.id, range: 3.4, arc: 1.4, color: SHADE });
            for (const e of enemiesOf(world, f)) if (Math.hypot(e.x - f.x, e.z - f.z) < 4.2) slow(e, 2.5, 0.55);
          });
          wait = 0.36;
        }
        if (light) {
          f.busy = wait + 0.6;
          after(world, f, wait, () => setAnim(f, "thrust", 0.55));
          for (let i = 0; i < 3; i++) {
            after(world, f, wait + 0.08 + i * 0.16, () => {
              face(world, f, 8);
              f.x += Math.sin(f.yaw) * 0.8;
              f.z += Math.cos(f.yaw) * 0.8;
              melee(world, f, { range: 3.7, arc: 0.5, damage: 7, kb: i === 2 ? 8 : 1, color: LIGHT });
            });
          }
        }
      },
    },
    {
      id: "espelho",
      name: "Espelho",
      description: "Copia e usa na hora a habilidade 3 do adversário.",
      icon: "copy",
      cooldown: 10,
      ai: { type: "ranged", range: 20 },
      cast(world, f) {
        const foes = enemiesOf(world, f).filter((e) => !e.summon);
        foes.sort((a, b) => Math.hypot(a.x - f.x, a.z - f.z) - Math.hypot(b.x - f.x, b.z - f.z));
        const copied = foes[0]?.def.abilities[2];
        if (!copied) {
          setAnim(f, "cast", 0.3);
          return;
        }
        emit(world, { type: "text", fighterId: f.id, text: `Copiou: ${copied.name}`, color: "#fda4af" });
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 1.8, color: CRIMSON, kind: "ring" });
        copied.cast(world, f);
        const ch = copied.charge;
        if (ch) after(world, f, 0.3, () => ch.release(world, f, 0.6));
      },
    },
    {
      id: "tabuleiro-de-shiva",
      name: "Tabuleiro de Shiva",
      description: "ULTIMATE. Forma híbrida por 10 segundos: as habilidades 1, 2 e 3 usam luz e sombra juntas, e ele bloqueia e desvia.",
      icon: "sparkles",
      cooldown: 2,
      ai: { type: "buff", range: 18 },
      cast(world, f) {
        setAnim(f, "ult", 0.8);
        f.busy = 0.5;
        emit(world, { type: "text", fighterId: f.id, text: "Tabuleiro de Shiva!", color: "#fda4af" });
        addStatus(f, { kind: "shiva", label: "Tabuleiro de Shiva", color: "#e11d48", t: SHIVA_TIME, damage: 1.2, speed: 1.1 });
        explode(world, f, f.team, f.x, f.z, { radius: 5, damage: 8, kb: 10, kbUp: 4, color: CRIMSON, kind: "ult" });
      },
    },
  ],
};
