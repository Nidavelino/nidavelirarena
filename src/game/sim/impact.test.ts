import { describe, expect, it } from "vitest";
import { claire } from "./characters/claire";
import { guts } from "./characters/guts";
import { severino } from "./characters/severino";
import { zahir } from "./characters/zahir";
import { addStatus, createWorld, damage, isStunned, step, tryBasic, tryCast } from "./world";

function fight(p1 = claire) {
  const world = createWorld({ p1, p2: guts, seed: 7 });
  world.phase = "fight";
  const a = world.fighters[0]!;
  const b = world.fighters[1]!;
  a.x = b.x = 0; a.z = 0; b.z = 2; a.yaw = 0;
  return { world, a, b };
}

describe("impactos", () => {
  it("todo básico interrompe por um instante e emite impacto", () => {
    const { world, a, b } = fight();
    a.def = { ...claire, basic: { ...claire.basic, kb: 0 } };
    expect(tryBasic(world, a)).toBe(true);
    for (let i = 0; i < 15; i++) step(world, 1 / 60);
    expect(isStunned(b)).toBe(true);
    expect(world.events.some((e) => e.type === "hit" && e.amount > 0)).toBe(true);
    for (let i = 0; i < 20; i++) step(world, 1 / 60);
    expect(isStunned(b)).toBe(false);
  });

  it.each([5, -5])("empurrão/puxão %s interrompe sem exigir golpe pesado", (kb) => {
    const { world, a, b } = fight();
    damage(world, a, b, 8, { kb, heavy: false });
    expect(isStunned(b)).toBe(true);
    expect(Math.sign(b.vz)).toBe(Math.sign(kb));
    expect(tryCast(world, b, 0)).toBe(false);
  });

  it.each([
    { def: claire, slot: 1, charge: null, name: "Corte Vampírico" },
    { def: severino, slot: 2, charge: null, name: "sniper" },
    { def: zahir, slot: 0, charge: 6, name: "baleia" },
  ])("$name causa hitstun quando acerta", ({ def, slot, charge }) => {
    const { world, a, b } = fight(def);
    if (charge === null) def.abilities[slot]!.cast(world, a);
    else def.abilities[slot]!.charge!.release(world, a, charge);
    for (let i = 0; i < 45 && !isStunned(b); i++) step(world, 1 / 60);
    expect(b.hp).toBeLessThan(b.maxHp);
    expect(isStunned(b)).toBe(true);
  });

  it("golpe pesado arremessa e derruba", () => {
    const { world, a, b } = fight();
    damage(world, a, b, 20, { kb: 14, heavy: true });
    expect(b.grounded).toBe(false);
    expect(b.vars["bounce"]).toBe(1);
    expect(b.statuses.find((s) => s.kind === "hitstun")?.label).toBe("Derrubado");
  });

  it.each(["bloqueio", "veneno", "sem dano"])("%s não causa hitstun", (kind) => {
    const { world, a, b } = fight();
    if (kind === "bloqueio") addStatus(b, { kind: "guard", label: "Guarda", color: "#fff", t: 2, block: true });
    damage(world, a, b, kind === "sem dano" ? 0 : 2, { kb: 3, raw: kind === "veneno" });
    expect(isStunned(b)).toBe(false);
    expect(world.events.some((e) => e.type === "hit" && e.blocked === (kind === "bloqueio"))).toBe(true);
    if (kind === "bloqueio") {
      expect(world.events.some((e) => e.type === "burst" && e.kind === "guard")).toBe(true);
    }
  });
});
