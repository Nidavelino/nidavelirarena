import * as THREE from "three";
import type { Zone } from "../../sim/types";
import type { FxBuilderContext, ZoneView } from "./factoryTypes";

/** All persistent area visuals live here, separate from projectile rendering. */
export function createZoneViews(fx: FxBuilderContext): Record<string, (z: Zone) => ZoneView> {
  // Orbiting compass points keep the center of the target unobstructed.
  const compass = (radius:number, color:number) => {
    const markers = new THREE.Group();
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4;
      const marker=new THREE.Mesh(fx.geo.spike,fx.solid(color,1.4));
      marker.position.set(Math.sin(angle)*radius,Math.cos(angle)*radius,0);
      marker.rotation.z=Math.PI-angle;
      marker.scale.set(.12*radius,(i%2?.13:.23)*radius,.06);
      markers.add(marker);
    }
    return markers;
  };
  return {
    ice: (z) => {
      const g = new THREE.Group();
      const floorMat = fx.haze(0x7dd3fc, 0.22);
      const floor = new THREE.Mesh(fx.geo.disc, floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0.035;
      floor.scale.setScalar(z.radius);

      const ringMat = fx.haze(0xe0f2fe, 0.45);
      const ring = new THREE.Mesh(fx.geo.hoop, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.075;
      ring.scale.setScalar(z.radius * 0.96);

      // Cristais pentagonais reais, distribuídos em espiral e erguendo-se do chão.
      const prison = Math.abs(z.radius-4.4)<.01;
      const field = z.radius>=6;
      const count = prison ? 18 : field ? 24 : 10;
      const iceMat = fx.shared.ice.clone();
      const spikes = new THREE.InstancedMesh(fx.geo.spike, iceMat, count);
      spikes.frustumCulled = false;
      const matrix = new THREE.Matrix4();
      const position = new THREE.Vector3();
      const rotation = new THREE.Quaternion();
      const scale = new THREE.Vector3();
      for (let i = 0; i < count; i++) {
        const angle = prison ? i*2*Math.PI/count : i*2.399963;
        const distance = z.radius * (prison ? .89 : .46 + .47*Math.sqrt((i+.5)/count));
        const height = prison ? 1.42+(i%3)*.44 : (field ? .64 : .32)*(1+(i%4)*.34);
        const width = 0.34 + (i % 3) * 0.08;
        position.set(Math.sin(angle) * distance, height / 2, Math.cos(angle) * distance);
        rotation.setFromEuler(new THREE.Euler(Math.sin(i) * 0.16, angle, Math.cos(i) * 0.16));
        scale.set(width, height, width);
        matrix.compose(position, rotation, scale);
        spikes.setMatrixAt(i, matrix);
      }
      const frost = fx.haze(0xc5faff,.42);
      const snow = new THREE.InstancedMesh(fx.geo.box,frost,18);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        for(const branch of [-1,0,1]){
          const direction=a+branch*.83;
          const r=z.radius;
          position.set(r*(Math.sin(a)*.39+Math.sin(direction)*.11),.082,
            r*(Math.cos(a)*.39+Math.cos(direction)*.11));
          rotation.setFromAxisAngle(new THREE.Vector3(0,1,0),direction);
          scale.set(.014*r,.01,(branch ? .24 : .8)*r);
          snow.setMatrixAt(i*3+branch+1,matrix.compose(position,rotation,scale));
        }
      }
      g.add(floor, ring, spikes, snow);
      return {
        object: g,
        update: (zn, time) => {
          const rise = Math.min(1, (zn.dur - zn.life) / 0.24);
          const easedRise = 1 - Math.pow(1 - rise, 3);
          const fade = Math.min(1, zn.life / 0.45);
          spikes.scale.y = Math.max(0.01, easedRise * fade);
          iceMat.opacity = 0.88 * fade;
          snow.scale.setScalar(.05+.95*easedRise);
          frost.opacity=(field ? .29 : .53)*fade;
          floorMat.opacity = (field ? .13 : .22)*fade;
          ringMat.opacity = (0.38 + Math.sin(time * 5) * 0.1) * fade;
          ring.rotation.z = time * 0.3;
        },
      };
    },
    icecharge: (z) => {
      const g = new THREE.Group();
      const ringMat = fx.haze(0x7dd3fc, 0.65);
      const ring = new THREE.Mesh(fx.geo.hoop, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.09;

      const iceMat = fx.shared.ice.clone();
      const shards = new THREE.InstancedMesh(fx.geo.spike, iceMat, 8);
      shards.frustumCulled = false;
      shards.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      const matrix = new THREE.Matrix4();
      const position = new THREE.Vector3();
      const rotation = new THREE.Quaternion();
      const scale = new THREE.Vector3();
      g.add(ring, shards);
      return {
        object: g,
        update: (zn, time) => {
          const progress = Math.min(1, Math.max(0, (zn.dur - zn.life) / zn.dur));
          ring.scale.setScalar(z.radius * (1.05 - progress * .86));
          ring.rotation.z = -time * 1.4;
          ringMat.opacity = 0.25 + progress * 0.5;
          iceMat.opacity = 0.55 + progress * 0.35;
          for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2 + time * 2.4;
            const radius = z.radius * (0.95 - progress * 0.55);
            const height = 0.5 + progress * 0.9;
            position.set(
              Math.sin(angle) * radius,
              0.45 + progress * 0.75 + Math.sin(time * 8 + i) * 0.08,
              Math.cos(angle) * radius,
            );
            rotation.setFromEuler(new THREE.Euler(Math.sin(angle) * 0.35, angle, Math.cos(angle) * 0.35));
            scale.set(0.22 + progress * 0.12, height, 0.22 + progress * 0.12);
            matrix.compose(position, rotation, scale);
            shards.setMatrixAt(i, matrix);
          }
          shards.instanceMatrix.needsUpdate = true;
        },
      };
    },
    demonseed: (z) => {
      const g = new THREE.Group();
      const ring = new THREE.Mesh(fx.geo.hoop, fx.glow(0xef4444));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.09;
      g.add(ring);
      const crystal = fx.part(fx.solid(0x991b1b, 1), 0.35, 0.55, 0.35, 0, 0.2, 0);
      g.add(crystal);
      return {
        object: g,
        update: (zn, time) => {
          crystal.rotation.y = time * 2;
          crystal.scale.y = 0.55 + (1 - zn.life / zn.dur) * 0.9;
          ring.rotation.z = time;
        },
      };
    },
    icerain: (z) => {
      const g = new THREE.Group();
      const mat = fx.glow(0x9be7ff);
      const ring = new THREE.Mesh(fx.geo.hoop, mat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.1;
      ring.scale.setScalar(z.radius);
      g.add(ring);
      const arrows = new THREE.InstancedMesh(fx.geo.box, fx.solid(0x9be7ff, 1.3), 24);
      arrows.frustumCulled = false;
      arrows.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      g.add(arrows);
      const matrix = new THREE.Matrix4();
      const rotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.12));
      const position = new THREE.Vector3();
      const scale = new THREE.Vector3(0.11, 1.3, 0.11);
      return {
        object: g,
        update: (zn, time) => {
          const age = zn.dur - zn.life;
          mat.opacity = 0.5 + Math.sin(time * 7) * 0.15;
          arrows.visible = age > 0.6;
          for (let i = 0; i < 24; i++) {
            const a = i * 2.399,
              r = zn.radius * Math.sqrt((i + 0.5) / 24) * 0.92;
            position.set(Math.sin(a) * r, 7 - ((age * 6 + i * 0.37) % 7), Math.cos(a) * r);
            matrix.compose(position, rotation, scale);
            arrows.setMatrixAt(i, matrix);
          }
          arrows.instanceMatrix.needsUpdate = true;
        },
      };
    },
    mist: (z) => {
      const g = new THREE.Group();
      const disc = new THREE.Mesh(fx.geo.disc, fx.shared.mistDisc.clone());
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = 0.06;
      disc.scale.setScalar(z.radius);
      g.add(disc);
      const seal = new THREE.Mesh(fx.geo.hoop, fx.haze(0xfa254a,.42));
      seal.rotation.x = -Math.PI/2;
      seal.scale.setScalar(z.radius);
      seal.position.y = .08;
      g.add(seal);
      const glyph = fx.haze(0xff8ba5,.5);
      for (let i=0;i<6;i++) {
        const a = i*Math.PI/3;
        const rune = fx.part(glyph,.085,.025,z.radius*1.45,
          Math.sin(a)*z.radius*.42,.104,Math.cos(a)*z.radius*.42);
        rune.rotation.y = a+Math.PI/2;
        g.add(rune);
      }
      const shards: THREE.Mesh[] = [];
      const puffs: THREE.Mesh[] = [];
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + (i % 3) * 0.4;
        const d = z.radius * (.84 + (i%3)*.045);
        const shard = new THREE.Mesh(fx.geo.spike, i%2 ? fx.shared.shard : fx.solid(0xad1d45,1.1));
        shard.scale.set(0.52, 0.9 + (i % 4) * 0.5, 0.52);
        shard.position.set(Math.sin(a) * d, 0.3, Math.cos(a) * d);
        shard.rotation.set(0.3 * Math.sin(i), i, 0.3 * Math.cos(i));
        shard.castShadow = true;
        g.add(shard);
        shards.push(shard);
      }
      const puffMat = fx.shared.mistPuff.clone();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const puff = new THREE.Mesh(fx.geo.sphere, puffMat);
        puff.scale.set(1.9, .48, 1.9);
        puff.position.set(Math.sin(a) * z.radius * 0.55, 0.25 + (i % 3) * 0.14, Math.cos(a) * z.radius * 0.55);
        g.add(puff);
        puffs.push(puff);
      }
      return {
        object: g,
        update: (zn, time) => {
          const fade = Math.min(1, zn.life / 0.6, (zn.dur - zn.life) / 0.3);
          seal.material.opacity = .38*fade;
          glyph.opacity = fade*(.42 + .12*Math.sin(time*4));
          puffMat.color.setHex(0x96dfff);
          (disc.material as THREE.MeshBasicMaterial).opacity = 0.19 * fade;
          puffMat.opacity = 0.09 * fade;
          for (let i = 0; i < shards.length; i++) {
            const s = shards[i];
            if (s) s.position.y = (0.2 + Math.abs(Math.sin(time * 1.3 + i)) * 0.5) * fade;
          }
          for (let i = 0; i < puffs.length; i++) {
            const pf = puffs[i];
            if (pf) pf.rotation.y = time * 0.3 + i;
          }
          g.rotation.y = time * 0.12;
        },
      };
    },

    "black-smoke": (z) => {
      const g = new THREE.Group();
      const mat = fx.haze(0x08070d, 0.62);
      const disc = new THREE.Mesh(fx.geo.disc, mat);
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = 0.06;
      disc.scale.setScalar(z.radius * 0.72);
      g.add(disc);
      const puffs: THREE.Mesh[] = [];
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const puff = fx.part(
          mat, 1.15, 0.85, 1.15,
          Math.sin(a) * z.radius * 0.42,
          0.35 + (i % 3) * 0.22,
          Math.cos(a) * z.radius * 0.42,
        );
        g.add(puff);
        puffs.push(puff);
      }
      return {
        object: g,
        update: (zn, time) => {
          const fade = Math.min(1, zn.life / 0.18, (zn.dur - zn.life) / 0.16);
          mat.opacity = 0.62 * Math.max(0, fade);
          puffs.forEach((puff, i) => {
            puff.position.y = 0.3 + (i % 3) * 0.18 + Math.sin(time * 9 + i) * 0.09;
            puff.scale.setScalar(0.75 + Math.sin(time * 8 + i) * 0.16);
          });
          g.rotation.y = time * 0.7;
        },
      };
    },
    smoke: (z) => {
      const g = new THREE.Group();
      const mat = fx.haze(0xd4d4d8, 0.2);
      const puffs: THREE.Mesh[] = [];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const d = i % 3 === 0 ? 0.15 : 0.62;
        const puff = fx.part(
          mat,
          3.4,
          1.8,
          3.4,
          Math.sin(a) * z.radius * d,
          1 + (i % 3) * 0.6,
          Math.cos(a) * z.radius * d,
        );
        g.add(puff);
        puffs.push(puff);
      }
      return {
        object: g,
        update: (zn, time) => {
          mat.opacity = 0.2 * Math.min(1, zn.life / 0.6, (zn.dur - zn.life) / 0.3);
          for (let i = 0; i < puffs.length; i++) {
            const pf = puffs[i];
            if (pf) pf.rotation.y = time * 0.4 + i;
          }
          g.rotation.y = time * 0.15;
        },
      };
    },
    fire: (z) => {
      const g = new THREE.Group();
      const mat = fx.haze(0xff5a1a, 0.35);
      const disc = new THREE.Mesh(fx.geo.disc, mat);
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = 0.08;
      disc.scale.setScalar(z.radius);
      g.add(disc);
      const flames: THREE.Mesh[] = [];
      for (let i = 0; i < 10; i++) {
        const a = i * 2.4;
        const d = z.radius * (0.2 + ((i * 37) % 70) / 100);
        const flame = fx.part(
          fx.solid(i % 2 ? 0xff7a1a : 0xffc233, 2.2),
          0.3,
          1,
          0.3,
          Math.sin(a) * d,
          0.5,
          Math.cos(a) * d,
        );
        g.add(flame);
        flames.push(flame);
      }
      return {
        object: g,
        update: (zn, time) => {
          const fade = Math.min(1, zn.life / 0.5, (zn.dur - zn.life) / 0.2);
          mat.opacity = 0.35 * fade;
          for (let i = 0; i < flames.length; i++) {
            const fl = flames[i];
            if (!fl) continue;
            fl.scale.y = (0.5 + Math.abs(Math.sin(time * 9 + i * 1.3)) * 1.1) * fade + 0.01;
            fl.position.y = fl.scale.y / 2;
          }
        },
      };
    },
    spikes: (z) => {
      const g = new THREE.Group();
      const spikes: THREE.Mesh[] = [];
      for (let i = 0; i < 18; i++) {
        const a = i * 2.4;
        const d = z.radius * Math.sqrt((i + 0.5) / 18);
        const spike = fx.part(fx.shared.metal, 0.22, 1.2, 0.22, Math.sin(a) * d, 0.6, Math.cos(a) * d);
        spike.rotation.set(Math.sin(i) * 0.25, i, Math.cos(i) * 0.25);
        spike.castShadow = true;
        g.add(spike);
        spikes.push(spike);
      }
      return {
        object: g,
        update: (zn) => {
          const rise = Math.min(1, zn.life / 0.3, (zn.dur - zn.life) / 0.15);
          for (let i = 0; i < spikes.length; i++) {
            const sp = spikes[i];
            if (!sp) continue;
            sp.scale.y = (0.9 + (i % 3) * 0.3) * rise + 0.01;
            sp.position.y = sp.scale.y / 2;
          }
        },
      };
    },
    ladder: () => {
      const g = new THREE.Group();
      const inner = new THREE.Group();
      inner.add(
        fx.part(fx.shared.metal, 0.12, 5, 0.12, -0.5, 2.5, 0),
        fx.part(fx.shared.metal, 0.12, 5, 0.12, 0.5, 2.5, 0),
      );
      for (let i = 0; i < 7; i++) inner.add(fx.part(fx.shared.metal, 1, 0.1, 0.1, 0, 0.5 + i * 0.65, 0));
      g.add(inner);
      return {
        object: g,
        update: (zn) => {
          inner.position.y = -5.2 + 5.2 * Math.min(1, (zn.dur - zn.life) / 0.3, zn.life / 0.4);
        },
      };
    },
    icewall: () => {
      const g = new THREE.Group();
      const pillars: THREE.Mesh[] = [];
      for (let i = 0; i < 7; i++) {
        const pillar = fx.part(fx.shared.ice, 0.7, 2, 0.6, (i - 3) * 0.72, 1, Math.abs(i - 3) * -0.18);
        pillar.rotation.y = i * 0.5;
        g.add(pillar);
        pillars.push(pillar);
      }
      return {
        object: g,
        update: (zn) => {
          const rise = Math.min(1, zn.life / 0.4, (zn.dur - zn.life) / 0.2);
          for (let i = 0; i < pillars.length; i++) {
            const pl = pillars[i];
            if (!pl) continue;
            pl.scale.y = (2.5 - Math.abs(i - 3) * 0.3) * rise + 0.01;
            pl.position.y = pl.scale.y / 2;
          }
        },
      };
    },
    portal: () => {
      const g = new THREE.Group();
      const inner = new THREE.Group();
      const hoop = new THREE.Mesh(fx.geo.hoop, fx.glow(0xff3b3b));
      hoop.scale.setScalar(2.6);
      hoop.position.y = 2.2;
      const hole = new THREE.Mesh(fx.geo.disc, fx.solid(0x1a0006, 1));
      hole.scale.setScalar(2.1);
      hole.position.set(0, 2.2, -0.05);

      // Cabeça do dragão que emerge do portal.
      const head = new THREE.Group();
      const hide = fx.solid(0x21151d, 0.25);
      const bone = fx.solid(0x100b13, 0.25);
      const teeth = fx.solid(0xf5f5f4, 1.1);
      const red = fx.solid(0xdc2626, 1.2);
      const ember = fx.solid(0xff6a00, 2.5);
      const eye = fx.solid(0xffe066, 3);
      const pupil = fx.solid(0x1a0500, 0.1);

      const piece = (
        parent: THREE.Object3D,
        mat: THREE.Material,
        w: number,
        h: number,
        d: number,
        x: number,
        y: number,
        z: number,
        rx = 0,
        rz = 0,
      ) => {
        const m = fx.part(mat, w, h, d, x, y, z);
        m.rotation.x = rx;
        m.rotation.z = rz;
        parent.add(m);
        return m;
      };

      const halo=new THREE.Group();halo.position.set(0,2.2,-.1);
      const outer=new THREE.Mesh(fx.geo.hoop,fx.glow(0xff781c));outer.scale.setScalar(2.95);halo.add(outer);
      const runes=new THREE.Group();halo.add(runes);
      for(let i=0;i<12;i++){const a=i*Math.PI/6;piece(runes,ember,.11,.3,.09,Math.cos(a)*2.72,Math.sin(a)*2.72,0,0,a-Math.PI/2);}
      const sparks:THREE.Mesh[]=[];
      for(let i=0;i<24;i++){const spark=new THREE.Mesh(fx.geo.sphere,fx.glow(i%2?0xff4918:0xffc04a));spark.scale.setScalar(.045+i%3*.025);halo.add(spark);sparks.push(spark);}
      inner.add(halo);
      // Crânio e focinho afinando para a frente.
      piece(head, hide, 1.3, 0.85, 1.1, 0, 0.05, -0.25);
      piece(head, hide, 0.95, 0.5, 0.8, 0, -0.08, 0.65);
      piece(head, hide, 0.7, 0.36, 0.45, 0, -0.1, 1.2);
      piece(head, red, 0.16, 0.14, 0.9, 0, 0.22, 0.75);

      for (const s of [-1, 1]) {
        // Sobrancelha inclinada, olhos com pupila em fenda e narinas.
        piece(head, hide, 0.6, 0.18, 0.5, s * 0.42, 0.42, 0.2, 0, s * 0.35);
        piece(head, eye, 0.28, 0.14, 0.08, s * 0.4, 0.2, 0.32);
        piece(head, pupil, 0.05, 0.14, 0.04, s * 0.4, 0.2, 0.37);
        piece(head, ember, 0.1, 0.08, 0.05, s * 0.18, 0.05, 1.43);
        // Chifres grandes curvados para trás, em três partes.
        piece(head, bone, 0.26, 0.26, 0.6, s * 0.5, 0.58, -0.6, 0.45);
        piece(head, bone, 0.18, 0.18, 0.55, s * 0.62, 0.86, -1.05, 0.55);
        piece(head, bone, 0.09, 0.09, 0.5, s * 0.7, 1.02, -1.5, 0.15);
        for(let i=0;i<5;i++){
          piece(head,hide,.29,.24,.35,s*(.55-i*.045),.13,.12+i*.23,0,s*.3);
          piece(head,ember,.035,.08,.24,s*(.7-i*.045),.05,.12+i*.23,0,s*.3);
        }
        for(let i=0;i<3;i++){
          const horn=new THREE.Mesh(new THREE.ConeGeometry(.13-i*.025,.6-i*.1,5),bone);
          horn.position.set(s*(.72+i*.12),.36-i*.2,-.48-i*.12);horn.rotation.z=-s*(.85+i*.16);head.add(horn);
        }
        // Barbatanas da bochecha.
        piece(head, red, 0.5, 0.08, 0.12, s * 0.85, 0, -0.5, 0, s * 0.35);
        piece(head, red, 0.4, 0.08, 0.12, s * 0.8, -0.3, -0.5, 0, -s * 0.25);
        // Presas de cima.
        piece(head, teeth, 0.12, 0.38, 0.12, s * 0.3, -0.44, 1.3);
        for (let i = 0; i < 3; i++) piece(head, teeth, 0.09, 0.2, 0.09, s * 0.4, -0.4, 0.95 - i * 0.27);
      }

      // Mandíbula com dobradiça atrás.
      const jaw = new THREE.Group();
      jaw.position.set(0, -0.45, -0.3);
      piece(jaw, hide, 0.9, 0.24, 1.0, 0, -0.14, 0.4);
      piece(jaw, hide, 0.65, 0.2, 0.65, 0, -0.14, 1.2);
      piece(jaw, red, 0.45, 0.06, 1.3, 0, 0, 0.75);
      for (const s of [-1, 1]) {
        piece(jaw, teeth, 0.1, 0.3, 0.1, s * 0.25, 0.1, 1.4);
        for (let i = 0; i < 3; i++) piece(jaw, teeth, 0.08, 0.16, 0.08, s * 0.34, 0.05, 1.05 - i * 0.28);
      }
      head.add(jaw);

      // Pescoço segmentado com espinhos e brasas entre as placas.
      const neck: THREE.Group[] = [];
      for (let i = 0; i < 6; i++) {
        const seg = new THREE.Group();
        const size = 1.05 - i * 0.08;
        seg.position.set(0, -0.1 - i * 0.08, -0.95 - i * 0.42);
        piece(seg, hide, size, size * 0.8, 0.36, 0, 0, 0);
        piece(seg, ember, size * 0.75, size * 0.55, 0.12, 0, 0, -0.22);
        piece(seg, red, 0.12, 0.45 - i * 0.06, 0.2, 0, size * 0.5, 0, -0.5);
        for(const side of [-1,1]){
          piece(seg,hide,.24,.3,.4,side*size*.48,0,0,0,side*.3);
          piece(seg,ember,.055,.24,.1,side*size*.49,-.04,.18);
        }
        head.add(seg);
        neck.push(seg);
      }

      // Fogo em camadas que só aparece durante a baforada.
      const fire = new THREE.Group();
      fire.position.set(0, -0.5, 1.4);
      [0xfff3a0, 0xffb020, 0xff6a00, 0xdc2626].forEach((color, i) => {
        const size = 0.3 + i * 0.25;
        piece(fire, fx.solid(color, 3), size, size, 0.55, 0, 0, 0.3 + i * 0.55);
      });
      const flames:THREE.Mesh[]=[];
      for(let i=0;i<20;i++){
        const m=new THREE.Mesh(fx.geo.sphere,fx.glow([0xffed9a,0xffa21a,0xff4515,0xc51d13][i%4]!));
        fire.add(m);flames.push(m);
      }
      fire.visible = false;
      head.add(fire);

      head.position.set(0, 2.2, 0);
      inner.add(hoop, hole, head);
      g.add(inner);
      return {
        object: g,
        update: (zn, time) => {
          const k = Math.max(0, Math.min(1, zn.life / 0.4, (zn.dur - zn.life) / 0.3));
          // Zone.life é tempo restante; invertemos para obter progresso 0 → 1.
          const elapsed = zn.dur - zn.life;

          inner.scale.setScalar(0.01 + k);
          hoop.rotation.z = time * 2;
          outer.rotation.z=-time*1.5;runes.rotation.z=time*.9;
          sparks.forEach((m,i)=>{const a=time*(1+i%3*.3)+i*Math.PI/12;const r=2.5+Math.sin(time*4+i)*.4;m.position.set(Math.cos(a)*r,Math.sin(a)*r,.1+Math.sin(time*3+i)*.3);});

          // Recua, dá o bote e depois cospe fogo.
          const back = elapsed < .28 ? Math.sin(Math.min(1,elapsed/.28)*Math.PI/2) : 0;
          const bite = elapsed >= .28 && elapsed < .65 ? Math.sin((elapsed-.28)/.37*Math.PI) : 0;
          const breath = elapsed >= .9 && zn.life > .12;
          const pulse=breath?Math.max(0,1-((elapsed-.9)%.45)/.32):0;

          head.position.z = 1.4 * k - back * 0.6 + bite * 1.3 + Math.sin(time * 5) * 0.1;
          head.position.y = 2.2 + Math.sin(time * 3) * 0.12 + back * 0.35;
          head.rotation.x = -back * 0.25 + (breath ? 0.12 : 0);

          jaw.rotation.x = breath
            ? 0.45 + pulse*.35 + Math.sin(time * 30) * 0.05
            : elapsed >= .45 && elapsed < .58 ? 0.02 : 0.2 + back * 0.5 + bite * 0.6;

          neck.forEach((seg, i) => {
            seg.position.x = Math.sin(time * 4 - i * 0.9) * 0.08 * (i + 1);
          });

          fire.visible = breath;
          fire.children.slice(0,4).forEach((c, i) => {
            c.position.x = Math.sin(time * 22 + i * 2) * 0.06 * i;
            c.rotation.z = time * (6 + i);
          });
          flames.forEach((m,i)=>{const q=(elapsed*3+i/20)%1;const a=i*2.4+time*8;const spread=.12+q*.65;m.position.set(Math.cos(a)*spread,Math.sin(a)*spread,q*4.4);m.scale.setScalar((.12+q*.35)*(0.4+pulse*.6));});
          fire.scale.z = .65+pulse*.6;
          fire.scale.x=fire.scale.y=.65+pulse*.4;
        },
      };
    },
    meteor: (z) => {
      // A ring on the ground that closes as the rock comes down from the sky.
      const g = new THREE.Group();
      const mark = new THREE.Mesh(fx.geo.hoop, fx.glow(0xff7a1a));
      mark.rotation.x = -Math.PI / 2;
      mark.position.y = 0.1;
      const radius = z.radius + .2; // blast extends beyond the simulation's marker
      mark.scale.setScalar(radius);
      const aim = new THREE.Mesh(fx.geo.hoop, fx.solid(0xffc65a, 1.6));
      aim.rotation.x = -Math.PI / 2;
      aim.position.y = .12;
      const rock = new THREE.Group();
      const core = new THREE.Mesh(fx.geo.sphere, fx.solid(0xfb5a12,1.3));
      core.scale.setScalar(.79);
      for(let i=0;i<3;i++){
        const chunk=fx.part(fx.solid(0x372037,1),1.62,.87,1.11);
        chunk.rotation.set(i*1.17,i*.75,i*.86);
        core.add(chunk);
      }
      const flame=new THREE.Mesh(fx.geo.spike,fx.glow(0xff7a16));
      flame.scale.set(1.49,4.6,1.49);
      flame.position.y=2.35;
      const ember=new THREE.Mesh(fx.geo.spike,fx.solid(0xffca68,1.6));
      ember.scale.set(1.1,3.4,1.1);
      ember.position.y=1.96;
      rock.add(core,flame,ember);
      rock.rotation.z=-Math.atan2(6,34);
      g.add(mark,aim,rock);
      return {
        object:g,
        update(zn,time) {
          const k=Math.min(1,(zn.dur-zn.life)/zn.interval);
          aim.scale.setScalar(Math.max(.05,radius*(1-k)));
          rock.visible=aim.visible=mark.visible=k<1;
          rock.position.set((1-k)*6,.8+(1-k)*34,0);
          core.rotation.set(time*3,time*2,0);
          flame.scale.y=4.6+.35*Math.sin(time*26);
        },
      };
    },
    goldmark: (z) => {
      // A golden target on the ground, then a great arrow straight down from the sky.
      const g = new THREE.Group();
      const mark = new THREE.Mesh(fx.geo.hoop, fx.glow(0xfbbf24));
      mark.rotation.x = -Math.PI / 2;
      mark.position.y = 0.1;
      mark.scale.setScalar(z.radius);
      const aim = new THREE.Mesh(fx.geo.hoop, fx.solid(0xfbbf24, 2.4));
      aim.rotation.x = -Math.PI / 2;
      aim.position.y = 0.12;
      const cross = new THREE.Group();
      cross.add(
        fx.part(fx.solid(0xfbbf24, 2), 0.08, 0.02, 1.6, 0, 0.11, 0),
        fx.part(fx.solid(0xfbbf24, 2), 1.6, 0.02, 0.08, 0, 0.11, 0),
      );
      cross.scale.setScalar(z.radius * 0.6);
      const arrow = new THREE.Group();
      arrow.add(
        fx.part(fx.solid(0xfde68a, 2.6), 0.22, 6, 0.22, 0, 3, 0),
        fx.part(fx.solid(0xfbbf24, 2.2), 0.7, 0.9, 0.7, 0, 0.2, 0),
        fx.part(fx.glow(0xfbbf24), 0.9, 9, 0.9, 0, 5, 0),
      );
      for (const r of [0, Math.PI / 2]) {
        const fin = fx.part(fx.solid(0xffffff, 2), 0.9, 1.1, 0.06, 0, 5.8, 0);
        fin.rotation.y = r;
        arrow.add(fin);
      }
      g.add(mark, aim, cross, arrow);
      return {
        object: g,
        update: (zn, time) => {
          const k = Math.min(1, (zn.dur - zn.life) / zn.interval);
          aim.scale.setScalar(Math.max(0.05, zn.radius * (1 - k)));
          // The arrow only shows on the last stretch: it falls fast.
          const fall = Math.min(1, Math.max(0, (k - 0.7) / 0.3));
          arrow.visible = k > 0.7;
          arrow.position.y = (1 - fall) * 40;
          mark.rotation.z = time * 1.5;
          cross.rotation.y = -time;
        },
      };
    },
    rift: () => {
      // An upright tear in the air with a blade of moonlight coming through.
      const g = new THREE.Group();
      const inner = new THREE.Group();
      inner.position.y = 1.6;
      const hoop = new THREE.Mesh(fx.geo.hoop, fx.glow(0x60a5fa));
      hoop.scale.set(1.1, 1.9, 1);
      const hole = new THREE.Mesh(fx.geo.disc, fx.solid(0x030712, 1));
      hole.scale.set(0.9, 1.6, 1);
      hole.position.z = -0.04;
      const sword = fx.part(fx.solid(0x93c5fd, 2.4), 0.12, 0.4, 2.2, 0, 0, 0.6);
      const glyphs=compass(1.03,0xb2f6ff);
      glyphs.position.z=.06;
      const dial=new THREE.Group();
      dial.scale.y=1.68;
      dial.add(glyphs);
      sword.add(fx.part(fx.solid(0x152966,1),.131,.24,2.12));
      inner.add(hoop,hole,sword,dial);
      g.add(inner);
      return {
        object: g,
        update: (zn, time) => {
          const k = Math.min(1, zn.life / 0.25, (zn.dur - zn.life) / 0.2);
          inner.scale.setScalar(0.01 + k);
          glyphs.rotation.z=time*2;
          hoop.rotation.z = Math.sin(time * 6) * 0.1;
          sword.position.z = -1 + Math.min(1, (zn.dur - zn.life) / 0.5) * 2.2;
        },
      };
    },
    riftmark: (z) => {
      const g = new THREE.Group();
      const outer = new THREE.Mesh(fx.geo.hoop, fx.glow(0x60a5fa));
      outer.rotation.x = -Math.PI / 2;
      outer.position.y = 0.1;
      const radius=z.radius+.2;
      outer.scale.setScalar(radius);
      const glyphs=compass(radius*.88,0xafe8ff);
      glyphs.rotation.x=-Math.PI/2;
      glyphs.position.y=.16;
      g.add(glyphs);
      const hole = new THREE.Mesh(fx.geo.disc, fx.solid(0x030712, 1));
      hole.rotation.x = -Math.PI / 2;
      hole.position.y = 0.09;
      const inner = new THREE.Mesh(fx.geo.hoop, fx.solid(0x93c5fd, 2.2));
      inner.rotation.x = -Math.PI / 2;
      inner.position.y = 0.13;
      g.add(outer, hole, inner);
      return {
        object: g,
        update: (zn, time) => {
          const k = 1 - zn.life / zn.dur;
          hole.scale.setScalar(Math.max(0.05, radius * 0.8 * k));
          inner.scale.setScalar(Math.max(0.05, radius * (1 - k)));
          glyphs.rotation.z = time * (1.5+k);
        },
      };
    },
    skyportal: (z) => {
      // A great portal high above; only a faint ring shows where it rains.
      const g = new THREE.Group();
      const edge = new THREE.Mesh(fx.geo.hoop, fx.glow(0x60a5fa));
      edge.rotation.x = -Math.PI / 2;
      edge.position.y = 0.08;
      edge.scale.setScalar(z.radius);
      const sky = new THREE.Group();
      sky.position.y = 30;
      const rim = new THREE.Mesh(fx.geo.hoop, fx.solid(0x60a5fa, 2.4));
      rim.rotation.x = Math.PI / 2;
      rim.scale.setScalar(z.radius * 1.25);
      const hole = new THREE.Mesh(fx.geo.disc, fx.solid(0x030712, 1));
      hole.rotation.x = Math.PI / 2;
      hole.position.y = 0.2;
      hole.scale.setScalar(z.radius * 1.05);
      const core = new THREE.Mesh(fx.geo.disc, fx.solid(0xff7a1a, 1.6));
      core.rotation.x = Math.PI / 2;
      core.position.y = 0.1;
      core.scale.setScalar(z.radius * 0.4);
      const orbit=compass(z.radius*.88,0xc2eaff);
      orbit.rotation.x=-Math.PI/2;
      orbit.position.y=.135;
      g.add(orbit);
      const vortex = new THREE.Mesh(fx.geo.hoop,fx.glow(0x9d66ff));
      vortex.rotation.x=Math.PI/2;
      vortex.scale.setScalar(z.radius*.72);
      sky.add(rim,hole,core,vortex);
      g.add(edge, sky);
      return {
        object: g,
        update: (zn, time) => {
          const k = Math.min(1, zn.life / 0.6, (zn.dur - zn.life) / 0.6);
          sky.scale.setScalar(0.01 + k);
          rim.rotation.z = time * 0.8;
          orbit.rotation.z=-time*.43;
          orbit.scale.setScalar(k);
          vortex.rotation.y=.18*Math.sin(time*3);
          core.scale.setScalar(zn.radius * (0.35 + Math.sin(time * 4) * 0.06));
        },
      };
    },
    firepillar: (z) => {
      // A mark that glows, then a column of fire.
      const g = new THREE.Group();
      const mark = new THREE.Mesh(fx.geo.hoop, fx.glow(0xff652d));
      mark.rotation.x = -Math.PI / 2;
      mark.position.y = 0.1;
      mark.scale.setScalar(z.radius);
      const fill = new THREE.Mesh(fx.geo.disc, fx.solid(0xff652d, 1.6));
      fill.rotation.x = -Math.PI / 2;
      fill.position.y = 0.11;
      const column = new THREE.Group();
      const outer = new THREE.Mesh(fx.geo.funnel, fx.flame(0xff7a1a));
      outer.scale.set(z.radius * 0.8, 9, z.radius * 0.8);
      outer.position.y = 4.5;
      const inner = new THREE.Mesh(fx.geo.funnel, fx.flame(0xffc233));
      inner.scale.set(z.radius * 0.45, 10, z.radius * 0.45);
      inner.position.y = 5;
      column.add(outer, inner);
      g.add(mark, fill, column);
      return {
        object: g,
        update: (zn, time) => {
          const age = zn.dur - zn.life;
          const k = Math.min(1, age / zn.interval);
          fill.scale.setScalar(Math.max(0.05, zn.radius * k));
          fill.visible = k < 1;
          column.visible = k >= 1;
          column.scale.set(
            1,
            Math.max(0.05, Math.min(1, (age - zn.interval) / 0.12)) * Math.min(1, zn.life / 0.2 + 0.05),
            1,
          );
          outer.rotation.y = time * 8;
          inner.rotation.y = -time * 11;
          mark.rotation.z = time * 2;
        },
      };
    },
    "fire-ant-nest": () => {
      const g = new THREE.Group();
      const shell = new THREE.Mesh(fx.geo.sphere, fx.shared.hide);
      shell.scale.set(0.55, 0.75, 0.55);
      shell.position.y = 0.7;
      const ring = new THREE.Mesh(fx.geo.hoop, fx.glow(0xef4444));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.09;
      ring.scale.setScalar(1.3);
      const crack = fx.part(fx.solid(0xffb347, 2.6), 0.06, 0.5, 0.06, 0, 0.8, 0.5);
      g.add(shell, ring, crack);
      return {
        object: g,
        update: (zn, time) => {
          const k = 1 - zn.life / zn.dur;
          // It rocks harder and harder until it hatches.
          shell.rotation.z = Math.sin(time * (10 + k * 30)) * (0.05 + k * 0.25);
          shell.scale.set(0.55 + k * 0.15, 0.75 + k * 0.2, 0.55 + k * 0.15);
          crack.scale.y = 0.1 + k * 0.9;
          ring.rotation.z = time * 2;
        },
      };
    },
    blackmine: (z) => {
      const g = new THREE.Group();
      const mat = fx.haze(0x12001f, 0.55);
      const disc = new THREE.Mesh(fx.geo.disc, mat);
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = 0.07;
      disc.scale.setScalar(z.radius * 0.8);
      const rune = new THREE.Mesh(fx.geo.hoop, fx.glow(0x9333ea));
      rune.rotation.x = -Math.PI / 2;
      rune.position.y = 0.1;
      rune.scale.setScalar(z.radius * 0.8);
      g.add(disc, rune);
      const outer=new THREE.Mesh(fx.geo.hoop,fx.glow(0xc084fc));outer.rotation.x=-Math.PI/2;outer.position.y=.12;outer.scale.setScalar(z.radius);g.add(outer);
      const glyphs=compass(z.radius*.83,0xc084fc);glyphs.rotation.x=-Math.PI/2;glyphs.position.y=.15;g.add(glyphs);
      const flames: THREE.Mesh[] = [];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const flame = fx.part(
          i % 2 ? fx.solid(0x9333ea, 1.6) : fx.solid(0x15091c, 1),
          0.16,
          0.5,
          0.16,
          Math.sin(a) * z.radius * 0.45,
          0.25,
          Math.cos(a) * z.radius * 0.45,
        );
        g.add(flame);
        flames.push(flame);
      }
      return {
        object: g,
        update: (zn, time) => {
          const armed = zn.dur - zn.life >= 0.6;
          mat.opacity = armed ? 0.55 : 0.2;
          glyphs.rotation.z=-time*(armed?1:4);outer.scale.setScalar(zn.radius*(.95+.05*Math.sin(time*8)));
          rune.rotation.z = time * (armed ? 1.2 : 6);
          for (let i = 0; i < flames.length; i++) {
            const fl = flames[i];
            if (!fl) continue;
            fl.scale.y = armed ? 0.25 + Math.abs(Math.sin(time * 7 + i * 1.3)) * 0.5 : 0.05;
            fl.position.y = fl.scale.y / 2;
          }
        },
      };
    },
    hairpillar: () => {
      const g = new THREE.Group();
      const strands: THREE.Mesh[] = [];
      const hairMat = fx.solid(0x0c0810, 1);
      const sheen = fx.solid(0x7c3aed, 1.5);
      const coils:THREE.Mesh[]=[];
      for(let i=0;i<3;i++){const m=new THREE.Mesh(fx.geo.hoop,fx.glow(0x9333ea));m.rotation.x=Math.PI/2;g.add(m);coils.push(m);}
      for (let i = 0; i < 15; i++) {
        const a = (i / 15) * Math.PI * 2;
        const r = i === 0 ? 0 : 0.55;
        const strand = fx.part(
          i % 2 === 0 ? sheen : hairMat,
          i % 2 === 0 ? 0.16 : 0.5,
          4.5,
          i % 2 === 0 ? 0.16 : 0.5,
          Math.sin(a) * r * (i % 2 === 0 ? 1.25 : 1),
          2.25,
          Math.cos(a) * r * (i % 2 === 0 ? 1.25 : 1),
        );
        strand.rotation.y = a;
        g.add(strand);
        strands.push(strand);
      }
      return {
        object: g,
        update: (zn, time) => {
          const rise = Math.min(1, (zn.dur - zn.life) / 0.12, zn.life / 0.4);
          for (let i = 0; i < strands.length; i++) {
            const st = strands[i];
            if (!st) continue;
            st.scale.y = (4.6 - (i % 3) * 0.5) * rise + 0.01;
            st.position.y = st.scale.y / 2;
            st.rotation.z = Math.sin(time * 3 + i) * 0.04;
          }
          coils.forEach((m,i)=>{m.position.y=(.4+i*1.4)*rise;m.scale.setScalar((.9-i*.12)*rise);m.rotation.z=time*2+i;});
          g.rotation.y = time * 0.6;
        },
      };
    },
  
  };
}
