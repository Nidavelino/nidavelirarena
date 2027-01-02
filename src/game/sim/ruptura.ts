import { STORIES, type SurvivalEnemy } from "../../data/survivalStories";
import { enemyDef } from "./survival";
import type { Fighter, RupturaState, RupturaUpgrade, World } from "./types";
import { addStatus, damage, emit, heal, nearestEnemy, slow, spawnFighter, spawnProjectile, spawnZone, stun } from "./world";

export const RUPTURA_EQUIPMENT = [
  ["runa-corte","Runa de Corte","Dispara um corte horizontal que atravessa inimigos.","⚔️"],
  ["drone-atirador","Drone Atirador","Um drone ataca automaticamente o inimigo mais próximo.","🤖"],
  ["facas","Facas","Dispara facas rapidamente na direção em que você está virado.","🔪"],
  ["mini-planeta","Mini Planeta","Pequenos planetas orbitam e ferem inimigos próximos.","🪐"],
  ["tridente","Tridente","Atravessa inimigos e retorna como um bumerangue.","🔱"],
  ["varinha-fogo","Varinha de Fogo","Dispara projéteis de fogo de alto impacto.","🔥"],
  ["amuleto-ninfas","Amuleto das Ninfas","Lança uma onda de água lenta e poderosa.","💧"],
  ["fornalha","Fornalha","Queima continuamente inimigos próximos.","♨️"],
  ["frasco-acido","Frasco de Ácido","Cria poças corrosivas no chão.","☠️"],
  ["amuleto-tempestade","Amuleto da Tempestade","Raios atingem inimigos aleatórios.","🌩️"],
  ["amuleto-vento","Amuleto do Vento","Cria um ciclone que cresce gradualmente.","🌪️"],
  ["manto-invisibilidade","Manto da Invisibilidade","Aumenta a velocidade e concede intangibilidade breve.","🫥"],
  ["circulo-magico","Círculo Mágico","Aumenta temporariamente o dano causado.","🔮"],
  ["pentagrama","Pentagrama","Elimina inimigos comuns próximos após uma longa preparação.","✴️"],
  ["dragao-filhote","Dragão Filhote","Bombardeia inimigos aleatórios do alto.","🐉"],
  ["gato-fumaca","Gato de Fumaça","Desacelera inimigos em área e ajuda a recolher recursos.","🐈‍⬛"],
  ["barreira-aurin","Barreira de Aurin","Absorve parte do dano e se recompõe periodicamente.","🛡️"],
  ["cinto-granadas","Cinto de Granadas","Marca uma posição e provoca uma explosão após alguns instantes.","💣"],
  ["espada-fantasma","Espada Fantasma","Desfere uma sequência de golpes no inimigo mais próximo.","👻"],
  ["livro-nevasca","Livro da Nevasca","Congela inimigos em um cone à frente, sem causar dano.","❄️"],
] as const;

export const RUPTURA_ATTRIBUTES = [
  ["determinacao","Determinação","Aumenta o dano causado em 10% por nível.","💪"],
  ["treinar","Treinar habilidade","Reduz em 1 segundo o cooldown de uma habilidade escolhida.","📖"],
  ["resistencia","Resistência","Aumenta a vida máxima e a eficiência das curas.","❤️"],
  ["agilidade","Agilidade","Aumenta a velocidade de movimento.","👟"],
  ["asinhas","Asinhas","Permite realizar um segundo salto no ar.","🪽"],
  ["concentracao","Concentração","Aumenta a duração de buffs e reduz a de debuffs.","🧘"],
  ["ima","Ímã","Aumenta o alcance de coleta de recursos.","🧲"],
  ["armadura","Armadura","Concede proteção regenerativa.","🪖"],
  ["coracao-extra","Coração Extra","Recupera instantaneamente uma pequena quantidade de vida.","💗"],
  ["ciencia","Ciência","Dobra os projéteis dos equipamentos compatíveis.","🧪"],
  ["amuleto-pessoal","Amuleto Pessoal","Aumenta a sorte e a chance de recompensas raras.","🍀"],
  ["coroa-rei","Coroa do Rei","Aumenta a experiência recebida.","👑"],
  ["caveira-gananciosa","Caveira Gananciosa","Aumenta a dificuldade e o ouro recebido.","💀"],
] as const;

