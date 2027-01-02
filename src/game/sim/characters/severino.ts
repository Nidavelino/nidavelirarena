import type { AbilityDef, CharacterDef, Fighter, World } from "../types";
import {
  after,
  addStatus,
  heal,
  melee,
  stun,
  clampToArena,
  emit,
  explode,
  face,
  nearestEnemy,
  setAnim,
  spawnFighter,
  spawnProjectile,
  spawnZone,
  startDash,
  tierOf,
} from "../world";

const SHADOW = 0xa855f7;
const HELL = 0xef4444;
/** Seconds a planted seed takes to hatch. */
export const SEED_TIME = 1;

const none: AbilityDef = {
  id: "nada",
  name: "",
  description: "",
  icon: "",
  cooldown: 99,
  ai: { type: "melee", range: 0 },
  cast() {},
};

export const magenta:CharacterDef={
 id:"magenta",name:"Magenta",title:"Semente",color:0xd946ef,maxHp:12,speed:0,
 basic:{name:"Flor",damage:0,range:0,arc:0,cooldown:99,hitDelay:0,kb:0,anim:"slash"},
 abilities:[none,none,none,none,none],onSpawn(_w,f){f.rootT=4;}
};
/** Second seed: a black dog that fights beside Severino. Few hit points. */
export const hound: CharacterDef = {
  id: "hound",
  name: "Cão Negro",
  title: "Semente",
  color: 0x52525b,
  maxHp: 22,
  speed: 17,
  basic: { name: "Mordida", damage: 7, range: 2.3, arc: 1.2, cooldown: 0.4, hitDelay: 0.16, kb: 2, anim: "slash" },
  abilities: [{
    id:"hound-stun",name:"Mordida Sombria",description:"Atordoa brevemente.",icon:"paw",cooldown:4,ai:{type:"melee",range:2.5},
    cast(w,f){face(w,f,10);setAnim(f,"heavy",.45);f.busy=.4;after(w,f,.2,()=>melee(w,f,{range:2.5,arc:1.2,damage:9,kb:2,color:SHADOW,onHit:t=>stun(t,.35)}));}
  },none,none,none,none],
};

/** Third seed: a headless, armless demon in a dress of mouths. Enemies nearby target it. */
export const bocas: CharacterDef = {
  id: "bocas",
  name: "Slime",
  title: "Semente",
  color: 0x7f1d1d,
  maxHp: 45,
  speed: 0,
  basic:{name:"Imóvel",damage:0,range:0,arc:0,cooldown:99,hitDelay:0,kb:0,anim:"slash"},
  abilities:[{id:"slime-ray",name:"Raio Carmesim",description:"Dispara um raio vermelho.",icon:"crosshair",cooldown:1.2,ai:{type:"ranged",range:22},cast(w,f){face(w,f,40);setAnim(f,"shoot",.4);f.busy=.35;after(w,f,.16,()=>{face(w,f,40);spawnProjectile(w,f,{kind:"shock",speed:42,radius:.35,damage:7,kb:1,life:.65,height:1.4,color:0xff244d});});}},none,none,none,none],
  onSpawn(_world,f){f.rootT=9;},
};

/** Fourth seed: a fire ant warrior. Basic attack, dash and leap. */
export const formigaFogo: CharacterDef = {
  id: "formiga-fogo",
  name: "Formiga de Fogo",
  title: "Semente",
  color: HELL,
  maxHp: 70,
  speed: 8.6,
  basic: { name: "Garras", damage: 9, range: 2.6, arc: 1.2, cooldown: 0.6, hitDelay: 0.18, kb: 3, anim: "slash" },
  abilities: [
    {
      id: "formiga-fogo-dash",
      name: "Investida",
      description: "",
      icon: "dash",
      cooldown: 4,
      ai: { type: "dash", range: 10, minRange: 3 },
      cast(world, f) {
        face(world, f, 14);
        setAnim(f, "dash", 0.35);
        f.busy = 0.35;
        startDash(f, { speed: 24, time: 0.3, damage: 10, kb: 6, radius: 1.5 });
      },
    },
    {
      id: "formiga-fogo-salto",
      name: "Salto",
      description: "",
      icon: "rocket",
      cooldown: 5,
      ai: { type: "dash", range: 7, minRange: 2 },
      cast(world, f) {
        face(world, f, 12);
        setAnim(f, "heavy", 0.6);
        f.busy = 0.55;
        f.vy = 10;
        f.grounded = false;
        startDash(f, { speed: 11, time: 0.5, damage: 0, kb: 0, radius: 0 });
        after(world, f, 0.55, () =>
          explode(world, f, f.team, f.x, f.z, { radius: 3, damage: 12, kb: 7, kbUp: 5, color: HELL }),
        );
      },
    },
    {id:"formiga-voo",name:"Garras Aéreas",description:"Voa baixo e golpeia alvos próximos.",icon:"rocket",cooldown:6,ai:{type:"melee",range:4},cast(w,f){
      face(w,f,12);addStatus(f,{kind:"voo",label:"Voo baixo",color:"#ef4444",t:2.5,hover:1.35});setAnim(f,"heavy",.65);f.busy=.6;
      after(w,f,.4,()=>melee(w,f,{range:3.5,arc:1.5,damage:12,kb:4,color:HELL}));
    }},
    none,
    none,
  ],
};

