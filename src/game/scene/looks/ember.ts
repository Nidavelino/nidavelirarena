import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { belt, blade, boots, costume, eyes, glow, hair } from "./helpers";

const SKIN = 0xf1d9c5;
const TUNIC = 0x18181e;
const LEATHER = 0x4a2e1b;
const STEEL = 0x9ca3af;

export const emberLook: LookDef = {
  frame: "slender",
  scale: 0.9,
  skin: SKIN,
  torso: TUNIC,
  arms: TUNIC,
  legs: 0x15151b,

  face(ctx, s) {
    ctx.fillStyle = "#f1d9c5";
    ctx.fillRect(0, 0, s, s);

    // Sobrancelhas grossas e franzidas
    ctx.fillStyle = "#141418";
    ctx.fillRect(s * 0.14, s * 0.36, s * 0.24, s * 0.055);
    ctx.fillRect(s * 0.62, s * 0.36, s * 0.24, s * 0.055);

    // Olhos verdes intensos
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#14181c";
      ctx.fillRect(s * (x - 0.11), s * 0.42, s * 0.22, s * 0.09);
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(s * (x - 0.08), s * 0.44, s * 0.16, s * 0.06);
      ctx.fillStyle = "#dcfce7";
      ctx.fillRect(s * (x - 0.03), s * 0.45, s * 0.05, s * 0.04);
      ctx.fillStyle = "#0a1f10";
      ctx.fillRect(s * (x - 0.015), s * 0.44, s * 0.03, s * 0.06);
    }

    // Nariz e boca séria
    ctx.fillStyle = "#c9a98e";
    ctx.fillRect(s * 0.47, s * 0.55, s * 0.06, s * 0.09);
    ctx.fillStyle = "#8c6250";
    ctx.fillRect(s * 0.41, s * 0.73, s * 0.18, s * 0.035);

    // Cabelo preto espetado na testa e laterais
    ctx.fillStyle = "#141418";
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(s * (0.08 + i * 0.18), 0, s * 0.13, s * (0.22 + (i % 2) * 0.09));
    }
    ctx.fillRect(0, 0, s * 0.14, s * 0.62);
    ctx.fillRect(s * 0.86, 0, s * 0.14, s * 0.62);
  },

  chest(ctx, s) {
    // Túnica preta
    ctx.fillStyle = "#18181e";
    ctx.fillRect(0, 0, s, s);

    // Decote em V com pele à mostra
    ctx.fillStyle = "#f1d9c5";
    ctx.beginPath();
    ctx.moveTo(s * 0.32, 0);
    ctx.lineTo(s * 0.5, s * 0.28);
    ctx.lineTo(s * 0.68, 0);
    ctx.fill();

    // Amarração de cordões cruzados no decote
    ctx.strokeStyle = "#5c3d28";
    ctx.lineWidth = s * 0.032;
    ctx.beginPath();
    ctx.moveTo(s * 0.36, s * 0.06);
    ctx.lineTo(s * 0.64, s * 0.16);
    ctx.moveTo(s * 0.64, s * 0.06);
    ctx.lineTo(s * 0.36, s * 0.16);
    ctx.moveTo(s * 0.4, s * 0.16);
    ctx.lineTo(s * 0.6, s * 0.26);
    ctx.moveTo(s * 0.6, s * 0.16);
    ctx.lineTo(s * 0.4, s * 0.26);
    ctx.stroke();

    // Correia de couro cruzada no peito
    ctx.strokeStyle = "#4a2e1b";
    ctx.lineWidth = s * 0.095;
    ctx.beginPath();
    ctx.moveTo(s * 0.2, s * 0.02);
    ctx.lineTo(s * 0.84, s * 0.86);
    ctx.stroke();

    // Fivela metálica no peito
    ctx.fillStyle = "#9ca3af";
    ctx.fillRect(s * 0.42, s * 0.34, s * 0.14, s * 0.14);
    ctx.fillStyle = "#18181e";
    ctx.fillRect(s * 0.46, s * 0.38, s * 0.06, s * 0.06);
  },

  sleeve(ctx, s) {
    // Manga preta com faixas de couro na parte superior
    ctx.fillStyle = "#1c1c22";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#322419";
    ctx.fillRect(0, 0, s, s * 0.22);
  },

  build(rig) {
    costume(rig, "ember", TUNIC, LEATHER);

    const skinMat = plastic(SKIN);
    const tunicMat = plastic(TUNIC, { roughness: 0.85 });
    const leatherMat = plastic(LEATHER, { roughness: 0.8 });
    const darkLeather = plastic(0x2b1c12, { roughness: 0.85 });
    const steelMat = plastic(STEEL, { metalness: 0.75, roughness: 0.3 });
    const blackHair = plastic(0x141418, { roughness: 0.9 });

    // --- CABELO PRETO ESPETADO E BAGUNÇADO ---
    const locks = new THREE.Group();
    rig.head.add(locks);
    locks.add(box(0.76, 0.22, 0.76, blackHair, 0, 0.66, -0.02));
    locks.add(box(0.74, 0.46, 0.18, blackHair, 0, 0.36, -0.32));

    // Espetos no topo e laterais (mais densos e variados)
    const spikes: Array<[number, number, number, number, number, number]> = [
      [0, 0.86, 0.0, -0.25, 0.1, 0],
      [-0.18, 0.84, -0.02, -0.2, 0, 0.3],
      [0.18, 0.84, -0.02, -0.2, 0, -0.3],
      [-0.32, 0.72, -0.12, -0.35, 0, 0.55],
      [0.32, 0.72, -0.12, -0.35, 0, -0.55],
      [-0.34, 0.52, -0.24, -0.55, 0, 0.7],
      [0.34, 0.52, -0.24, -0.55, 0, -0.7],
      [0, 0.62, -0.36, -0.75, 0, 0],
    ];
    for (const [x, y, z, rx, ry, rz] of spikes) {
      const spike = box(0.17, 0.34, 0.19, blackHair, x, y, z);
      spike.rotation.set(rx, ry, rz);
      locks.add(spike);
    }
    // Mechas caindo na franja
    for (const [fx, len] of [
      [-0.24, 0.24],
      [-0.08, 0.28],
      [0.1, 0.26],
      [0.26, 0.22],
    ] as const) {
      locks.add(box(0.12, len, 0.1, blackHair, fx, 0.58 - len * 0.3, 0.34));
    }

    // --- TÚNICA, CORREIA CRUZADA E FIVELAS ---
    // Correia diagonal no peito (lado esquerdo para direito)
    const strap = box(0.16, 1.15, 0.58, leatherMat, 0, 1.48, 0);
    strap.rotation.z = 0.66;
    rig.body.add(strap);

    // Fivelas prateadas ao longo da correia
    const buckleChest = box(0.2, 0.2, 0.6, steelMat, -0.1, 1.72, 0);
    buckleChest.rotation.z = 0.66;
    rig.body.add(buckleChest);

    const buckleWaist = box(0.18, 0.18, 0.6, steelMat, 0.14, 1.24, 0);
    buckleWaist.rotation.z = 0.66;
    rig.body.add(buckleWaist);

    // Cinto principal com fivela central
    rig.body.add(box(1.02, 0.16, 0.6, leatherMat, 0, 1.06, 0));
    rig.body.add(box(0.2, 0.18, 0.62, steelMat, 0, 1.06, 0.01));

    // Cinto secundário inclinado na cintura
    const belt2 = box(0.98, 0.1, 0.58, darkLeather, 0, 0.94, 0);
    belt2.rotation.z = -0.18;
    rig.body.add(belt2);

    // --- BOLSA NA COXA ESQUERDA E TIRAS ---
    // Bolsa de couro lateral
    rig.body.add(box(0.26, 0.34, 0.24, leatherMat, -0.44, 0.74, 0.14));
    rig.body.add(box(0.28, 0.12, 0.26, darkLeather, -0.44, 0.86, 0.14));
    rig.body.add(box(0.07, 0.07, 0.05, steelMat, -0.44, 0.76, 0.27));

    // Tiras com fivelas na perna esquerda
    for (const y of [0.84, 0.68]) {
      const legStrap = box(0.56, 0.1, 0.56, leatherMat, -0.26, y, 0);
      rig.body.add(legStrap);
      rig.body.add(box(0.12, 0.12, 0.06, steelMat, -0.26, y, 0.29));
    }

    // --- BRAÇADEIRAS E MANGAS ---
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.56, 0.32, 0.56, plastic(0x1c1c22), 0, -0.24, 0));
      arm.add(box(0.58, 0.07, 0.58, leatherMat, 0, -0.14, 0));
      arm.add(box(0.58, 0.07, 0.58, darkLeather, 0, -0.34, 0));
    }

    // --- CALÇAS E BOTAS DE COURO ALTAS ---
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.5, 0.68, 0.5, plastic(0x15151b), 0, -0.32, 0));
      // Bota de couro com detalhes/fivelas frontais
      leg.add(box(0.54, 0.44, 0.56, darkLeather, 0, -0.78, 0.02));
      leg.add(box(0.56, 0.1, 0.6, leatherMat, 0, -0.92, 0.04));
      leg.add(box(0.12, 0.22, 0.06, steelMat, 0, -0.74, 0.3));
    }

    // --- CABO DA ESPADA ATRAZ DO OMBRO (Costas) ---
    const backHilt = new THREE.Group();
    backHilt.position.set(-0.26, 2.08, -0.36);
    backHilt.rotation.z = -0.62;
    backHilt.add(box(0.1, 0.85, 0.1, darkLeather, 0, 0.25, 0)); // Cabo enrolado
    backHilt.add(box(0.15, 0.18, 0.15, steelMat, 0, 0.72, 0)); // Pomo de metal
    backHilt.add(box(0.24, 0.09, 0.18, steelMat, 0, -0.16, 0)); // Guarda
    rig.body.add(backHilt);

    // Bainha descendo na cintura direita
    const scabbard = box(0.1, 0.78, 0.1, darkLeather, 0.42, 0.88, 0.16);
    scabbard.rotation.z = -0.35;
    rig.body.add(scabbard);
    rig.body.add(box(0.14, 0.12, 0.14, steelMat, 0.56, 0.52, 0.16));

    // Espada Preta na mão direita
    rig.handR.add(blade(0x0f0f14, 2.0, 0.13));

    // --- BRILHO DE FOGO NAS MÃOS ---
    const fire = glow(0xf97316);
    for (const hand of [rig.handL, rig.handR]) {
      hand.add(box(0.46, 0.22, 0.46, fire, 0, 0.06, 0));
    }

    // --- JATOS DO VOO DE FOGO ---
    const jets = [box(0.22, 0.75, 0.22, fire, -0.25, -0.15, 0), box(0.22, 0.75, 0.22, fire, 0.25, -0.15, 0)];
    rig.root.add(...jets);

    // =========================================================
    // SISTEMA DE PARTÍCULAS DE FOGO / BRASAS AO REDOR
    // =========================================================
    const particleGroup = new THREE.Group();
    rig.root.add(particleGroup);

    const emberMat = new THREE.MeshStandardMaterial({
      color: 0xff6b00,
      emissive: 0xff4500,
      emissiveIntensity: 2.5,
      roughness: 0.2,
    });
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xffe066,
      emissive: 0xffb700,
      emissiveIntensity: 3.0,
      roughness: 0.1,
    });

    interface FireParticle {
      mesh: THREE.Mesh;
      angle: number;
      radius: number;
      speedY: number;
      phase: number;
      size: number;
      isCore: boolean;
    }

    const particles: FireParticle[] = [];
    const MAX_PARTICLES = 24;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const isCore = i % 3 === 0;
      const size = isCore ? 0.08 : 0.12;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), isCore ? coreMat : emberMat);
      particleGroup.add(mesh);
      particles.push({
        mesh,
        angle: (i / MAX_PARTICLES) * Math.PI * 2,
        radius: 0.55 + (i % 4) * 0.16,
        speedY: 0.65 + (i % 5) * 0.16,
        phase: i * 1.37,
        size,
        isCore,
      });
    }

    return (f, time) => {
      const level = f.statuses.find((s) => s.kind === "overheat")?.stacks ?? 0;
      const charging = f.charging?.index === 3 ? f.charging.t : 0;
      const hot = level > 0 || charging > 0 ? Math.min(1, level / 3 + charging / 2) : 0;

      // Intensidade do brilho nas mãos e na pele
      fire.emissiveIntensity = 1.2 + level * 1.1 + charging * 1.6 + Math.sin(time * 14) * 0.35;
      for (const m of rig.skinMats) {
        m.emissive.setRGB(hot * 0.55, hot * 0.16, 0);
      }

      // Jatos de voo
      const fly = f.statuses.some((s) => s.kind === "voo");
      for (const j of jets) {
        j.visible = fly;
        j.scale.y = 1 + Math.sin(time * 25) * 0.15;
      }

      // --- ATUALIZAÇÃO DAS PARTÍCULAS DE FOGO CONFORME A HABILIDADE ---
      // Quanto maior o nível de overheat / charging, mais partículas visíveis, maiores e mais rápidas
      const activeCount = Math.floor(hot * MAX_PARTICLES);
      particleGroup.visible = hot > 0.02;

      emberMat.emissiveIntensity = 1.8 + hot * 2.2 + Math.sin(time * 16) * 0.4;
      coreMat.emissiveIntensity = 2.2 + hot * 2.8 + Math.cos(time * 20) * 0.5;

      for (let i = 0; i < MAX_PARTICLES; i++) {
        const p = particles[i];
        if (!p) continue;
        const active = i < activeCount;

        // Quando está subindo de nível, as partículas surgem progressivamente
        const threshold = i / MAX_PARTICLES;
        p.mesh.visible = active && threshold <= hot + 0.05;
        if (!p.mesh.visible) continue;

        // Órbita ao redor do personagem + subida em espiral
        const orbitSpeed = 2.2 + hot * 3.5;
        const ang = p.angle + time * orbitSpeed + p.phase;
        const rise = (time * p.speedY * (0.8 + hot * 0.9) + p.phase) % 1;
        const y = 0.35 + rise * (1.9 + hot * 0.6);
        const r = p.radius * (1 - rise * 0.35) * (0.8 + Math.sin(time * 5 + p.phase) * 0.15);

        p.mesh.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);

        // Rotação caótica e escala diminuindo no topo (como fagulhas voando)
        p.mesh.rotation.set(time * 6 + p.phase, ang, time * 4);
        const scaleFactor = (0.5 + hot * 0.9) * (1 - rise * 0.55);
        p.mesh.scale.setScalar(Math.max(0.1, scaleFactor));
      }
    };
  },
};