const STORY = STORIES[0]!;
const ENEMY_POOL: SurvivalEnemy[] = [...STORY.basics, ...STORY.specialists, STORY.tank];
const names = (items: readonly (readonly [string,string,string,string])[]) => items.map(([id,name,description,icon])=>({id,name,description,icon}));
export const RUPTURA_EQUIPMENT_CATALOG = names(RUPTURA_EQUIPMENT);
export const RUPTURA_ATTRIBUTE_CATALOG = names(RUPTURA_ATTRIBUTES);

function livingMobs(world: World): Fighter[] {
  return world.fighters.filter((f) => f.team === 1 && f.summon && !f.dead);
}
function spawnMob(world: World): void {
  const state = world.ruptura!;
  const player = world.fighters.find((f) => f.team === 0 && !f.summon)!;
  const elapsed = state.elapsed;
  const pool = elapsed > 240 && world.rng() < 0.28 ? [STORY.tank, ...STORY.specialists] : ENEMY_POOL;
  const enemy = pool[Math.floor(world.rng() * pool.length)] ?? STORY.basics[0]!;
  const angle = world.rng() * Math.PI * 2;
  const radius = 24 + world.rng() * 13;
  const x = player.x + Math.cos(angle) * radius;
  const z = player.z + Math.sin(angle) * radius;
  const greed = state.attributes["caveira-gananciosa"] ?? 0;
  const power = (0.9 + Math.min(1.65, (elapsed / 60) * 0.16)) * (1 + greed * 0.14);
  const mob = spawnFighter(world, enemyDef(enemy, power, STORY.id, STORY.region), 1, x, z, Math.atan2(player.x-x, player.z-z), { life: Infinity, allowed: [0,1,2,3] });
  mob.vars["rupturaXp"] = mob.def.maxHp >= 100 ? 9 : 4;
  mob.vars["rupturaGold"] = mob.def.maxHp >= 100 ? 3 : 1;
}
function rollRarity(world: World, luck: number): RupturaUpgrade["rarity"] {
  const roll = Math.min(0.9999, world.rng() + luck * 0.025);
  return roll > 0.985 ? "lendaria" : roll > 0.86 ? "epica" : roll > 0.58 ? "rara" : "comum";
}

