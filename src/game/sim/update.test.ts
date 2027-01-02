import { describe, expect, it } from "vitest";
import { thinkBots } from "./ai";
import { BOSSES, CHARACTERS } from "./characters";
import { brunj } from "./characters/brunj";
import { claire } from "./characters/claire";
import { draella } from "./characters/draella";
import { guts } from "./characters/guts";
import { INSTINCT_WINDOW, WIND_RADIUS, inosuke } from "./characters/inosuke";
import { john } from "./characters/john";
import { GOLD_DELAY, misty } from "./characters/misty";
import { formOf, valefor } from "./characters/valefor";
import { EXCALIBUR_TIME, HEART_HEAL, WEAK_TIME, yukio } from "./characters/yukio";
import type { CharacterDef, Fighter, World } from "./types";
import { BLOCK_RESIST, COUNTDOWN, DODGE_COOLDOWN, EVADE_TIME, GUARD_MAX, addStatus, createWorld, damage, defenseOf, heal, isBlocking, isStunned, melee, mods, spawnProjectile, step, tryCast } from "./world";

const DT = 1 / 60;

function start(p1: CharacterDef, p2: CharacterDef = guts): { world: World; a: Fighter; b: Fighter } {
  const world = createWorld({ p1, p2, seed: 7 });
  const a = world.fighters[0]!;
  const b = world.fighters[1]!;
  for (let t = 0; t < COUNTDOWN + 0.1; t += DT) step(world, DT);
  return { world, a, b };
}

function run(world: World, seconds: number): void {
  for (let t = 0; t < seconds; t += DT) step(world, DT);
}

describe("defesa e esquiva", () => {
  it("cada lutador e cada chefe tem a defesa que o dono do jogo pediu", () => {
    const kinds: Record<string, string> = {
      claire: "dodge", severino: "dodge", guts: "block", wanheada: "dodge", zahir: "dodge", darkkano: "block", john: "block", ember: "dodge",
      bruce: "block", draella: "dodge", kryde: "dodge", yukio: "block", inosuke: "dodge", valefor: "block", lucifer: "block", misty: "block", brunj: "block", glando: "dodge", kahel: "dodge",
    };
    for (const def of [...Object.values(CHARACTERS), ...Object.values(BOSSES)]) {
      const { a } = start(def);
      expect(defenseOf(a)?.kind, def.name).toBe(kinds[def.id]);
    }
  });

  it("a esquiva faz o golpe errar por um instante e depois precisa recarregar", () => {
    const { world, a, b } = start(draella);
    const x = a.x;
    a.intent.mx = 1;
    a.intent.defend = true;
    step(world, DT);
    expect(damage(world, b, a, 30)).toBe(0);
    expect(a.hp).toBe(draella.maxHp);
    a.intent.defend = false;
    run(world, EVADE_TIME + 0.1);
    expect(a.x - x).toBeGreaterThan(4);
    expect(damage(world, b, a, 10)).toBe(10);
    // Still recharging: a second press does nothing.
    a.intent.defend = true;
    step(world, DT);
    expect(damage(world, b, a, 10)).toBe(10);
    a.intent.defend = false;
    run(world, DODGE_COOLDOWN);
    a.intent.defend = true;
    step(world, DT);
    expect(damage(world, b, a, 10)).toBe(0);
  });

  it("a esquiva também impede os efeitos negativos do golpe", () => {
    const { world, a, b } = start(draella);
    a.intent.mx = 1;
    a.intent.defend = true;
    step(world, DT);
    const hp = a.hp;
    const dealt = melee(world, b, {
      range: 50,
      arc: Math.PI,
      damage: 12,
      onHit: (target) => {
        addStatus(target, { kind: "teste-veneno", label: "Veneno", color: "#a3e635", t: 4, dps: 5 });
        target.vx = 99;
      },
    });
    expect(dealt).toBe(0);
    expect(a.hp).toBe(hp);
    expect(a.vx).not.toBe(99);
    expect(a.statuses.some((s) => s.kind === "teste-veneno")).toBe(false);

    // Area effects and other direct status applications are blocked too.
    addStatus(a, { kind: "teste-lentidao", label: "Lento", color: "#7dd3fc", t: 2, speed: 0.5 });
    expect(a.statuses.some((s) => s.kind === "teste-lentidao")).toBe(false);
  });

  it("um projétil desviado também não executa seu efeito de acerto", () => {
    const { world, a, b } = start(draella);
    a.intent.defend = true;
    step(world, DT);
    let effects = 0;
    const projectile = spawnProjectile(world, b, {
      kind: "teste-esquiva",
      speed: 0,
      radius: 5,
      damage: 10,
      life: 1,
      pierce: true,
      onHit: () => { effects += 1; },
    });
    projectile.x = a.x;
    projectile.y = a.y + 1;
    projectile.z = a.z;
    run(world, DT);
    expect(effects).toBe(0);
    expect(a.hp).toBe(draella.maxHp);
  });

  it("o bloqueio barra a maior parte do dano, não deixa empurrar e para ao soltar o botão", () => {
    const { world, a, b } = start(john);
    a.intent.defend = true;
    run(world, 0.2);
    expect(isBlocking(a)).toBe(true);
    expect(damage(world, b, a, 20, { kb: 20 })).toBeCloseTo(20 * BLOCK_RESIST);
    expect(a.vx).toBe(0);
    expect(a.vz).toBe(0);
    a.intent.defend = false;
    run(world, 0.2);
    expect(isBlocking(a)).toBe(false);
    expect(damage(world, b, a, 20)).toBe(20);
  });

  it("o Guts barra bem mais dano que os outros", () => {
    const { world, a, b } = start(guts, claire);
    a.intent.defend = true;
    run(world, 0.2);
    expect(damage(world, b, a, 20)).toBeCloseTo(3);
  });

  it("a guarda quebra depois de segurar golpes demais e deixa atordoado", () => {
    const { world, a, b } = start(john);
    a.intent.defend = true;
    run(world, 0.2);
    for (let i = 0; i < GUARD_MAX / 20 - 1; i++) damage(world, b, a, 20);
    expect(isStunned(a)).toBe(false);
    const hp = a.hp;
    expect(damage(world, b, a, 20)).toBe(20);
    expect(a.hp).toBe(hp - 20);
    expect(isStunned(a)).toBe(true);
  });

  it("o portal do Brunj destrói os projéteis à frente", () => {
    const { world, a, b } = start(brunj, claire);
    b.x = a.x; b.z = a.z + 8;
    a.yaw = 0; b.yaw = Math.PI;
    a.intent.defend = true;
    run(world, 0.2);
    spawnProjectile(world, b, { kind: "needle", speed: 20, radius: 0.3, damage: 9, life: 2 });
    run(world, 1);
    expect(world.projectiles.length).toBe(0);
    expect(a.hp).toBe(brunj.maxHp);
  });

  it("o bot também se defende", () => {
    const { world, a, b } = start(claire, john);
    let blocked = false;
    for (let t = 0; t < 30 && !blocked; t += DT) {
      a.x = b.x; a.z = b.z - 2;
      a.busy = 0.3;
      b.cds = [9, 9, 9, 9, 9];
      thinkBots(world, DT, "dificil");
      step(world, DT);
      blocked = isBlocking(b);
    }
    expect(blocked).toBe(true);
  });
});

