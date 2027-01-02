import * as THREE from "three";
import { box, canvasTexture, plastic, type LookDef } from "../rig";
import { claireLook } from "./claire";

const SKIN = 0xf8e0d6;
const RED = 0x96102c;
const RED_BRIGHT = 0xbf1935;
const RED_DARK = 0x550c22;
const CREAM = 0xf7f2e8;
const CREAM_SHADOW = 0xdfd5c2;
const GOLD = 0xe6c25a;
const LEATHER = 0x67371f;
const LEATHER_DARK = 0x341b18;
const FUR = 0x494252;
const FUR_DARK = 0x241e2e;

// Painted on the existing panels so the outfit keeps Claire's rig.
function embroidery(moon: boolean) {
  const map = canvasTexture(256, (ctx, n) => {
    const velvet = ctx.createLinearGradient(0,0,n,0);
    for (const [i, color] of ["#650820","#b91836","#84102c","#c51c36","#650820"].entries())
      velvet.addColorStop(i / 4, color);
    ctx.fillStyle = velvet;
    ctx.fillRect(0,0,n,n);
    ctx.strokeStyle = "#ffc56d";
    ctx.lineWidth = moon ? 4 : 8;
    ctx.setLineDash([9,5]);
    ctx.strokeRect(13,10,230,236);
    ctx.setLineDash([]);
    ctx.fillStyle = "#ffcf78";
    if (moon) {
      ctx.beginPath();
      ctx.arc(128,124,76,0,Math.PI*2);
      ctx.fill();
      ctx.fillStyle = velvet;
      ctx.beginPath();
      ctx.arc(153,102,65,0,Math.PI*2);
      ctx.fill();
    }
    for (const y of moon ? [119] : [52,128,204]) {
      const x = moon ? 160 : 128;
      const w = moon ? 16 : 54;
      ctx.beginPath();
      ctx.moveTo(x,y-27); ctx.lineTo(x+w,y); ctx.lineTo(x,y+27);
      ctx.lineTo(x-w,y); ctx.closePath(); ctx.stroke();
    }
    for (let i=0;i<35;i++) {
      ctx.fillStyle = i%2 ? "#4c0c22" : "#e25448";
      ctx.fillRect((i*73)%n,n-1-(i*29)%24,3,5+i%10);
    }
  });
  return plastic(0xffffff,{map});
}