function yawTo(x: number, z: number, e: Fighter | null, fallback: number): number {
  return e ? Math.atan2(e.x - x, e.z - z) : fallback;
}

function dragon(world: World, f: Fighter): void {
  const x = f.x + Math.sin(f.yaw) * 4;
  const z = f.z + Math.cos(f.yaw) * 4;
  let n = 0;
  spawnZone(world, f, {
    kind: "portal",
    x,
    z,
    radius: 2.2,
    life: 3.4,
    interval: 0.45,
    color: HELL,
    onTick(w, zone) {
      n += 1;
      const target = nearestEnemy(w, f);
      zone.yaw = yawTo(zone.x, zone.z, target, zone.yaw);
      if (n === 1) {
        // The bite.
        const bx = zone.x + Math.sin(zone.yaw) * 2.5;
        const bz = zone.z + Math.cos(zone.yaw) * 2.5;
        explode(w, f, f.team, bx, bz, { radius: 4.6, damage: 20, kb: 8, kbUp: 5, color: HELL });
        return;
      }
      // Then the fire.
      spawnProjectile(w, f, {
        kind: "fireball",
        from: { x: zone.x, z: zone.z, yaw: zone.yaw },
        speed: 22,
        radius: 0.7,
        damage: 6,
        life: 1.2,
        height: 1.4,
        color: 0xff7a1a,
        onExpire(w2, p) {
          explode(w2, f, p.team, p.x, p.z, { radius: 2.8, damage: 6, kb: 4, color: 0xff7a1a, kind: "ring" });
        },
      });
    },
  });
}

const SEED_NAMES = ["Magenta", "Cão Negro", "Slime", "Formiga de Fogo"];

/** What grows from the seed at each charge level, weakest first. */
function hatch(world: World, f: Fighter, tier: number, x: number, z: number): void {
  emit(world, { type: "burst", x, y: 0.5, z, radius: 1.8, color: HELL, kind: "blast" });
  const target = nearestEnemy(world, f);
  const yaw = yawTo(x, z, target, f.yaw);
  if (tier === 0) {
    spawnFighter(world,magenta,f.team,x,z,yaw,{life:3});
    heal(world,f,12);
  } else if (tier === 1) {
    spawnFighter(world, hound, f.team, x, z, yaw, { life: 8, allowed:[0] });
  } else if (tier === 2) {
    spawnFighter(world,bocas,f.team,x,z,yaw,{life:8,allowed:[0]});
  } else {
    spawnFighter(world, formigaFogo, f.team, x, z, yaw, { life: 12, allowed: [0, 1, 2] });
  }
}

