import * as T from 'three';
import { createScene } from '/factory/render/threejs/kit/scene/index.js';

await createScene({background:0xdad9cc, build({scene, focus, lights}) {
  const pencil = new T.Group();
  scene.add(pencil);
  pencil.rotation.z = -.39;
  lights.key.shadow.mapSize.set(1024,1024);
  lights.key.shadow.normalBias = .002;
  function segment(geometry, material, y) {
    const object = new T.Mesh(geometry, material);
    object.position.y = y;
    object.castShadow = object.receiveShadow = true;
    pencil.add(object);
    return object;
  }
  const enamel = new T.MeshPhysicalMaterial({color:0x075455, roughness:.32, clearcoat:.6});
  const gold = new T.MeshStandardMaterial({color:0xffbc55, metalness:.91, roughness:.3});
  segment(new T.CylinderGeometry(.34,.34,6.8,6),enamel,-.6);
  for (const y of [-3.89,-3.78]) segment(new T.CylinderGeometry(.342,.342,.04,6),gold,y);
  const canvas = document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#efc68c';
  ctx.fillRect(0,0,512,512);
  for(let i=0;i<730;i++) {
    ctx.fillStyle='rgba(110,55,24,'+(.065+.06*Math.sin(i))+')';
    ctx.fillRect((i*31.475)%512,(i*53.21)%512,1,28+140*(1+Math.cos(i)));
  }
  const grain=new T.CanvasTexture(canvas);
  grain.colorSpace=T.SRGBColorSpace;
  const wood=new T.MeshStandardMaterial({map:grain,bumpMap:grain,bumpScale:.001,roughness:.78});
  segment(new T.CylinderGeometry(.088,.34,.96,6),wood,3.28);
  const lead=new T.MeshStandardMaterial({color:0x303337,roughness:.5,metalness:.35});
  const profile=[[.088,3.76],[.081,3.81],[.024,4.04],[.017,4.05],[0,4.053]];
  const tip=segment(new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),40),lead,0);
  const paper = new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshStandardMaterial({color:0xe7decb}));
  paper.position.z=-.35;
  paper.receiveShadow=true;
  scene.add(paper);
  return focus({part:tip,point:new T.Vector3(0,3.93,.04),
    widths:[5.6,1.45,.235],times:[.35,1.55,2.1,3,3.75,4.85]});
}});
