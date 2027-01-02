import * as THREE from "three";
import type { Projectile } from "../../sim/types";
import type { FxBuilderContext, ProjectileView } from "./factoryTypes";

/** All projectile visuals live here; simulation kinds remain the stable public keys. */
export function createProjectileViews(fx: FxBuilderContext): Record<string, (p: Projectile) => ProjectileView> {
  return {
    needle: () => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(fx.geo.needle,fx.solid(0xd8f2ff,1.4)),
        fx.part(fx.shared.needle,.042,.042,1.1,0,0,-.94));
      return {object:g};
    },
    sniper: fx.shot(0xfff1a8, 0.08, 0.08, 2.6),
    laser: fx.shot(0xff3344, 0.14, 0.14, 2.2),
    bullet: fx.shot(0xffd27a, 0.1, 0.1, 0.7),
    arrow: fx.shot(0xa7f3d0, 0.07, 0.07, 1.3),
    dagger: fx.shot(0xe5e7eb, 0.06, 0.2, 0.7),
    icespike: fx.shot(0x9be7ff, 0.25, 0.25, 1.4, 1),
    icelance: fx.shot(0xbfefff, 0.3, 0.3, 3.2, 2),
    "ice-lance": () => {
      const g = new THREE.Group();
      const point = new THREE.Mesh(fx.geo.spike,fx.shared.ice);
      point.rotation.x=Math.PI/2;
      point.scale.set(.71,1.52,.71);
      point.position.z=.42;
      g.add(point,fx.part(fx.solid(0xcffaff,1.45),.105,.105,2.26,0,0,-.27));
      for(const side of [-1,1]){
        const fin=fx.part(fx.glow(0x4295ff),.092,.12,1.08,side*.205,0,-.63);
        fin.rotation.y=-side*.31;
        g.add(fin);
      }
      g.add(fx.part(fx.haze(0x93ebff,.38),.15,.15,1.55,0,0,-1.83));
      return {object:g,update(pr,time,view){
        g.rotation.z=time*10;
        view.sparks(pr.x,pr.y,pr.z,0x9eefff,2,2,.21,1);
      }};
    },
    shock: fx.shot(0xfff27a, 0.2, 0.2, 1.2, 2),
    fireball: fx.ball(0xff7a1a, 3),
    bluefire: fx.ball(0x38bdf8, 3),
    bluepellet: fx.shot(0x7dd3fc, 0.24, 0.24, 0.7, 1),
    lion: (p) => {
      // A lion of blood: mane, muzzle and a jaw that snaps as it lunges.
      const g = new THREE.Group();
      const blood = fx.solid(0xb3122e, 1.3);
      const dark = fx.solid(0x5a0a18, 1);
      const bright = fx.solid(0xff2d55, 2.6);
      g.add(
        fx.part(dark, 1.5, 1.5, 0.5, 0, 0, -0.25),
        fx.part(blood, 1.0, 1.0, 0.9, 0, 0, 0.2),
        fx.part(blood, 0.6, 0.45, 0.6, 0, -0.05, 0.85),
      );
      for (const x of [-0.26, 0.26])
        g.add(fx.part(bright, 0.16, 0.12, 0.06, x, 0.2, 0.67), fx.part(dark, 0.3, 0.3, 0.2, x * 1.9, 0.62, -0.1));
      for (const side of [-1,1]) {
        const fang = new THREE.Mesh(fx.geo.spike,fx.solid(0xffe9b4,1.5));
        fang.scale.set(.105,.23,.105);
        fang.rotation.z = Math.PI;
        fang.position.set(side*.21,-.32,1.09);
        g.add(fang);
      }
      const jaw = new THREE.Group();
      jaw.position.set(0, -0.3, 0.5);
      jaw.add(fx.part(blood, 0.55, 0.14, 0.7, 0, 0, 0.3));
      for (const x of [-0.2, 0.2]) jaw.add(fx.part(bright, 0.08, 0.2, 0.08, x, 0.14, 0.58));
      g.add(jaw);
      for (let i = 0; i < 4; i++) g.add(fx.part(dark, 0.3 - i * 0.05, 0.3 - i * 0.05, 0.5, 0, -0.1, -0.7 - i * 0.45));
      g.add(fx.part(bright, 0.34, 0.34, 0.34, 0, -0.1, -2.5));
      const mane = fx.part(blood, 1.5, 1.5, 0.4, 0, 0, -0.3);
      mane.rotation.z = Math.PI / 4;
      g.add(mane);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const tuft = fx.part(i % 2 ? bright : blood, 0.26, 0.6, 0.26, Math.sin(a) * 1.0, Math.cos(a) * 1.0, -0.3);
        tuft.rotation.z = -a;
        g.add(tuft);
      }
      g.scale.setScalar(p.radius * 0.85);
      return {
        object: g,
        update: (pr, time, fx) => {
          const progress = Math.max(0,1-pr.life/.3);
          jaw.rotation.x = .09 + Math.sin(progress*Math.PI)*.84;
          mane.rotation.z = Math.PI/4 + Math.sin(time*14)*.09;
          g.scale.setScalar(pr.radius*.85*Math.min(1,.44+progress*3));
          fx.sparks(pr.x, pr.y, pr.z, 0xff2d55, 3, 5, 0.35);
        },
      };
    },
    firetornado: (p) => {
      const g = new THREE.Group();
      const rings: THREE.Mesh[] = [];
      // A funnel: open rings that widen with height, each turning at its own pace.
      for (let i = 0; i < 8; i++) {
        const ring = new THREE.Mesh(fx.geo.funnel, i % 2 ? fx.flame(0xff7a1a) : fx.flame(0xffc233));
        ring.position.y = -1.4 + i * 0.7;
        g.add(ring);
        rings.push(ring);
      }
      const core = fx.part(fx.glow(0xff652d), 0.5, 5.6, 0.5, 0, 1.2, 0);
      g.add(core);
      return {
        object: g,
        update: (pr, time, fx) => {
          for (let i = 0; i < rings.length; i++) {
            const ring = rings[i];
            if (!ring) continue;
            const w = pr.radius * (0.22 + i * 0.12);
            ring.scale.set(w, 0.72, w);
            ring.rotation.y = time * (9 - i * 0.6) + i;
            ring.position.x = Math.sin(time * 5 + i * 0.8) * 0.25 * i * 0.3;
            ring.position.z = Math.cos(time * 5 + i * 0.8) * 0.25 * i * 0.3;
          }
          g.rotation.y = -Math.atan2(pr.vx, pr.vz);
          fx.sparks(pr.x, 0.5 + Math.random() * 4, pr.z, 0xff7a1a, 4, 9, 0.5, -4);
        },
      };
    },
    "water-laser": fx.shot(0x38bdf8, 0.14, 0.14, 2.5),
    "poison-orb": fx.ball(0x4ade80, 1.4),
    hawk: () => {
      const g = new THREE.Group();
      const brown = fx.solid(0x78350f, 1);
      g.add(fx.part(brown, 0.4, 0.35, 0.85), fx.part(fx.solid(0xfbbf24, 1), 0.16, 0.16, 0.3, 0, 0, 0.55));
      const wings = [-1, 1].map((side) => {
        const wing = fx.part(brown, 1.05, 0.08, 0.5, side * 0.65, 0, 0);
        g.add(wing);
        return wing;
      });
      return { object: g, update: (_p, time) => { wings.forEach((wing, i) => { wing.rotation.z = Math.sin(time * 15) * (i ? -0.35 : 0.35); }); } };
    },
    komodo: () => {
      const g = new THREE.Group();
      const green = fx.solid(0x365314, 1);
      g.add(fx.part(green, 0.6, 0.35, 1.2), fx.part(green, 0.4, 0.25, 0.5, 0, 0, 0.75), fx.part(green, 0.16, 0.14, 0.8, 0, 0, -0.85));
      for (const x of [-0.4, 0.4]) for (const z of [-0.4, 0.4]) g.add(fx.part(green, 0.35, 0.1, 0.2, x, -0.16, z));
      return { object: g };
    },
    titanoboa: () => {
      const g = new THREE.Group();
      const green = fx.solid(0x15803d, 1);
      const segments = Array.from({ length: 8 }, (_, i) => {
        const segment = fx.part(green, 0.6 - i * 0.045, 0.45 - i * 0.035, 0.45, 0, 0, 0.8 - i * 0.4);
        g.add(segment);
        return segment;
      });
      g.add(fx.part(fx.solid(0xfbbf24, 1), 0.08, 0.08, 0.08, -0.2, 0.15, 1), fx.part(fx.solid(0xfbbf24, 1), 0.08, 0.08, 0.08, 0.2, 0.15, 1));
      return { object: g, update: (_p, time) => { segments.forEach((segment, i) => { segment.position.x = Math.sin(time * 7 + i * 0.65) * i * 0.06; }); } };
    },
    shark: fx.beast("shark", 0x64748b),
    jelly: fx.beast("jelly", 0xf0abfc),
    whale: fx.beast("whale", 0x1e40af),
    blackcat: (p) => {
      const g = new THREE.Group();
      const fur = fx.solid(0x08070d, 0.85);
      const shadow = fx.haze(0x171321, 0.18);
      const eye = fx.solid(0xc4a5ff, 3.2);
      const body = new THREE.Group();
      body.add(
        fx.part(fur, 0.72, 0.42, 1.05, 0, 0, 0),
        fx.part(fur, 0.38, 0.42, 0.42, 0, 0.16, 0.58),
        fx.part(fur, 0.13, 0.3, 0.12, -0.14, 0.48, 0.62),
        fx.part(fur, 0.13, 0.3, 0.12, 0.14, 0.48, 0.62),
        fx.part(eye, 0.075, 0.055, 0.035, -0.1, 0.2, 0.79),
        fx.part(eye, 0.075, 0.055, 0.035, 0.1, 0.2, 0.79),
      );
      const tail = new THREE.Group();
      tail.position.set(0, 0.05, -0.45);
      for (let i = 0; i < 5; i++) {
        const tuft = fx.part(i % 2 ? shadow : fur, 0.16 - i * 0.018, 0.16 - i * 0.012, 0.34, 0, 0.02 + i * 0.055, -i * 0.2);
        tuft.rotation.x = -0.35;
        tail.add(tuft);
      }
      body.add(tail);
      const paws: THREE.Group[] = [];
      for (const x of [-0.22, 0.22]) for (const z of [-0.3, 0.34]) {
        const paw = new THREE.Group();
        paw.position.set(x, -0.16, z);
        paw.add(fx.part(fur, 0.14, 0.34, 0.14, 0, -0.12, 0));
        body.add(paw);
        paws.push(paw);
      }
      g.add(body);
      const wisps: THREE.Mesh[] = [];
      for (let i = 0; i < 7; i++) {
        const wisp = fx.part(shadow, 0.22, 0.34, 0.22, Math.sin(i * 2.4) * 0.38, Math.cos(i * 1.8) * 0.24, -0.25 - i * 0.12);
        wisps.push(wisp);
        g.add(wisp);
      }
      g.scale.setScalar(p.radius * 1.15);
      return {
        object: g,
        update: (pr, time, fx) => {
          body.rotation.x = Math.sin(time * 13) * 0.08;
          body.rotation.z = Math.sin(time * 9) * 0.06;
          tail.rotation.y = Math.sin(time * 14) * 0.45;
          paws.forEach((paw, i) => { paw.rotation.x = Math.sin(time * 18 + i * Math.PI) * 0.55; });
          wisps.forEach((w, i) => {
            w.position.y = Math.cos(time * 5 + i) * 0.12;
            w.scale.setScalar(0.7 + Math.sin(time * 8 + i) * 0.2);
          });
          fx.sparks(pr.x, pr.y, pr.z, 0x211a2d, 1, 2, 0.2);
        },
      };
    },
    swarm: () => {
      const g = new THREE.Group();
      const bugs: THREE.Mesh[] = [];
      for (let i = 0; i < 16; i++) {
        const s = 0.16 + (i % 3) * 0.05;
        const b = fx.part(i % 4 === 0 ? fx.solid(0xff3b3b, 2.5) : fx.solid(0x1a0a05, 1), s, s, s);
        g.add(b);
        bugs.push(b);
      }
      return {
        object: g,
        update: (pr, time) => {
          for (let i = 0; i < bugs.length; i++) {
            const b = bugs[i];
            if (!b) continue;
            const a = time * (3 + (i % 5)) + i * 1.7;
            const r = pr.radius * (0.35 + ((i * 29) % 60) / 100);
            b.position.set(Math.sin(a) * r, Math.sin(a * 1.3 + i) * r * 0.5, Math.cos(a * 0.9 + i) * r);
          }
        },
      };
    },
    wave: (p) => {
      const g = new THREE.Group();
      g.add(
        fx.part(fx.haze(0x3b82f6, 0.55), p.radius * 2, 1.6, 0.9, 0, -0.5, 0),
        fx.part(fx.solid(0xdbeafe, 1.6), p.radius * 2, 0.2, 0.5, 0, 0.35, 0.1),
      );
      return { object: g, update: (pr, _t, fx) => fx.sparks(pr.x, 0.4, pr.z, 0x7dd3fc, 3, 6, 0.4) };
    },
    blackwave: (p) => {
      const g=new THREE.Group();
      const core=new THREE.Mesh(fx.geo.crescent,fx.solid(0x12001f,1));
      const edge=new THREE.Mesh(fx.geo.crescent,fx.solid(0xc084fc,2.4));
      const echo=new THREE.Mesh(fx.geo.crescent,fx.haze(0x9333ea,.45));
      core.scale.setScalar(1.08);edge.position.z=.08;echo.position.z=-.4;echo.scale.setScalar(.85);
      g.add(core,edge,echo);g.scale.setScalar(p.radius);
      const flames:THREE.Mesh[]=[];
      for(let i=0;i<12;i++){const m=new THREE.Mesh(fx.geo.spike,fx.glow(i%2?0x9333ea:0x21082e));g.add(m);flames.push(m);}
      return {object:g,update(pr,time,view){
        g.rotation.z=-.25+Math.sin(time*9)*.12;
        flames.forEach((m,i)=>{const a=-1.2+i/11*2.4;m.position.set(Math.sin(a),Math.cos(a)*.65,-.15-(time*3+i/12)%1);m.scale.set(.12,.25+Math.abs(Math.sin(time*18+i))*.4,.12);m.rotation.z=-a;});
        view.sparks(pr.x,pr.y,pr.z,0xc084fc,4,5,.35);
      }};
    },
    lightarrow: () => {
      const g = new THREE.Group();
      g.add(
        fx.part(fx.solid(0xffffff, 2.2), 0.1, 0.1, 1.8),
        fx.part(fx.glow(0xfff3b0), 0.24, 0.24, 1.6, 0, 0, -0.1),
      );
      return {
        object: g,
        update: (pr, _t, fx) => fx.sparks(pr.x, pr.y, pr.z, 0xfff3b0, 2, 5, 0.35),
      };
    },
    lightlance: () => {
      const g = new THREE.Group();
      g.add(
        fx.part(fx.solid(0xffffff, 2.6), 0.18, 0.18, 3.8),
        fx.part(fx.solid(0xfff3b0, 2.0), 0.32, 0.32, 3.4, 0, 0, -0.1),
        fx.part(fx.glow(0xfde047), 0.56, 0.56, 3.0, 0, 0, -0.2),
      );
      return {
        object: g,
        update: (pr, _t, fx) => fx.sparks(pr.x, pr.y, pr.z, 0xfef08a, 4, 6, 0.35),
      };
    },

    moonwave: (p) => {
      const g = new THREE.Group();
      const edge = new THREE.Mesh(fx.geo.crescent,fx.solid(0xb7f4ff,1.6));
      const trail = new THREE.Mesh(fx.geo.crescent,fx.glow(0x337aff));
      const echo = new THREE.Mesh(fx.geo.crescent,fx.haze(0x8473ff,.44));
      trail.position.z = -.14;
      echo.position.z = -.39;
      echo.scale.setScalar(.85);
      g.add(edge,trail,echo);
      g.scale.setScalar(p.radius);
      g.rotation.z = -.28;
      return { object:g, update(pr,time,view) {
        g.rotation.z = -.28 + .09*Math.sin(time*8);
        view.sparks(pr.x,pr.y,pr.z,0x87eaff,2,3,.22);
      }};
    },
    sandorb: (p) => {
      const g = new THREE.Group();
      const core = new THREE.Mesh(fx.geo.sphere, fx.solid(0x120e0b, 1));
      core.scale.setScalar(p.radius * 0.75);
      const shell = new THREE.Mesh(fx.geo.sphere, fx.glow(0xc9a66b));
      shell.scale.setScalar(p.radius * 1.15);
      g.add(core, shell);
      return {
        object: g,
        update: (pr, time, fx) => {
          shell.scale.setScalar(pr.radius * (1.1 + Math.sin(time * 9) * 0.12));
          fx.sparks(pr.x, pr.y, pr.z, 0xc9a66b, 2, 3, 0.5);
        },
      };
    },
    shadoworb: (p) => {
      const g = new THREE.Group();
      const core = new THREE.Mesh(fx.geo.sphere, fx.solid(0x09030f, 1));
      core.scale.setScalar(p.radius * 0.78);
      const aura = new THREE.Mesh(fx.geo.sphere, fx.haze(0x3b0764, 0.55));
      aura.scale.setScalar(p.radius * 1.18);
      const rim = new THREE.Mesh(fx.geo.sphere, fx.haze(0x7c3aed, 0.28));
      rim.scale.setScalar(p.radius * 1.32);
      g.add(core, aura, rim);
      return {
        object: g,
        update: (pr, time, fx) => {
          aura.scale.setScalar(pr.radius * (1.14 + Math.sin(time * 9) * 0.08));
          fx.sparks(pr.x, pr.y, pr.z, 0x581c87, 2, 3, 0.45);
        },
      };
    },

    sandbeam: () => {
      const g = new THREE.Group();
      g.add(
        fx.part(fx.solid(0x120e0b, 1), 0.34, 0.34, 4.5),
        fx.part(fx.solid(0xc9a66b, 2.2), 0.1, 0.1, 4.8),
        fx.part(fx.glow(0xc9a66b), 0.6, 0.6, 4.2),
      );
      return { object: g, update: (pr, _t, fx) => fx.sparks(pr.x, pr.y, pr.z, 0xc9a66b, 3, 4, 0.4) };
    },
    "dragon-orb": (p) => {
      const g=new THREE.Group();
      const core=new THREE.Mesh(fx.geo.sphere,fx.shared.orbCore);
      const shell=new THREE.Mesh(fx.geo.sphere,fx.shared.orbShell);
      shell.scale.setScalar(p.radius);
      const orbit=new THREE.Group();
      for(const side of [-1,1]){
        const crest=new THREE.Mesh(fx.geo.crescent,fx.glow(0x39beff));
        crest.scale.setScalar(p.radius*.86);
        crest.rotation.x=side*.61;
        crest.position.y=side*p.radius*.42;
        orbit.add(crest);
        const ring=new THREE.Mesh(fx.geo.hoop,fx.haze(0xb4eeff,.58));
        ring.scale.setScalar(p.radius*.96);
        ring.rotation.y=side*.84;
        orbit.add(ring);
      }
      const wake=new THREE.Mesh(fx.geo.spike,fx.glow(0x3097ff));
      wake.scale.set(p.radius*.84,p.radius*1.85,p.radius*.84);
      wake.rotation.x=-Math.PI/2;
      wake.position.z=-p.radius*1.25;
      g.add(core,shell,orbit,wake);
      return {object:g,update(pr,time,view){
        orbit.rotation.z=time*5;
        core.scale.setScalar(pr.radius*(.42+.065*Math.sin(time*24)));
        view.sparks(pr.x,pr.y,pr.z,0x8beaff,3,7,.33);
      }};
    },
    orb: (p) => {
      const g = new THREE.Group();
      const core = new THREE.Mesh(fx.geo.sphere, fx.shared.orbCore);
      core.scale.setScalar(p.radius * 0.5);
      const shell = new THREE.Mesh(fx.geo.sphere, fx.shared.orbShell);
      shell.scale.setScalar(p.radius);
      const arcs = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const b = new THREE.Mesh(fx.geo.box, fx.shared.orbCore);
        b.scale.set(0.12, 0.12, p.radius * 1.5);
        b.rotation.set(i * 1.1, i * 2.3, i * 0.7);
        arcs.add(b);
      }
      g.add(core, shell, arcs);
      return {
        object: g,
        update: (pr, time, fx) => {
          arcs.rotation.set(time * 9, time * 7, time * 5);
          core.scale.setScalar(pr.radius * (0.5 + Math.sin(time * 40) * 0.06));
          fx.sparks(pr.x, pr.y, pr.z, pr.color, 2, 7, 0.35);
        },
      };
    },
  
  };
}
