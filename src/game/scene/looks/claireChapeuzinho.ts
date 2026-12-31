import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { claireLook } from "./claire";

const SKIN = 0xf8e0d6, RED = 0xb3121f, FUR = 0x6e635b, FUR_DARK = 0x453e39;

export const claireChapeuzinhoLook: LookDef = {
  frame: "slender",
  scale: 0.8,
  skin: SKIN,
  torso: 0xf4efe6,
  arms: SKIN,
  legs: 0xf4efe6,
  face(ctx, s) {
    claireLook.face(ctx, s);
    // Tapa-olho no olho direito da personagem, com a tira atravessando o rosto.
    ctx.strokeStyle = "#141014";
    ctx.lineWidth = s * 0.045;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.56);
    ctx.lineTo(s, s * 0.27);
    ctx.stroke();
    ctx.fillStyle = "#141014";
    ctx.beginPath();
    ctx.ellipse(s * 0.3, s * 0.48, s * 0.14, s * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
  },
  chest(ctx, s) {
    ctx.fillStyle = "#f4efe6";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#2a1c1c";
    ctx.fillRect(0, s * 0.45, s, s * 0.55);
    ctx.strokeStyle = "#b3121f";
    ctx.lineWidth = s * 0.025;
    ctx.beginPath();
    for (let y = 0.5; y < 0.9; y += 0.13) {
      ctx.moveTo(s * 0.4, s * y);
      ctx.lineTo(s * 0.6, s * (y + 0.1));
      ctx.moveTo(s * 0.6, s * y);
      ctx.lineTo(s * 0.4, s * (y + 0.1));
    }
    ctx.stroke();
  },
  build(rig) {
    const red = plastic(RED), dark = plastic(0x7a0a15), white = plastic(0xf4efe6);
    const hairMat = plastic(0xc31f35), leather = plastic(0x3a2418);
    const fur = plastic(FUR), furDark = plastic(FUR_DARK), black = plastic(0x151112);
    const bone = plastic(0xfff6e6);
    const eye = new THREE.MeshStandardMaterial({ color: 0x403000, emissive: 0xffc400, emissiveIntensity: 2 });
    const group = (parent: THREE.Object3D, x = 0, y = 0, z = 0) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      parent.add(g);
      return g;
    };
    const cone = (p: THREE.Object3D, r: number, h: number, m: THREE.Material,
      x: number, y: number, z: number, rz = 0, rx = 0) => {
      const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), m);
      c.position.set(x, y, z);
      c.rotation.set(rx, 0, rz);
      p.add(c);
      return c;
    };

    // Franja e capuz vermelho.
    const hood = group(rig.head);
    const fringe = box(0.4, 0.13, 0.07, hairMat, -0.05, 0.56, 0.265);
    fringe.rotation.z = 0.22;
    hood.add(fringe,
      box(0.7, 0.12, 0.66, red, 0, 0.7, -0.03),
      box(0.46, 0.1, 0.46, red, 0, 0.8, -0.08),
      box(0.7, 0.66, 0.12, red, 0, 0.34, -0.33));
    for (const s of [-1, 1])
      hood.add(box(0.1, 0.66, 0.6, red, s * 0.34, 0.34, -0.04), box(0.07, 0.5, 0.08, hairMat, s * 0.26, 0.26, 0.24));
    cone(hood, 0.2, 0.36, red, 0, 0.62, -0.46, 0, -2.1);

    // Capa, saia, cinto e botas.
    const cape = group(rig.body, 0, 2.05, -0.34);
    cape.add(box(0.9, 0.7, 0.07, red, 0, -0.35, 0), box(1.08, 0.72, 0.07, dark, 0, -1.02, -0.03));
    rig.body.add(box(0.75, 0.1, 0.55, red, 0, 2.02, 0), box(0.12, 0.12, 0.06, plastic(0xe6c25a), 0, 1.98, 0.3));
    const skirt = group(rig.body);
    skirt.add(box(0.9, 0.22, 0.6, red, 0, 1.08, 0), box(1.06, 0.26, 0.72, dark, 0, 0.86, 0), box(1.1, 0.06, 0.76, white, 0, 0.71, 0));
    for (const arm of [rig.armL, rig.armR]) arm.add(box(0.38, 0.3, 0.38, white, 0, -0.1, 0));
    for (const leg of [rig.legL, rig.legR])
      leg.add(box(0.44, 0.42, 0.48, leather, 0, -0.86, 0.02), box(0.47, 0.08, 0.5, black, 0, -0.66, 0.02));

    // Cesta na mão (só na forma humana).
    const basket = group(rig.handL, 0, -0.2, 0.08);
    basket.add(box(0.34, 0.2, 0.26, plastic(0x9a6a35)), box(0.3, 0.07, 0.22, red, 0, 0.12, 0),
      box(0.04, 0.2, 0.04, leather, -0.13, 0.19, 0), box(0.04, 0.2, 0.04, leather, 0.13, 0.19, 0),
      box(0.3, 0.04, 0.04, leather, 0, 0.29, 0));

    // Cabeça de lobisomem com focinho, orelhas e presas.
    const wolfHead = group(rig.head);
    wolfHead.add(
      box(0.66, 0.66, 0.62, fur, 0, 0.34, 0.01),
      box(0.34, 0.2, 0.4, fur, 0, 0.25, 0.46),
      box(0.3, 0.09, 0.34, furDark, 0, 0.07, 0.42),
      box(0.15, 0.1, 0.09, black, 0, 0.32, 0.69),
      box(0.14, 0.05, 0.03, eye, -0.16, 0.45, 0.33),
      box(0.17, 0.15, 0.03, black, 0.16, 0.45, 0.33),
      box(0.68, 0.05, 0.02, black, 0, 0.53, 0.33));
    for (const s of [-1, 1]) {
      cone(wolfHead, 0.15, 0.4, fur, s * 0.22, 0.84, -0.04, -s * 0.25);
      cone(wolfHead, 0.07, 0.24, furDark, s * 0.22, 0.81, 0.05, -s * 0.25);
      cone(wolfHead, 0.15, 0.4, furDark, s * 0.41, 0.2, -0.02, -s * 2);
      cone(wolfHead, 0.035, 0.13, bone, s * 0.11, 0.11, 0.62, Math.PI);
      cone(wolfHead, 0.025, 0.09, bone, s * 0.06, 0.14, 0.58);
    }

    // Garras, pelagem e cauda.
    const extras: THREE.Group[] = [wolfHead];
    for (const [side, hand, arm] of [[1, rig.handL, rig.armL], [-1, rig.handR, rig.armR]] as const) {
      const paw = group(hand);
      paw.add(box(0.34, 0.24, 0.36, furDark, 0, -0.04, 0));
      for (let i = 0; i < 4; i++) cone(paw, 0.04, 0.3, bone, side * 0.03, -0.3, -0.12 + i * 0.08, Math.PI);
      const tufts = group(arm);
      for (let i = 0; i < 4; i++) cone(tufts, 0.11, 0.3, fur, side * 0.17, -0.7 + i * 0.18, -0.04, -side * 2.4);
      extras.push(paw, tufts);
    }
    const chestFur = group(rig.body);
    chestFur.add(box(0.86, 0.8, 0.54, fur, 0, 1.6, 0));
    for (let i = 0; i < 5; i++) cone(chestFur, 0.12, 0.3, furDark, -0.3 + i * 0.15, 1.82, 0.28, Math.PI);
    const tail = group(rig.body, 0, 1.0, -0.3);
    for (let i = 0; i < 4; i++) {
      const seg = box(0.2 + (i === 2 ? 0.08 : i * 0.02), 0.2 + (i === 2 ? 0.08 : 0), 0.3, i === 3 ? furDark : fur, 0, -i * 0.08, -0.2 - i * 0.23);
      seg.rotation.x = -0.35;
      tail.add(seg);
    }
    extras.push(chestFur, tail);

    const skinBase = new THREE.Color(SKIN), furColor = new THREE.Color(FUR);
    let mix = 0, small = 0;

    return (f, time, dt) => {
      const wolf = f.statuses.some((st) => st.kind === "wolf");
      const child = f.statuses.some((st) => st.kind === "child");
      mix += ((wolf ? 1 : 0) - mix) * (1 - Math.exp(-9 * dt));
      small += ((child ? 1 : 0) - small) * (1 - Math.exp(-10 * dt));
      const ult = mix > 0.05;

      for (const g of extras) {
        g.visible = ult;
        g.scale.setScalar(Math.max(0.001, mix));
      }
      hood.visible = skirt.visible = !ult;
      basket.visible = mix < 0.25;
      cape.rotation.x = 0.1 + f.speedNow * 0.06 + Math.sin(time * 2.4) * 0.05;
      tail.rotation.y = Math.sin(time * 3.5) * 0.3;

      rig.grow = (1 + mix * 0.8) * (1 - small * 0.42);
      rig.head.scale.setScalar(1 + small * 0.35);
      rig.torso.scale.set(1 + mix * 0.3, 1 + mix * 0.06, 1 + mix * 0.22);
      rig.armL.scale.set(1 + mix * 0.4, 1 + mix * 0.18, 1 + mix * 0.4);
      rig.armR.scale.copy(rig.armL.scale);

      for (const m of rig.skinMats) {
        if (m.map) m.color.setHex(0xffffff).lerp(furColor, mix);
        else m.color.copy(skinBase).lerp(furColor, mix);
      }
    };
  },
};