export const severino: CharacterDef = {
  id: "severino",
  name: "Severino",
  title: "Rei Demônio",
  color: SHADOW,
  maxHp: 95,
  speed: 7.0,
  defense: {
    kind: "dodge",
    name: "Nuvem de Fumaça",
    description: "Some numa nuvem de fumaça e reaparece mais adiante; nada o acerta no caminho.",
    anim: "vanish",
    color: 0x9ca3af,
    onDodge(world, f) {
      emit(world, { type: "burst", x: f.x, y: 0.8, z: f.z, radius: 2.4, color: 0x27212f, kind: "ring" });
    },
  },
  basic: {
    name: "Garra da Sombra",
    damage: 9,
    range: 3.0,
    arc: 1.2,
    cooldown: 0.5,
    hitDelay: 0.15,
    kb: 3,
    anim: "slash",
  },
  abilities: [
    {
      id: "semente-demonio",
      name: "Semente Demoníaca",
      description:
        "Planta uma semente que nasce em 1 segundo. Quanto mais segurar, mais forte: Magenta cura 12 HP, Cão Negro atordoa brevemente, Slime dispara raios parado ou Formiga de Fogo combate também em voo baixo.",
      icon: "skull",
      cooldown: 6,
      ai: { type: "buff", range: 22 },
      cast(_world, f) {
        setAnim(f, "cast", 2);
      },
      charge: {
        max: 1.6,
        tiers: SEED_NAMES,
        release(world, f, p) {
          const tier = tierOf(p, 4);
          setAnim(f, "cast", 0.4);
          f.busy = 0.3;
          const x = f.x + Math.sin(f.yaw) * 1.8;
          const z = f.z + Math.cos(f.yaw) * 1.8;
          emit(world, { type: "text", fighterId: f.id, text: `${SEED_NAMES[tier] ?? ""}!`, color: "#f87171" });
          spawnZone(world, f, {
            kind: tier === 3 ? "fire-ant-nest" : "demonseed",
            x,
            z,
            radius: 1,
            life: SEED_TIME,
            interval: 99,
            color: HELL,
            onTick() {},
          });
          after(world, f, SEED_TIME, () => hatch(world, f, tier, x, z));
        },
      },
    },
    {
      id: "espreitadora",
      name: "Passo da Espreitadora",
      description: "A Espreitadora leva Severino num instante na direção em que ele olha. Não causa dano.",
      icon: "ghost",
      cooldown: 4,
      ai: { type: "dash", range: 14, minRange: 4 },
      cast(world, f) {
        emit(world, { type: "burst", x: f.x, y: 1, z: f.z, radius: 1.5, color: SHADOW, kind: "blast" });
        f.x += Math.sin(f.yaw) * 7;
        f.z += Math.cos(f.yaw) * 7;
        clampToArena(f);
        emit(world, { type: "burst", x: f.x, y: 1, z: f.z, radius: 1.5, color: SHADOW, kind: "ring" });
        setAnim(f, "cast", 0.2);
        f.busy = 0.12;
      },
    },
    {
      id: "sniper",
      name: "Rifle Sniper",
      description: "Mira por um instante e dispara um tiro muito rápido, de longe e com dano alto.",
      icon: "crosshair",
      cooldown: 8,
      ai: { type: "ranged", range: 40, minRange: 6 },
      cast(world, f) {
        face(world, f, 60);
        setAnim(f, "shoot", 0.9);
        f.busy = 0.75;
        f.rootT = 0.7;
        after(world, f, 0.5, () => {
          face(world, f, 60);
          spawnProjectile(world, f, {
            kind: "sniper",
            speed: 70,
            radius: 0.5,
            damage: 28,
            kb: 9,
            life: 0.7,
            height: 1.5,
            color: 0xfff1a8,
          });
        });
      },
    },
    {
      id: "clone",
      name: "Clone Sombrio",
      description: "Cria um clone por 10 segundos. Ele só usa o corpo a corpo, o sniper e o teleporte.",
      icon: "users",
      cooldown: 22,
      ai: { type: "buff", range: 30 },
      cast(world, f) {
        setAnim(f, "cast", 0.5);
        f.busy = 0.35;
        const x = f.x + Math.cos(f.yaw) * 2;
        const z = f.z - Math.sin(f.yaw) * 2;
        spawnFighter(world, { ...severino, maxHp: 45 }, f.team, x, z, f.yaw, { life: 10, allowed: [1, 2] });
        emit(world, { type: "burst", x, y: 1, z, radius: 2.4, color: SHADOW, kind: "ring" });
      },
    },
    {
      id: "invocacao",
      name: "Invocação Infernal",
      description: "ULTIMATE. Abre um portal de onde sai um dragão, que morde e depois cospe fogo no inimigo.",
      icon: "skull",
      cooldown: 2,
      ai: { type: "ranged", range: 14 },
      cast(world, f) {
        face(world, f, 40);
        setAnim(f, "ult", 0.8);
        f.busy = 0.6;
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 4, color: HELL, kind: "ult" });
        emit(world, { type: "text", fighterId: f.id, text: "Dragão!", color: "#f87171" });
        dragon(world, f);
      },
    },
  ],
};