describe("Misty", () => {
  it("não tem dash nem sangramento, e o leque virou Voleio de Flechas", () => {
    expect(misty.abilities.map((a) => a.name)).toEqual(["Flechas de Luz", "Voleio de Flechas", "Flecha Dourada", "Flecha Solar", "Nave de Luz"]);
    const { world, a, b } = start(misty, guts);
    b.x = a.x; b.z = a.z + 4; b.hp = b.maxHp = 9999;
    for (const i of [0, 1, 2, 3]) {
      a.busy = 0;
      expect(tryCast(world, a, i)).toBe(true);
      expect(a.dash).toBeNull();
      run(world, 1.5);
      expect(a.dash).toBeNull();
    }
    expect(b.hp).toBeLessThan(9999);
    expect(b.statuses.some((s) => s.kind === "bleed")).toBe(false);
  });

  it("a Flecha Dourada marca o chão e só atinge depois do aviso", () => {
    const { world, a, b } = start(misty, guts);
    b.x = a.x; b.z = a.z + 10;
    expect(tryCast(world, a, 2)).toBe(true);
    expect(world.zones.some((z) => z.kind === "goldmark" && Math.hypot(z.x - b.x, z.z - b.z) < 0.01)).toBe(true);
    run(world, GOLD_DELAY - 0.2);
    expect(b.hp).toBe(guts.maxHp);
    run(world, 0.4);
    expect(b.hp).toBe(guts.maxHp - 20);
  });
});

describe("Yukio", () => {
  it("a bola de fogo azul fere e deixa lento", () => {
    const { world, a, b } = start(yukio);
    b.x = a.x; b.z = a.z + 5;
    tryCast(world, a, 0);
    run(world, 0.6);
    expect(b.hp).toBe(guts.maxHp - 15);
    expect(mods(b).speed).toBeLessThan(1);
  });

  it("a Chama do Coração cura a si mesmo", () => {
    const { world, a } = start(yukio);
    a.hp = 50;
    tryCast(world, a, 2);
    expect(a.hp).toBe(50 + HEART_HEAL);
  });

  it("a prancha voadora faz voar e ficar mais rápido", () => {
    const { world, a } = start(yukio);
    tryCast(world, a, 3);
    run(world, 1);
    expect(a.y).toBeGreaterThan(1);
    expect(mods(a).speed).toBe(2);
  });

  it("Excalibur dobra o poder e depois enfraquece", () => {
    const { world, a } = start(yukio);
    a.ult = 100;
    tryCast(world, a, 4);
    expect(mods(a).damage).toBe(2);
    run(world, EXCALIBUR_TIME + 0.1);
    expect(mods(a).damage).toBeLessThan(1);
    run(world, WEAK_TIME + 0.1);
    expect(mods(a).damage).toBe(1);
  });
});

