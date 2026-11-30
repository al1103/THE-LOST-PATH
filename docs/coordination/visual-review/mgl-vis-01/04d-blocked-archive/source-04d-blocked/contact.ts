import * as THREE from 'three';
import { ConvexHull } from 'three/addons/math/ConvexHull.js';

const BANK = [[.4,1.6,-2.8],[0,0,-1.6],[0,.8,-1.6],[-.8,1.6,-.8],[-.4,.8,-1.6],[.4,0,-.8],[.8,0,1.6],[-.4,0,-1.6],[-.4,-.8,0],[-.4,1.6,-2],[0,1.2,-2.8],[0,-1.6,0],[-.8,-1.6,-.8],[-.8,-1.6,-1.6],[1.6,0,2.4]];
const SCREEN_X = [.55,.75,.8,.35,.15,-.15,-.35,-.55,-.75,-.8];
const SCREEN_Y = [-.1,-.2,-.25,-.3,-.4,-.5,-.6];
const HANDS = ['right-palm-forearm','right-index-finger','right-middle-finger','right-ring-finger','right-little-finger'];
interface Sample { position: THREE.Vector3; hand: number; focus: boolean; head: boolean }
interface ContactPlane { normal: THREE.Vector3; offset: number; worldNormal: THREE.Vector3 }

export class FlashlightContactError extends Error {
  constructor() { super('FLASHLIGHT_CONTACT_BLOCKED: no verified full-size readable pose'); this.name = 'FlashlightContactError'; }
}

