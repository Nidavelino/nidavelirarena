import * as THREE from "three";
import type { Fighter } from "../sim/types";
import { box, plastic, type Rig } from "./rig";

/** Accessories follow the same joints and timing for every Claire outfit. */
export function createClaireProps(rig: Rig) {
  const glass = plastic(0xaadfff, { transparent: true, opacity: 0.38, depthWrite: false });
  const brass = plastic(0xe4ad51);
  const silver = plastic(0xe2f3ff);
  const red = new THREE.MeshBasicMaterial({ color: 0xff2255 });
  const blue = new THREE.MeshBasicMaterial({ color: 0x4ce7ff });
  const vial = (parent: THREE.Object3D, liquid: THREE.Material) => {
    const g = new THREE.Group();
    parent.add(g);
    g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.181, 0), glass),
      new THREE.Mesh(new THREE.IcosahedronGeometry(0.148, 0), liquid),
      box(.115,.14,.115,glass,0,.17,0),box(.14,.056,.14,brass,0,.25,0),
      box(.043,.054,.026,silver,-.068,.06,.14));
    return g;
  };
  const sample = vial(rig.handR, red);
  const reagent = vial(rig.handL, blue);
  const lob = vial(rig.root, red);
  const syringe = new THREE.Group();
  rig.handR.add(syringe);
  syringe.add(box(.14,.14,.43,glass),box(.085,.085,.38,red),
    box(.18,.18,.04,brass,0,0,-.21),box(.025,.025,.32,silver,0,0,.37));
  const bubbles = [0,1,2].map(i => {
    const bubble = new THREE.Mesh(new THREE.OctahedronGeometry(.026),silver);
    bubble.position.x = (i-1)*.034;
    syringe.add(bubble);
    return bubble;
  });
  const power = new THREE.MeshBasicMaterial({color:0xff8b25});
  const marks = [rig.armR,rig.armL].map(arm => {
    const mark = box(.046,.4,.035,power,0,-.44,.185);
    mark.castShadow = false;
    mark.rotation.z = .21;
    arm.add(mark);
    return mark;
  });
  const fan = new THREE.Group();
  rig.body.add(fan);
  for (let i = 0; i < 6; i++) {
    const angle = (i - 2.5) * .46;
    const pin = box(.045,.64,.045,silver,Math.sin(angle)*1.23,2.15+Math.cos(angle)*1.23,-.46);
    pin.rotation.z = -angle;
    fan.add(pin);
  }
  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(.23, 0),red);
  rig.handR.add(orb);
  const shards = Array.from({ length: 6 }, () => {
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(.08),glass);
    rig.root.add(shard);
    return shard;
  });
  for (const o of [sample,reagent,lob,syringe,fan]) o.traverse(m => { m.castShadow = false; });
  return (f: Fighter, time: number, fall: number, mixing: boolean, won: boolean) => {
    const a = won ? "victory" : f.anim.name;
    const t = f.anim.t / f.anim.dur;
    const tilt = mixing ? .88 : .14 * Math.sin(time * 2);
    const drop = f.dead && fall < .74;
    sample.visible = rig.showingFlask || drop;
    sample.position.set(0,-.12,0);
    sample.rotation.set(-rig.armR.rotation.x,0,-tilt);
    if (drop) {
      sample.position.set(-.52,1.24*(1-fall/.74),.12);
      rig.root.localToWorld(sample.position);
      rig.handR.worldToLocal(sample.position);
      sample.rotation.z = fall * 5;
    }
    reagent.visible = mixing;
    reagent.rotation.set(-rig.armL.rotation.x,0,tilt);
    rig.head.rotation.z = rig.showingFlask ? .13 + .045 * Math.sin(time*2) : 0;
    rig.head.rotation.y = rig.showingFlask ? -.21 : 0;
    syringe.visible = a === "inject";
    syringe.rotation.set(-rig.armR.rotation.x,f.charging ? 2.24 : 2.62,0);
    syringe.position.set(.08,-.14,0);
    if (syringe.visible) bubbles.forEach((bubble,i) => {
      bubble.position.z = .17 - ((time*.53+i*.11)%.34);
      bubble.position.y = .05;
    });
    const strong = !won && f.statuses.some(s => s.kind === "might");
    for (const mark of marks) mark.visible = strong;
    syringe.children[1]!.scale.z = .76 + .22 * Math.sin(time * 16);
    fan.visible = a === "throw" && t < .3;
    fan.scale.setScalar(.76 + Math.min(.24,t));
    orb.visible = a === "slash2" && t < .32;
    orb.scale.setScalar(.6 + t * 3);
    lob.visible = a === "cast" && t < .5;
    if (lob.visible) {
      const u = t * 2;
      lob.position.set(f.vars["mistX"] ?? f.x,0,f.vars["mistZ"] ?? f.z);
      rig.root.worldToLocal(lob.position);
      lob.position.x *= u; lob.position.z *= u;
      lob.position.y = (1-u)*2.45 + Math.sin(u*Math.PI)*1.55;
      lob.rotation.x = u*6;
    }
    const shatter = (fall-.7)/.3;
    shards.forEach((m,i) => {
      m.visible = f.dead && shatter > 0 && shatter < 1;
      if (m.visible) {
        m.position.set(-.52+Math.sin(i*4)*shatter,.22*Math.sin(shatter*Math.PI),Math.cos(i*4)*shatter);
        m.scale.setScalar(1-shatter);
      }
    });
  };
}