describe("Valefor", () => {
  it("um toque dispara na forma atual; segurar troca de forma", () => {
    const { world, a } = start(valefor);
    expect(formOf(a)).toBe("sombra");
    tryCast(world, a, 0);
    run(world, 0.1);
    expect(formOf(a)).toBe("sombra");
    expect(world.projectiles.some((p) => p.kind === "sandorb")).toBe(true);
    run(world, 5);
    a.intent.hold = 1;
    tryCast(world, a, 0);
    run(world, 1);
    expect(formOf(a)).toBe("luz");
  });

  it("bloqueia na sombra, desvia na luz e faz os dois no Tabuleiro de Shiva", () => {
    const { world, a } = start(valefor);
    expect(defenseOf(a)?.kind).toBe("block");
    a.vars["form"] = 1;
    expect(defenseOf(a)?.kind).toBe("dodge");
    a.ult = 100;
    tryCast(world, a, 4);
    expect(formOf(a)).toBe("shiva");
    expect(defenseOf(a)?.kind).toBe("both");
  });

  it("o veredito da sombra impede a cura", () => {
    const { world, a, b } = start(valefor);
    b.x = a.x; b.z = a.z + 3;
    tryCast(world, a, 1);
    run(world, 0.4);
    expect(b.hp).toBe(guts.maxHp - 14);
    expect(heal(world, b, 10)).toBe(0);
    const remaining = Math.max(0, ...b.statuses.filter(s => s.noHeal).map(s => s.t));
    run(world, remaining + 0.1);
    expect(heal(world, b, 10)).toBe(10);
  });

  it("o veredito da luz solta espinhos em todas as direções", () => {
    const { world, a } = start(valefor);
    a.vars["form"] = 1;
    tryCast(world, a, 1);
    run(world, 0.2);
    expect(world.projectiles.filter((p) => p.kind === "lightarrow").length).toBe(10);
  });

  it("o Espelho copia a habilidade 3 de qualquer adversário sem erro", () => {
    for (const foe of [...Object.values(CHARACTERS), ...Object.values(BOSSES)]) {
      const { world, a, b } = start(valefor, foe);
      b.x = a.x; b.z = a.z + 3;
      world.events = [];
      expect(tryCast(world, a, 3)).toBe(true);
      expect(world.events.some((e) => e.type === "text" && e.text === `Copiou: ${foe.abilities[2].name}`), foe.name).toBe(true);
      run(world, 2);
      expect(Number.isFinite(a.x + a.z + a.hp + b.hp)).toBe(true);
    }
  });
});

describe("Inosuke", () => {
  it("os cortes deixam sangrando", () => {
    const { world, a, b } = start(inosuke);
    b.x = a.x; b.z = a.z + 2.5;
    tryCast(world, a, 1);
    run(world, 0.5);
    expect(b.statuses.some((s) => s.kind === "bleed")).toBe(true);
  });

  it("a esquiva instintiva faz o golpe errar e devolve um corte pelas costas", () => {
    const { world, a, b } = start(inosuke);
    b.x = a.x; b.z = a.z + 3; b.yaw = Math.PI;
    tryCast(world, a, 2);
    expect(damage(world, b, a, 30)).toBe(0);
    expect(a.hp).toBe(inosuke.maxHp);
    expect(b.hp).toBe(guts.maxHp - 14);
    // Behind the attacker.
    expect(a.z).toBeGreaterThan(b.z);
    // The window is over: the next hit lands.
    run(world, INSTINCT_WINDOW);
    expect(damage(world, b, a, 10)).toBe(10);
  });

  it("os ventos destroem os projéteis em volta", () => {
    const { world, a, b } = start(inosuke, claire);
    b.x = a.x; b.z = a.z + 12; b.yaw = Math.PI;
    spawnProjectile(world, b, { kind: "needle", speed: 1, radius: 0.3, damage: 9, life: 5 });
    world.projectiles[0]!.z = a.z + WIND_RADIUS - 1;
    tryCast(world, a, 3);
    run(world, 0.1);
    expect(world.projectiles.length).toBe(0);
  });

  it("o tornado voa até o alvo e corta várias vezes", () => {
    const { world, a, b } = start(inosuke);
    b.x = a.x; b.z = a.z + 8; b.hp = b.maxHp = 9999;
    a.ult = 100;
    tryCast(world, a, 4);
    run(world, 1.3);
    expect(9999 - b.hp).toBeGreaterThanOrEqual(24);
    expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeLessThan(4);
  });
});
