import { describe, expect, it } from "vitest";
import { Sfx } from "./audio";
import { GameSession, type OnlineInputFrame } from "./session";

function snapshot(session: GameSession) {
  const world = session.world;
  return {
    time: world.time,
    phase: world.phase,
    round: world.round,
    wins: world.wins,
    fighters: world.fighters.map((fighter) => ({
      id: fighter.id,
      team: fighter.team,
      x: fighter.x,
      y: fighter.y,
      z: fighter.z,
      hp: fighter.hp,
      ult: fighter.ult,
      dead: fighter.dead,
      cds: fighter.cds,
      vars: fighter.vars,
      statuses: fighter.statuses.map((status) => ({ kind: status.kind, t: status.t })),
    })),
    projectiles: world.projectiles.map((projectile) => ({
      id: projectile.id, ownerId: projectile.ownerId, x: projectile.x, y: projectile.y,
      z: projectile.z, life: projectile.life, hitIds: projectile.hitIds,
    })),
    zones: world.zones.map((zone) => ({ id: zone.id, ownerId: zone.ownerId, x: zone.x, z: zone.z, life: zone.life })),
  };
}

describe("online deterministic input exchange", () => {
  it("waits for the matching peer frame and simulates both fighters identically", () => {
    const hostToGuest: unknown[] = [];
    const guestToHost: unknown[] = [];
    const base = { player: "claire", enemy: "guts", difficulty: "normal" as const, seed: 73421, winsNeeded: 1, roundTime: 20 };
    const host = new GameSession({
      ...base,
      online: {
        role: "host", seed: base.seed, matchId: "match-test", roomCode: "ABC123",
        hostUserId: "host", guestUserId: "guest",
        send: (packet) => { hostToGuest.push(packet); return true; },
        close: () => undefined,
      },
    }, new Sfx(), false);
    const guest = new GameSession({
      ...base,
      online: {
        role: "guest", seed: base.seed, matchId: "match-test", roomCode: "ABC123",
        hostUserId: "host", guestUserId: "guest",
        send: (packet) => { guestToHost.push(packet); return true; },
        close: () => undefined,
      },
    }, new Sfx(), false);

    host.input.stickY = 1;
    guest.input.stickY = 1;
    host.input.attackHeld = true;
    guest.input.attackHeld = true;
    host.input.pressAbility(0);
    guest.input.pressAbility(0);

    expect(host.tick(1 / 60)).toBe(false);
    expect(guest.tick(1 / 60)).toBe(false);

    for (let frame = 0; frame < 240; frame += 1) {
      host.captureOnlineInput();
      guest.captureOnlineInput();
      for (const packet of hostToGuest.splice(0)) guest.receiveOnlinePacket(packet as OnlineInputFrame);
      for (const packet of guestToHost.splice(0)) host.receiveOnlinePacket(packet as OnlineInputFrame);
      expect(host.tick(1 / 60)).toBe(true);
      expect(guest.tick(1 / 60)).toBe(true);
      expect(snapshot(host)).toEqual(snapshot(guest));
    }
    expect(host.world.time).toBeCloseTo(4, 6);
  });

  it("rejects malformed and out-of-window peer frames", () => {
    const session = new GameSession({
      player: "claire", enemy: "guts", difficulty: "normal", seed: 9,
      online: {
        role: "host", seed: 9, matchId: "match-test", roomCode: "ABC123",
        hostUserId: "host", guestUserId: "guest", send: () => true, close: () => undefined,
      },
    }, new Sfx(), false);
    session.receiveOnlinePacket({ type: "input", frame: 9999, intent: { mx: 0, mz: 0, jump: false, attack: false, ability: -1, hold: 0, defend: false } });
    session.receiveOnlinePacket({ type: "input", frame: 0, intent: { mx: 0, mz: 0, jump: false, attack: false, ability: 99, hold: 0, defend: false } });
    expect(session.tick(1 / 60)).toBe(false);
  });
});