export function createContactSolver(group: THREE.Group, camera: THREE.PerspectiveCamera, beam: THREE.Mesh, opaque: (object: THREE.Object3D) => boolean) {
  group.updateWorldMatrix(true, true);
  const inverse = group.matrixWorld.clone().invert();
  const samples: Sample[] = [];
  const centers: THREE.Vector3[] = [];
  group.traverse(object => {
    if (!(object instanceof THREE.Mesh) || object === beam) return;
    const positions = object.geometry.getAttribute('position');
    const transform = inverse.clone().multiply(object.matrixWorld);
    const bounds = new THREE.Box3();
    const hand = HANDS.indexOf(object.name);
    for (let index = 0; index < positions.count; index++) {
      const position = new THREE.Vector3().fromBufferAttribute(positions, index).applyMatrix4(transform);
      bounds.expandByPoint(position);
      samples.push({ position, hand, focus: /right-(palm|.*finger)|torch-(aged-metal-barrel|head-shoulder|head-rim|head-protective-lip)/.test(object.name), head: /torch-(head-shoulder|head-rim|head-protective-lip|glass-lens)/.test(object.name) });
    }
    if (hand > 0) centers.push(bounds.getCenter(new THREE.Vector3()));
  });
  const grip = centers.reduce((sum, point) => sum.add(point), new THREE.Vector3()).multiplyScalar(1 / centers.length);
  const hull = new ConvexHull().setFromPoints(samples.map(sample => sample.position));
  const vertices = new Set<THREE.Vector3>();
  for (const face of hull.faces) {
    let edge = face.edge;
    do { vertices.add(edge.head().point); edge = edge.next; } while (edge !== face.edge);
  }
  const lensPoint = new THREE.Vector3(0, 0, -.186);
  samples.push({ position: lensPoint, hand: -1, focus: false, head: true });
  const hullVertices = [...vertices];
  const headSamples = samples.filter(sample => sample.head);
  const clearances = [lensPoint, ...hullVertices];
  const bank = BANK.map(([x,y,z]) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z)));
  const raycaster = new THREE.Raycaster();
  const hits: THREE.Intersection[] = [];
  const cameraPosition = new THREE.Vector3();
  const cameraQuaternion = new THREE.Quaternion();
  const inverseCameraQuaternion = new THREE.Quaternion();
  const direction = new THREE.Vector3();
  const point = new THREE.Vector3();
  const normalMatrix = new THREE.Matrix3();
  const planeNormal = new THREE.Vector3();
  const insideMatrix = new THREE.Matrix4();
  const insidePoint = new THREE.Vector3();
  const cachePosition = new THREE.Vector3();
  const cacheQuaternion = new THREE.Quaternion();
  let cached = false;
  let raycasts = 0;
  let lastHit: THREE.Intersection | undefined;

  function readable() {
    group.updateMatrix();
    const m = group.matrix.elements;
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov * .5));
    const width = tan * camera.aspect;
    const counts = [0,0,0,0,0];
    const bounds = Array.from({ length: 5 }, () => [Infinity,Infinity,-Infinity,-Infinity]);
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const sample of samples) {
      const v = sample.position;
      const x = m[0]*v.x+m[4]*v.y+m[8]*v.z+m[12];
      const y = m[1]*v.x+m[5]*v.y+m[9]*v.z+m[13];
      const depth = -(m[2]*v.x+m[6]*v.y+m[10]*v.z+m[14]);
      const nx = x/(depth*width), ny = y/(depth*tan);
      if (sample.head && (depth <= camera.near || depth >= camera.far || Math.abs(nx) > .940000001 || Math.abs(ny) > .940000001)) return false;
      if (depth <= camera.near || depth >= camera.far) continue;
      if (sample.hand >= 0 && Math.abs(nx) < 1 && Math.abs(ny) < 1) counts[sample.hand]++;
      if (!sample.focus) continue;
      const cx = THREE.MathUtils.clamp(nx,-1,1), cy = THREE.MathUtils.clamp(ny,-1,1);
      minX=Math.min(minX,cx); minY=Math.min(minY,cy); maxX=Math.max(maxX,cx); maxY=Math.max(maxY,cy);
      if (sample.hand >= 0) {
        const b = bounds[sample.hand];
        b[0]=Math.min(b[0],cx); b[1]=Math.min(b[1],cy); b[2]=Math.max(b[2],cx); b[3]=Math.max(b[3],cy);
      }
    }
    return (maxX-minX)*(maxY-minY)/4 <= .400000001 && counts[0] >= 8 && counts.slice(1).every(count => count >= 100) && bounds.slice(1).every(b => (b[2]-b[0])*(b[3]-b[1])/4 >= .001);
  }

  function cast(occluders: THREE.Object3D[], sample: THREE.Vector3, margin: number) {
    direction.copy(sample).applyMatrix4(group.matrixWorld).sub(cameraPosition);
    const distance = direction.length();
    if (distance < .0001) return undefined;
    direction.multiplyScalar(1/distance);
    raycaster.set(cameraPosition,direction);
    raycaster.near=.00001; raycaster.far=distance+margin;
    hits.length=0; raycasts++;
    raycaster.intersectObjects(occluders,true,hits);
    return hits.find(hit => opaque(hit.object));
  }

  function valid(occluders: THREE.Object3D[]) {
    lastHit = undefined;
    if (!readable()) return false;
    group.updateWorldMatrix(true,true);
    for (let index=0;index<clearances.length;index++) {
      lastHit=cast(occluders,clearances[index],index===0?.018:.001);
      if (lastHit) return false;
    }
    return true;
  }

  return function solve(occluders: THREE.Object3D[]) {
    const started=performance.now();
    raycasts=0;
    const hadCache = cached;
    const basePosition = group.position.clone();
    const baseQuaternion = group.quaternion.clone();
    const roots=new Set<THREE.Object3D>();
    for (const object of occluders) { let root=object; while(root.parent) root=root.parent; roots.add(root); }
    for (const root of roots) root.updateWorldMatrix(true,true);
    camera.getWorldPosition(cameraPosition); camera.getWorldQuaternion(cameraQuaternion); inverseCameraQuaternion.copy(cameraQuaternion).invert();
    const report=(kind: string,candidates: number,planes: number,status='safe') => { group.userData.flashlightContact={status,kind,candidates,planes,raycasts,totalMs:performance.now()-started}; };
    let insideSolid = false;
    for (const object of occluders) object.traverse(node => {
      if (!(node instanceof THREE.Mesh) || node.geometry.type !== 'BoxGeometry' || !opaque(node)) return;
      if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
      insideMatrix.copy(node.matrixWorld).invert();
      insidePoint.copy(cameraPosition).applyMatrix4(insideMatrix);
      if (node.geometry.boundingBox?.containsPoint(insidePoint)) insideSolid = true;
    });
    if (insideSolid) { cached=false; report('inside-solid',0,0,'blocked'); throw new FlashlightContactError(); }
    if (valid(occluders)) { cached=false; report('no-contact',0,0); return; }
    if (cached) {
      group.position.copy(cachePosition); group.quaternion.copy(cacheQuaternion);
      if (valid(occluders)) { report('cache',0,0); return; }
    }
    group.position.copy(basePosition); group.quaternion.copy(baseQuaternion);
    const planes: ContactPlane[]=[];
    const addPlane=(hit: THREE.Intersection) => {
      if (!hit.face) return;
      normalMatrix.getNormalMatrix(hit.object.matrixWorld);
      planeNormal.copy(hit.face.normal).applyMatrix3(normalMatrix).normalize();
      point.copy(cameraPosition).sub(hit.point);
      if (planeNormal.dot(point)<0) planeNormal.negate();
      const offset=planeNormal.dot(point);
      const same=planes.find(item=>item.worldNormal.dot(planeNormal)>=.995 && Math.abs(item.offset-offset)<=.01);
      if (same) { same.offset=Math.min(same.offset,offset); return; }
      const horizontal=Math.abs(planeNormal.y)<.8;
      if (planes.filter(item=>(Math.abs(item.worldNormal.y)<.8)===horizontal).length >= (horizontal?2:1)) return;
      planes.push({worldNormal:planeNormal.clone(),normal:planeNormal.clone().applyQuaternion(inverseCameraQuaternion),offset});
    };
    group.updateWorldMatrix(true,true);
    for (const clearance of clearances) { const hit=cast(occluders,clearance,.02); if (hit) addPlane(hit); }
    planes.sort((a,b)=>a.offset-b.offset);
    const headings=planes.filter(item=>Math.abs(item.worldNormal.y)<.8).map(item=>Math.atan2(item.worldNormal.x,item.worldNormal.z));
    const frames=[new THREE.Quaternion(),...headings.map(heading=>inverseCameraQuaternion.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),heading)))];
    const tan=Math.tan(THREE.MathUtils.degToRad(camera.fov*.5));
    const headPlanes=[new THREE.Vector3(1,0,.94*tan*camera.aspect),new THREE.Vector3(-1,0,.94*tan*camera.aspect),new THREE.Vector3(0,1,.94*tan),new THREE.Vector3(0,-1,.94*tan),new THREE.Vector3(0,0,1)];
    const ray=new THREE.Vector3();
    let candidates=0;
    for (const frame of frames) for (const base of bank) {
      const q=frame.clone().multiply(base);
      const hp=hullVertices.map(v=>v.clone().sub(grip).applyQuaternion(q));
      const lens=lensPoint.clone().sub(grip).applyQuaternion(q);
      const heads=headSamples.map(sample=>sample.position.clone().sub(grip).applyQuaternion(q));
      const headSupports=headPlanes.map(n=>Math.max(...heads.map(v=>n.dot(v))));
      let supports=planes.map(plane=>Math.min(...hp.map(v=>plane.normal.dot(v))));
      for (const sx of SCREEN_X) for (const sy of SCREEN_Y) {
        ray.set(sx*tan*camera.aspect,sy*tan,-1);
        let low=.06, high=.4;
        const constrain=(a:number,b:number) => { if(a>1e-10) high=Math.min(high,b/a); else if(a< -1e-10) low=Math.max(low,b/a); else if(b<0) high=-Infinity; };
        if (supports.length!==planes.length) supports=planes.map(plane=>Math.min(...hp.map(v=>plane.normal.dot(v))));
        for (let planeIndex=0;planeIndex<planes.length;planeIndex++) {
          const plane=planes[planeIndex];
          const support=supports[planeIndex];
          const a=-plane.normal.dot(ray);
          constrain(a,plane.offset+support-.002);
          constrain(a,plane.offset+plane.normal.dot(lens)-.020);
        }
        for (let index=0;index<headPlanes.length;index++) constrain(headPlanes[index].dot(ray),-headSupports[index]-(index===4?camera.near+.001:0));
        if (high<low || high<=.06) continue;
        candidates++;
        group.position.copy(ray).multiplyScalar(high).sub(point.copy(grip).applyQuaternion(q));
        group.quaternion.copy(q);
        if (!valid(occluders)) { if(lastHit) addPlane(lastHit); continue; }
        cachePosition.copy(group.position); cacheQuaternion.copy(group.quaternion); cached=true;
        report(hadCache?'search':'cold',candidates,planes.length); return;
      }
    }
    cached=false; report('blocked',candidates,planes.length,'blocked');
    throw new FlashlightContactError();
  };
}
