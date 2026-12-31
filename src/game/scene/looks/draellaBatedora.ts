import type * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { draellaLook } from "./draella";

/**
 * Draella — Batedora do Ermo.
 * Mantém rosto, cabelo, proporções e armas da Draella original; acrescenta
 * proteção leve de couro e equipamento de campo sem alterar o personagem-base.
 */
export const draellaBatedoraLook: LookDef = {
  ...draellaLook,
  torso: 0x62452f,
  arms: 0x765438,
  legs: 0x30251d,

  build(rig) {
    const updateBase = draellaLook.build(rig);
    const leather = plastic(0x765438, { roughness: 0.88 });
    const leatherLight = plastic(0x9a7048, { roughness: 0.9 });
    const leatherDark = plastic(0x38271d, { roughness: 0.92 });
    const bronze = plastic(0x9b7946, { metalness: 0.62, roughness: 0.42 });
    const cloth = plastic(0x3b3027, { roughness: 0.96 });

    // Peitoral leve segmentado: placas pequenas sobre o colete, sem volume de armadura pesada.
    rig.body.add(box(0.62, 0.42, 0.09, leather, 0, 1.69, 0.285));
    rig.body.add(box(0.48, 0.12, 0.055, leatherLight, 0, 1.89, 0.34));
    rig.body.add(box(0.12, 0.16, 0.045, bronze, 0, 1.68, 0.345));
    for (const side of [-1, 1]) {
      const seam = box(0.045, 0.36, 0.035, leatherDark, side * 0.25, 1.68, 0.34);
      seam.rotation.z = side * -0.12;
      rig.body.add(seam);
    }

    // Ombreira única no lado esquerdo, presa por duas tiras.
    const shoulder = new (class extends (Object as { new(): THREE.Group }) {})();
    void shoulder;
    const pauldron = box(0.38, 0.18, 0.42, leatherLight, 0.48, 2.02, 0.02);
    pauldron.rotation.z = -0.18;
    rig.body.add(pauldron);
    rig.body.add(box(0.08, 0.24, 0.34, leatherDark, 0.48, 1.87, 0.02));

    // Braçadeiras articuladas e proteção discreta nos antebraços.
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.43, 0.22, 0.43, leather, 0, -0.58, 0.015));
      arm.add(box(0.45, 0.055, 0.45, leatherDark, 0, -0.47, 0.015));
      arm.add(box(0.45, 0.055, 0.45, leatherDark, 0, -0.69, 0.015));
      arm.add(box(0.12, 0.08, 0.045, bronze, 0, -0.58, 0.24));
    }

    // Cinto de utilidades, bolsas compactas e estojo de virotes/adagas.
    rig.body.add(box(1.02, 0.13, 0.62, leatherDark, 0, 1.08, 0));
    rig.body.add(box(0.18, 0.16, 0.06, bronze, 0, 1.08, 0.32));
    for (const side of [-1, 1]) {
      rig.body.add(box(0.22, 0.24, 0.2, leatherLight, side * 0.48, 0.91, 0.12));
      rig.body.add(box(0.24, 0.07, 0.22, leatherDark, side * 0.48, 1.04, 0.12));
      rig.body.add(box(0.06, 0.07, 0.035, bronze, side * 0.48, 0.93, 0.23));
    }

    // Proteção frontal nas coxas e joelheiras pequenas, mantendo pernas livres.
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.34, 0.28, 0.08, leather, 0, -0.28, 0.245));
      leg.add(box(0.28, 0.07, 0.045, leatherLight, 0, -0.17, 0.29));
      leg.add(box(0.24, 0.16, 0.07, leatherDark, 0, -0.61, 0.25));
      leg.add(box(0.08, 0.06, 0.035, bronze, 0, -0.61, 0.29));
    }

    // Faixa curta de tecido sob o cinto, em vez de uma saia pesada.
    rig.body.add(box(0.72, 0.12, 0.42, cloth, 0, 0.99, -0.01));

    return (f, time, dt) => {
      updateBase?.(f, time, dt);
    };
  },
};