export const claireChapeuzinhoLook: LookDef = {
  frame: "slender",
  scale: 0.8,
  skin: SKIN,
  torso: CREAM,
  arms: CREAM,
  legs: CREAM,

  face(ctx, s) {
    claireLook.face(ctx, s);
  },

  chest(ctx, s) {
    ctx.fillStyle = "#f7f2e8";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#dfd5c2";
    ctx.fillRect(s * 0.42, s * 0.14, s * 0.04, s * 0.86);
    ctx.fillRect(s * 0.54, s * 0.14, s * 0.04, s * 0.86);
    ctx.fillStyle = "#f8e0d6";
    ctx.beginPath();
    ctx.moveTo(s * 0.34, 0);
    ctx.quadraticCurveTo(s * 0.5, s * 0.18, s * 0.66, 0);
    ctx.fill();
    ctx.fillStyle = "#b3121f";
    ctx.fillRect(s * 0.44, s * 0.24, s * 0.12, s * 0.64);
    ctx.strokeStyle = "#f7f2e8";
    ctx.lineWidth = s * 0.028;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const y = s * (0.32 + i * 0.14);
      ctx.moveTo(s * 0.42, y);
      ctx.lineTo(s * 0.58, y + s * 0.08);
      ctx.moveTo(s * 0.58, y);
      ctx.lineTo(s * 0.42, y + s * 0.08);
    }
    ctx.stroke();
    ctx.fillStyle = "#b3121f";
    ctx.fillRect(0, 0, s * 0.22, s);
    ctx.fillRect(s * 0.78, 0, s * 0.22, s);
    ctx.fillStyle = "#e6c25a";
    ctx.fillRect(s * 0.20, 0, s * 0.03, s);
    ctx.fillRect(s * 0.77, 0, s * 0.03, s);
    ctx.fillStyle = "#8f0d18";
    ctx.fillRect(s * 0.42, s * 0.12, s * 0.16, s * 0.07);
    ctx.fillStyle = "#c91827";
    ctx.fillRect(s * 0.44, s * 0.10, s * 0.05, s * 0.10);
    ctx.fillRect(s * 0.51, s * 0.10, s * 0.05, s * 0.10);
    ctx.fillStyle = "#8f0d18";
    ctx.fillRect(0, s * 0.86, s, s * 0.14);
    ctx.fillStyle = "#e6c25a";
    ctx.fillRect(s * 0.44, s * 0.87, s * 0.12, s * 0.12);
  },

  sleeve(ctx, s) {
    ctx.fillStyle = "#f7f2e8";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#b3121f";
    ctx.fillRect(0, 0, s, s * 0.36);
    ctx.fillStyle = "#e6c25a";
    ctx.fillRect(0, s * 0.34, s, s * 0.05);
    ctx.fillStyle = "#dfd5c2";
    ctx.fillRect(0, s * 0.72, s, s * 0.08);
  },

  build(rig) {
    const braid = embroidery(false);
    const moon = embroidery(true);
    const red = plastic(RED, { roughness: 0.82 });
    const redBright = plastic(RED_BRIGHT, { roughness: 0.8 });
    const redDark = plastic(RED_DARK, { roughness: 0.88 });
    const cream = plastic(CREAM, { roughness: 0.88 });
    const creamShadow = plastic(CREAM_SHADOW, { roughness: 0.9 });
    const gold = plastic(GOLD, { metalness: 0.72, roughness: 0.28 });
    const hairMat = plastic(0xc31f35, { roughness: 0.85 });
    const leather = plastic(LEATHER, { roughness: 0.85 });
    const leatherDark = plastic(LEATHER_DARK, { roughness: 0.9 });
    const fur = plastic(FUR, { map: canvasTexture(128, (ctx,n) => {
      ctx.fillStyle = "#faf5ff";
      ctx.fillRect(0,0,n,n);
      for (let i=0; i<190; i++) {
        ctx.fillStyle = i%2 ? "#c1adbc" : "#dfd7ef";
        ctx.fillRect(i*47%n,i*31%n,3,6+i%12);
      }
    }) });
    const furDark = plastic(FUR_DARK, { roughness: 0.92 });
    const black = plastic(0x151112, { roughness: 0.9 });
    const bone = plastic(0xfff6e6);

    const eye = new THREE.MeshStandardMaterial({
      color: 0x403000,
      emissive: 0xff7900,
      emissiveIntensity: 2,
    });

    const group = (parent: THREE.Object3D, x = 0, y = 0, z = 0) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      parent.add(g);
      return g;
    };

    const cone = (
      p: THREE.Object3D,
      r: number,
      h: number,
      m: THREE.Material,
      x: number,
      y: number,
      z: number,
      rz = 0,
      rx = 0
    ) => {
      const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), m);
      c.position.set(x, y, z);
      c.rotation.set(rx, 0, rz);
      p.add(c);
      return c;
    };

    // Capuz vermelho amplo, com forro creme e detalhes dourados.
    const hood = group(rig.head);
    hood.add(
      box(0.84, 0.14, 0.82, red, 0, 0.76, -0.02),
      box(0.68, 0.16, 0.72, redBright, 0, 0.87, -0.06),
      box(0.82, 0.70, 0.18, red, 0, 0.34, -0.37)
    );

    for (const s of [-1, 1]) {
      hood.add(
        box(0.14, 0.68, 0.66, red, s * 0.39, 0.34, -0.04),
        box(0.18, 0.56, 0.34, redBright, s * 0.43, 0.30, -0.16),
        box(0.06, 0.60, 0.12, cream, s * 0.31, 0.34, 0.27),
        box(0.12, 0.08, 0.14, gold, s * 0.30, 0.64, 0.28)
      );
    }

    hood.add(box(0.52, 0.07, 0.12, cream, 0, 0.67, 0.28));
    hood.add(
      box(0.28, 0.22, 0.28, redDark, 0, 0.84, -0.40),
      box(0.18, 0.18, 0.22, redDark, 0, 0.94, -0.54)
    );
    cone(hood, 0.16, 0.34, red, 0, 0.76, -0.64, 0, -2.15);

    const fringe = box(0.42, 0.13, 0.08, hairMat, -0.06, 0.57, 0.28);
    fringe.rotation.z = 0.20;
    hood.add(fringe);
    for (const s of [-1, 1]) {
      hood.add(box(0.08, 0.42, 0.09, hairMat, s * 0.25, 0.26, 0.26));
    }

    hood.add(
      box(0.14, 0.08, 0.08, redDark, 0, 0.06, 0.31),
      box(0.06, 0.24, 0.05, red, -0.08, -0.05, 0.31),
      box(0.06, 0.24, 0.05, red, 0.08, -0.05, 0.31)
    );

    // Vestido creme com corset vermelho e amarração frontal.
    rig.body.add(box(0.60, 0.76, 0.52, cream, 0, 1.56, 0.02));
    rig.body.add(box(0.18, 0.56, 0.05, red, 0, 1.52, 0.28));
    for (let i = 0; i < 4; i++) {
      const y = 1.68 - i * 0.12;
      const l1 = box(0.18, 0.035, 0.06, cream, 0, y, 0.29);
      l1.rotation.z = 0.35;
      const l2 = box(0.18, 0.035, 0.06, cream, 0, y, 0.29);
      l2.rotation.z = -0.35;
      rig.body.add(l1, l2);
    }

    rig.body.add(
      box(0.20, 0.09, 0.07, redDark, 0, 1.90, 0.28),
      box(0.08, 0.12, 0.07, red, -0.07, 1.90, 0.29),
      box(0.08, 0.12, 0.07, red, 0.07, 1.90, 0.29)
    );
    rig.body.add(box(0.88, 0.14, 0.56, redDark, 0, 1.10, 0.02));
    rig.body.add(box(0.16, 0.16, 0.58, gold, 0, 1.10, 0.03));
    rig.body.add(
      box(0.08, 0.28, 0.06, red, 0.06, 0.94, 0.31),
      box(0.10, 0.10, 0.07, gold, 0.06, 0.78, 0.31)
    );

    const skirt = group(rig.body);
    skirt.add(
      box(0.86, 0.28, 0.60, cream, 0, 1.02, 0.02),
      box(1.02, 0.34, 0.70, creamShadow, 0, 0.80, 0.02),
      box(1.12, 0.24, 0.78, cream, 0, 0.58, 0.02),
      box(1.16, 0.07, 0.80, gold, 0, 0.46, 0.02)
    );
    for (const x of [-0.36, -0.12, 0.12, 0.36]) {
      skirt.add(box(0.14, 0.56, 0.78, creamShadow, x, 0.74, 0.03));
    }

    // Manto vermelho em painéis frontais e capa traseira.
    for (const side of [-1, 1]) {
      rig.body.add(box(0.28, 0.26, 0.62, red, side * 0.38, 1.92, 0.01));
      rig.body.add(box(0.30, 0.07, 0.64, gold, side * 0.39, 1.78, 0.01));
      const frontPanel = box(0.22, 1.04, 0.58, [red,red,red,red,braid,red], side * 0.43, 1.26, 0.06);
      frontPanel.rotation.z = side * 0.04;
      rig.body.add(frontPanel);
      rig.body.add(box(0.035, 1.02, 0.60, gold, side * 0.31, 1.26, 0.07));
    }

    rig.body.add(
      box(0.12, 0.12, 0.08, gold, 0, 1.96, 0.30),
      box(0.10, 0.10, 0.09, redBright, 0, 1.96, 0.31)
    );

    for (const arm of [rig.armL, rig.armR]) {
      arm.add(
        box(0.54, 0.24, 0.56, red, 0, 0.04, 0),
        box(0.56, 0.06, 0.58, gold, 0, -0.09, 0),
        box(0.44, 0.32, 0.44, cream, 0, -0.22, 0),
        box(0.46, 0.06, 0.46, creamShadow, 0, -0.36, 0)
      );
    }

    const cape = group(rig.body, 0, 2.04, -0.35);
    cape.add(
      box(1.08, 0.62, 0.08, red, 0, -0.26, 0),
      box(1.28, 0.72, 0.08, [redBright,redBright,redBright,redBright,redBright,moon], 0, -0.86, -0.04),
      box(1.36, 0.42, 0.08, redDark, 0, -1.38, -0.06),
      box(0.84, 0.96, 0.04, cream, 0, -0.78, 0.04)
    );
    for (const side of [-1, 1]) {
      const wing = box(0.32, 1.32, 0.07, red, side * 0.56, -0.80, -0.02);
      wing.rotation.z = side * -0.08;
      cape.add(wing);
      cape.add(box(0.05, 1.30, 0.08, gold, side * 0.72, -0.80, -0.02));
    }
    for (const [cx, ch] of [
      [-0.44, 0.28],
      [-0.15, 0.38],
      [0.15, 0.38],
      [0.44, 0.28],
    ] as const) {
      cape.add(box(0.24, ch, 0.07, redDark, cx, -1.58 - ch * 0.35, -0.06));
    }

    // Meias claras e botas de couro.
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.36, 0.24, 0.38, cream, 0, -0.60, 0.02));
      leg.add(
        box(0.44, 0.36, 0.48, leather, 0, -0.82, 0.03),
        box(0.47, 0.08, 0.52, black, 0, -0.64, 0.02),
        box(0.47, 0.08, 0.52, leatherDark, 0, -0.96, 0.04),
        box(0.12, 0.10, 0.06, gold, 0, -0.80, 0.28)
      );
    }

    // Cesta de vime com pano e fita vermelha.
    const basket = group(rig.handL, 0, -0.2, 0.08);
    basket.add(
      box(0.36, 0.22, 0.28, plastic(0x9a6a35, { roughness: 0.9 })),
      box(0.32, 0.07, 0.24, red, 0, 0.12, 0),
      box(0.38, 0.08, 0.30, cream, 0, 0.05, 0.02),
      box(0.12, 0.16, 0.06, cream, -0.14, -0.02, 0.15),
      box(0.04, 0.22, 0.04, leather, -0.13, 0.20, 0),
      box(0.04, 0.22, 0.04, leather, 0.13, 0.20, 0),
      box(0.30, 0.04, 0.04, leather, 0, 0.31, 0),
      box(0.05, 0.18, 0.04, redBright, 0.05, -0.16, 0.16)
    );

    // Transformação Lobo (ultimate).
    const wolfHead = group(rig.head);
    wolfHead.add(
      box(0.66, 0.66, 0.62, fur, 0, 0.34, 0.01),
      box(0.34, 0.2, 0.4, fur, 0, 0.25, 0.46),
      box(0.3, 0.09, 0.34, furDark, 0, 0.07, 0.42),
      box(0.15, 0.1, 0.09, black, 0, 0.32, 0.69),
      box(0.14, 0.05, 0.03, eye, -0.16, 0.45, 0.33),
      box(0.17, 0.15, 0.03, black, 0.16, 0.45, 0.33),
      box(0.68, 0.05, 0.02, black, 0, 0.53, 0.33)
    );
    for (const s of [-1, 1]) {
      cone(wolfHead, 0.15, 0.4, fur, s * 0.22, 0.84, -0.04, -s * 0.25);
      cone(wolfHead, 0.07, 0.24, furDark, s * 0.22, 0.81, 0.05, -s * 0.25);
      cone(wolfHead, 0.15, 0.4, furDark, s * 0.41, 0.2, -0.02, -s * 2);
      cone(wolfHead, 0.035, 0.13, bone, s * 0.11, 0.11, 0.62, Math.PI);
      cone(wolfHead, 0.025, 0.09, bone, s * 0.06, 0.14, 0.58);
    }

    const extras: THREE.Group[] = [wolfHead];
    for (const [side, hand, arm] of [
      [1, rig.handL, rig.armL],
      [-1, rig.handR, rig.armR],
    ] as const) {
      const paw = group(hand);
      paw.add(box(0.34, 0.24, 0.36, furDark, 0, -0.04, 0));
      for (let i = 0; i < 4; i++) {
        cone(paw, 0.04, 0.3, bone, side * 0.03, -0.3, -0.12 + i * 0.08, Math.PI);
      }
      const tufts = group(arm);
      for (let i = 0; i < 4; i++) {
        cone(tufts, 0.11, 0.3, fur, side * 0.17, -0.7 + i * 0.18, -0.04, -side * 2.4);
      }
      extras.push(paw, tufts);
    }

    const chestFur = group(rig.body);
    chestFur.add(box(0.86, 0.8, 0.54, fur, 0, 1.6, 0));
    for (let i = 0; i < 5; i++) {
      cone(chestFur, 0.12, 0.3, furDark, -0.3 + i * 0.15, 1.82, 0.28, Math.PI);
    }

    const tail = group(rig.body, 0, 1.0, -0.3);
    for (let i = 0; i < 4; i++) {
      const seg = box(
        0.2 + (i === 2 ? 0.08 : i * 0.02),
        0.2 + (i === 2 ? 0.08 : 0),
        0.3,
        i === 3 ? furDark : fur,
        0,
        -i * 0.08,
        -0.2 - i * 0.23
      );
      seg.rotation.x = -0.35;
      tail.add(seg);
    }
    extras.push(chestFur, tail);

    const skinBase = new THREE.Color(SKIN);
    const furColor = new THREE.Color(FUR);
    let mix = 0;
    let small = 0;

    return (f, time, dt) => {
      const wolf = !rig.showingFlask && f.statuses.some((st) => st.kind === "wolf");
      const child = f.statuses.some((st) => st.kind === "child");
      mix += ((wolf ? 1 : 0) - mix) * (1 - Math.exp(-9 * dt));
      small += ((child ? 1 : 0) - small) * (1 - Math.exp(-10 * dt));
      const ult = mix > 0.05;

      for (const g of extras) {
        g.visible = ult;
        g.scale.setScalar(Math.max(0.001, mix));
      }

      const humanVisible = !ult;
      hood.visible = humanVisible;
      skirt.visible = humanVisible;
      cape.visible = mix < 0.85;
      const humanScale = Math.max(0.001, 1 - mix);
      cape.scale.setScalar(humanScale);
      basket.visible = mix < 0.25 && !rig.showingFlask;

      cape.rotation.x = 0.10 + f.speedNow * 0.055 + Math.sin(time * 2.4) * 0.05;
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