export function buildRupturaUpgradeOptions(world: World): RupturaUpgrade[] {
  const state = world.ruptura;
  if (!state) return [];
  const pool: Omit<RupturaUpgrade,"rarity">[] = [];
  const owned = new Map(state.equipment.map((entry)=>[entry.id,entry.level]));
  for (const [id,name,description,icon] of RUPTURA_EQUIPMENT) {
    const level=owned.get(id);
    if(level!==undefined) { if(level<5) pool.push({id,kind:"equipment",name,description:`Melhora para o nível ${level+1}.`,icon}); }
    else if(state.equipment.length<5) pool.push({id,kind:"equipment",name,description,icon});
  }
  for(const [id,name,description,icon] of RUPTURA_ATTRIBUTES) {
    if(id==="treinar") {
      const p=world.fighters.find(f=>f.team===0&&!f.summon);
      p?.def.abilities.forEach((ability,index)=>{if(ability.name.trim()&&(state.attributes[`treinar-${index}`]??0)<3)pool.push({id:`treinar-${index}`,kind:"attribute",name:`Treinar: ${ability.name}`,description,icon});});
    } else if((state.attributes[id]??0)<5) pool.push({id,kind:"attribute",name,description,icon});
  }
  if(world.fighters[0]?.def.id==="severino") {
    if(!(state.attributes["irma-sombria"]??0))pool.push({id:"irma-sombria",kind:"exclusive",name:"Irmã Sombria",description:"Reduz em 2 segundos o cooldown do teleporte.",icon:"🌑"});
    if(!(state.attributes["invocador-poderoso"]??0))pool.push({id:"invocador-poderoso",kind:"exclusive",name:"Invocador Poderoso",description:"Dobra a quantidade de invocações permitidas.",icon:"🧿"});
  }
  const result: RupturaUpgrade[]=[];
  while(pool.length&&result.length<3){const i=Math.floor(world.rng()*pool.length);const [item]=pool.splice(i,1);if(item)result.push({...item,rarity:rollRarity(world,state.attributes["amuleto-pessoal"]??0)});}
  return result;
}
function applyAttribute(world:World,player:Fighter,id:string):void{
  const state=world.ruptura!;state.attributes[id]=(state.attributes[id]??0)+1;const level=state.attributes[id]!;
  if(id==="determinacao")addStatus(player,{kind:"ruptura-determinacao",label:"Determinação",color:"#fbbf24",t:99999,damage:1+level*.1});
  if(id==="agilidade")addStatus(player,{kind:"ruptura-agilidade",label:"Agilidade",color:"#67e8f9",t:99999,speed:1+level*.08});
  if(id==="resistencia"){player.maxHp+=18;player.hp=Math.min(player.maxHp,player.hp+18);}
  if(id==="coracao-extra")heal(world,player,Math.max(12,player.maxHp*.16));
  if(id==="armadura"){player.vars["rupturaArmorMax"]=(player.vars["rupturaArmorMax"]??0)+18;player.vars["rupturaArmor"]=(player.vars["rupturaArmor"]??0)+18;}
  if(id==="asinhas")player.vars["rupturaAsinhas"]=1;
  if(id==="irma-sombria"){
    player.vars["rupturaTeleportReduction"]=2;
    player.vars["rupturaCooldownReduction1"]=(player.vars["rupturaCooldownReduction1"]??0)+2;
    player.cds[1]=Math.max(0,(player.cds[1]??0)-2);
  }
  if(id==="invocador-poderoso")player.vars["rupturaSummonMultiplier"]=2;
  if(id.startsWith("treinar-")){const slot=Number(id.slice(8));if(Number.isInteger(slot)&&slot>=0&&slot<player.cds.length){player.cds[slot]=Math.max(0,(player.cds[slot]??0)-1);player.vars[`rupturaCooldownReduction${slot}`]=(player.vars[`rupturaCooldownReduction${slot}`]??0)+1;}}
}
export function chooseRupturaUpgrade(world:World,id:string):boolean{
  const state=world.ruptura;const player=world.fighters.find(f=>f.team===0&&!f.summon);const option=state?.choices?.find(o=>o.id===id);
  if(!state||!player||!option)return false;
  if(option.kind==="equipment"){const gear=state.equipment.find(g=>g.id===id);if(gear)gear.level=Math.min(5,gear.level+1);else if(state.equipment.length<5)state.equipment.push({id,level:1});}
  else applyAttribute(world,player,id);
  state.choices=null;
  if(state.xp>=state.xpNext){state.xp-=state.xpNext;state.level++;state.xpNext=10+state.level*6;state.choices=buildRupturaUpgradeOptions(world);}
  return true;
}
export function initRuptura(world:World):void{
  const player=world.fighters.find(f=>f.team===0&&!f.summon);const placeholder=world.fighters.find(f=>f.team===1&&!f.summon);
  if(!player||!placeholder)throw new Error("Ruptura requires a player and a placeholder fighter");
  placeholder.dead=true;placeholder.hp=0;placeholder.anim={name:"ko",t:0,dur:99999};world.mapRadius=88;
  world.ruptura={elapsed:0,kills:0,gold:0,level:1,xp:0,xpNext:10,spawnTimer:1.8,equipment:[],attributes:{},weaponTimers:{},processedKills:[],choices:null};
  for(let i=0;i<4;i++)spawnMob(world);
}
const cds:Record<string,number>={"runa-corte":1.7,"drone-atirador":1.2,facas:.9,"mini-planeta":.16,tridente:2.1,"varinha-fogo":2.5,"amuleto-ninfas":4.2,fornalha:.6,"frasco-acido":4.5,"amuleto-tempestade":3.2,"amuleto-vento":4.8,"manto-invisibilidade":9,"circulo-magico":8,pentagrama:18,"dragao-filhote":2.7,"gato-fumaca":4.5,"barreira-aurin":6,"cinto-granadas":5.2,"espada-fantasma":2.4,"livro-nevasca":5.5};
function targets(world:World,p:Fighter,r=34):Fighter[]{return world.fighters.filter(f=>f.team!==p.team&&!f.dead&&Math.hypot(f.x-p.x,f.z-p.z)<=r).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z));}
function activateGear(world:World,p:Fighter,id:string,level:number):void{
  const enemies=targets(world,p);const target=enemies[0]??nearestEnemy(world,p,34);const mult=1+(level-1)*.38;
  const shots=(world.ruptura?.attributes["ciencia"]??0)>0?2:1;
  const hurt=(f:Fighter,n:number,heavy=false)=>damage(world,p,f,n*mult,{heavy,color:p.def.color});
  const projectile=(kind:string,n:number,angle=0,pierce=false)=>spawnProjectile(world,p,{kind,speed:23,radius:.58,damage:n*mult,life:2,pierce,angle,color:p.def.color});
  const random=()=>enemies[Math.floor(world.rng()*enemies.length)]??null;
  switch(id){
    case "runa-corte": for(let i=0;i<shots;i++)projectile("slash",13,0,true);emit(world,{type:"burst",x:p.x,y:1,z:p.z,radius:2.5,color:p.def.color,kind:"ring"});break;
    case "drone-atirador": if(target)for(let i=0;i<shots;i++)spawnProjectile(world,p,{kind:"arrow",speed:26,radius:.35,damage:8*mult,life:2.2,color:0xb6c8d8,from:{x:p.x,z:p.z,yaw:Math.atan2(target.x-p.x,target.z-p.z)+i*.08}});break;
    case "facas": for(let i=0;i<3*shots;i++)projectile("shadoworb",5.5,(i-(3*shots-1)/2)*.12);break;
    case "mini-planeta": for(const e of enemies)if(Math.hypot(e.x-p.x,e.z-p.z)<2.6+level*.3)hurt(e,3);break;
    case "tridente": if(target)for(let i=0;i<shots;i++)projectile("arrow",17,Math.atan2(target.x-p.x,target.z-p.z)-p.yaw+(i?0.1:0),true);break;
    case "varinha-fogo": {for(let i=0;i<shots;i++){const e=random();if(e){hurt(e,22,true);emit(world,{type:"burst",x:e.x,y:1,z:e.z,radius:2.5,color:0xff6b35,kind:"blast"});}}break;}
    case "amuleto-ninfas": if(target)for(let i=0;i<shots;i++)projectile("icespike",25,Math.atan2(target.x-p.x,target.z-p.z)-p.yaw+(i?0.12:0),true);break;
    case "fornalha": for(const e of enemies)if(Math.hypot(e.x-p.x,e.z-p.z)<4.2+level*.4)hurt(e,4.5);break;
    case "frasco-acido": if(target)spawnZone(world,p,{kind:"acid",x:target.x,z:target.z,radius:3,life:3.5,interval:.55,color:0x84cc16,onTick:(w,z,inside)=>inside.forEach(e=>damage(w,p,e,5*mult,{color:z.color}))});break;
    case "amuleto-tempestade": {for(let i=0;i<shots;i++){const e=random();if(e){hurt(e,16);emit(world,{type:"burst",x:e.x,y:1,z:e.z,radius:1.7,color:0x93c5fd,kind:"bolt"});}}break;}
    case "amuleto-vento": for(const e of enemies)if(Math.hypot(e.x-p.x,e.z-p.z)<5+level*.6){hurt(e,7);slow(e,1.3,.62);}break;
    case "manto-invisibilidade": addStatus(p,{kind:"ruptura-manto",label:"Intangível",color:"#c4b5fd",t:1.2,evade:true,speed:1.45});break;
    case "circulo-magico": addStatus(p,{kind:"ruptura-circulo",label:"Círculo Mágico",color:"#c084fc",t:3.2,damage:1.35});break;
    case "pentagrama": for(const e of enemies)hurt(e,e.def.id.toLowerCase().includes("chefe")?12:999,true);emit(world,{type:"burst",x:p.x,y:1,z:p.z,radius:20,color:0xa855f7,kind:"ult"});break;
    case "dragao-filhote": {for(let i=0;i<shots;i++){const e=random();if(e)spawnProjectile(world,p,{kind:"fireball",speed:19,radius:.9,damage:13*mult,life:2,color:0xf97316,from:{x:p.x,z:p.z,yaw:Math.atan2(e.x-p.x,e.z-p.z)+(i?0.12:0)}});}break;}
    case "gato-fumaca": for(const e of enemies)if(Math.hypot(e.x-p.x,e.z-p.z)<7)slow(e,2.2,.5);break;
    case "barreira-aurin": addStatus(p,{kind:"ruptura-barreira",label:"Barreira de Aurin",color:"#facc15",t:2.2,resist:.45});break;
    case "cinto-granadas": {const a=world.rng()*Math.PI*2,d=4+world.rng()*10,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;world.timers.push({t:1.1,ownerId:p.id,fn:()=>{for(const e of targets(world,p))if(Math.hypot(e.x-x,e.z-z)<4.5)hurt(e,24,true);emit(world,{type:"burst",x,y:.5,z,radius:4.5,color:0xf97316,kind:"blast"});}});break;}
    case "espada-fantasma": if(target)for(let i=0;i<3;i++)hurt(target,6.5,true);break;
    case "livro-nevasca": for(const e of enemies){const a=Math.atan2(e.x-p.x,e.z-p.z)-p.yaw;if(Math.hypot(e.x-p.x,e.z-p.z)<12&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)) )<.8)stun(e,.65+level*.12,"Congelado","#7dd3fc");}break;
  }
}
export function stepRuptura(world:World,dt:number):void{
  const s=world.ruptura;const p=world.fighters.find(f=>f.team===0&&!f.summon);
  if(!s||!p||world.phase!=="fight"||s.choices)return;
  s.elapsed+=dt;
  for(const mob of world.fighters)if(mob.team===1&&mob.summon&&mob.dead&&!s.processedKills.includes(mob.id)){
    s.processedKills.push(mob.id);
    s.kills++;
    s.xp+=Math.round((mob.vars["rupturaXp"]??4)*(1+(s.attributes["coroa-rei"]??0)*.2));
    s.gold+=Math.round((mob.vars["rupturaGold"]??1)*(1+(s.attributes["caveira-gananciosa"]??0)*.5));
  }
  if(s.xp>=s.xpNext){s.xp-=s.xpNext;s.level++;s.xpNext=10+s.level*6;s.choices=buildRupturaUpgradeOptions(world);return;}
  s.spawnTimer-=dt;const maxAlive=Math.min(28,6+Math.floor(s.elapsed/22));const gap=Math.max(.72,3.6-(s.elapsed/60)*.42);
  if(s.spawnTimer<=0&&livingMobs(world).length<maxAlive){spawnMob(world);s.spawnTimer=gap;}
  for(const gear of s.equipment){const t=(s.weaponTimers[gear.id]??0)-dt;if(t>0){s.weaponTimers[gear.id]=t;continue;}activateGear(world,p,gear.id,gear.level);s.weaponTimers[gear.id]=Math.max(.12,(cds[gear.id]??3)*(1-Math.min(.4,(gear.level-1)*.08)));}
  const maxArmor=p.vars["rupturaArmorMax"]??0;if(maxArmor>0&&(p.vars["rupturaArmor"]??0)<maxArmor&&s.elapsed%1<dt)p.vars["rupturaArmor"]=Math.min(maxArmor,(p.vars["rupturaArmor"]??0)+2.5);
}
