import * as THREE from 'three';
import type { SurfaceDefinition, Vec3 } from '../contracts';

type Finish = { color:number; roughness?:number; metalness?:number; emissive?:number; transparent?:boolean; opacity?:number; wireframe?:boolean };
const finishes:Record<string,Finish>={
  asphalt:{color:0x303638,roughness:.97},wetStreet:{color:0x343f42,roughness:.34,metalness:.22},concrete:{color:0x666b68,roughness:.9},darkConcrete:{color:0x252c30,roughness:.94},brick:{color:0x604b3e,roughness:.92},glass:{color:0x68858a,roughness:.14,metalness:.5,transparent:true,opacity:.55},
  amber:{color:0xe7a84e,roughness:.32,emissive:0xe7a84e},cyan:{color:0x71c9d0,roughness:.3,emissive:0x4ca9bd},red:{color:0xc63e32,roughness:.38,emissive:0x8b160f},white:{color:0xd8d4c8,roughness:.84},paper:{color:0xbdb5a1,roughness:.97},wood:{color:0x73583f,roughness:.94},metal:{color:0x525d60,roughness:.35,metalness:.78},rust:{color:0x815234,roughness:.8,metalness:.3},water:{color:0x3b7982,roughness:.17,metalness:.26,transparent:true,opacity:.65},mirror:{color:0xb2c2c4,roughness:.045,metalness:.92},cloth:{color:0x282729,roughness:.98},skin:{color:0x56504b,roughness:.95},neonPink:{color:0xf044b7,roughness:.3,emissive:0xd31888},neonBlue:{color:0x40d8ff,roughness:.25,emissive:0x24b9e7},neonYellow:{color:0xffd451,roughness:.32,emissive:0xe5a92c},leaf:{color:0x425543,roughness:.93},stone:{color:0x777268,roughness:.92},whiteRoom:{color:0xe2e5e3,roughness:.76},void:{color:0x07090e,roughness:1},}

export class SceneKit {
  readonly colliders:THREE.Box3[]=[];
  readonly surfaces:SurfaceDefinition[]=[];
  private readonly geometries=new Set<THREE.BufferGeometry>();
  private readonly materials=new Map<string,THREE.Material>();
  private readonly textures=new Set<THREE.Texture>();
  readonly boxGeo:THREE.BoxGeometry;
  readonly sphereGeo:THREE.SphereGeometry;
  readonly cylinderGeo:THREE.CylinderGeometry;
  readonly coneGeo:THREE.ConeGeometry;
  readonly capsuleGeo:THREE.CapsuleGeometry;
  readonly torusGeo:THREE.TorusGeometry;
  readonly planeGeo:THREE.PlaneGeometry;

  constructor(readonly scene:THREE.Scene){
    this.boxGeo=this.keep(new THREE.BoxGeometry(1,1,1));
    this.sphereGeo=this.keep(new THREE.SphereGeometry(1,18,12));
    this.cylinderGeo=this.keep(new THREE.CylinderGeometry(1,1,1,16));
    this.coneGeo=this.keep(new THREE.ConeGeometry(1,1,16));
    this.capsuleGeo=this.keep(new THREE.CapsuleGeometry(.28,.66,5,10));
    this.torusGeo=this.keep(new THREE.TorusGeometry(1,.055,8,36));
    this.planeGeo=this.keep(new THREE.PlaneGeometry(1,1));
  }
  private keep<T extends THREE.BufferGeometry>(geo:T):T{this.geometries.add(geo);return geo;}
  material(style:string,overrides?:Partial<Finish>):THREE.Material{
    const key=style+JSON.stringify(overrides??{});let found=this.materials.get(key);if(found)return found;
    const f={...(finishes[style]??finishes.concrete),...overrides};
    found=new THREE.MeshStandardMaterial({color:f.color,roughness:f.roughness??.88,metalness:f.metalness??0,emissive:f.emissive??0,transparent:f.transparent??false,opacity:f.opacity??1,wireframe:f.wireframe??false,side:THREE.DoubleSide});
    this.materials.set(key,found);return found;
  }
  group(name:string,parent:THREE.Object3D=this.scene,position?:Vec3):THREE.Group{
    const g=new THREE.Group();g.name=name;if(position)g.position.set(...position);parent.add(g);return g;
  }
  box(name:string,parent:THREE.Object3D,position:Vec3,size:Vec3,style:string,solid=false):THREE.Mesh{
    const mesh=new THREE.Mesh(this.boxGeo,this.material(style));mesh.name=name;mesh.position.set(...position);mesh.scale.set(...size);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);
    if(solid)this.addColliderForObject(mesh);return mesh;
  }
  mesh(name:string,parent:THREE.Object3D,geometry:THREE.BufferGeometry,position:Vec3,size:Vec3,style:string):THREE.Mesh{
    this.geometries.add(geometry);const obj=new THREE.Mesh(geometry,this.material(style));obj.name=name;obj.position.set(...position);obj.scale.set(...size);obj.castShadow=true;obj.receiveShadow=true;parent.add(obj);return obj;
  }
  cylinder(name:string,parent:THREE.Object3D,position:Vec3,size:Vec3,style:string,solid=false):THREE.Mesh{
    const mesh=this.mesh(name,parent,this.cylinderGeo,position,size,style);if(solid)this.addColliderForObject(mesh);return mesh;
  }
  sphere(name:string,parent:THREE.Object3D,position:Vec3,size:Vec3,style:string):THREE.Mesh{return this.mesh(name,parent,this.sphereGeo,position,size,style);}
  cone(name:string,parent:THREE.Object3D,position:Vec3,size:Vec3,style:string):THREE.Mesh{return this.mesh(name,parent,this.coneGeo,position,size,style);}
  torus(name:string,parent:THREE.Object3D,position:Vec3,size:Vec3,style:string):THREE.Mesh{return this.mesh(name,parent,this.torusGeo,position,size,style);}
  plane(name:string,parent:THREE.Object3D,position:Vec3,size:Vec3,style:string):THREE.Mesh{return this.mesh(name,parent,this.planeGeo,position,size,style);}
  addCollider(position:Vec3,size:Vec3):THREE.Box3{
    const c=new THREE.Box3(new THREE.Vector3(position[0]-size[0]/2,position[1]-size[1]/2,position[2]-size[2]/2),new THREE.Vector3(position[0]+size[0]/2,position[1]+size[1]/2,position[2]+size[2]/2));this.colliders.push(c);return c;
  }
  addColliderForObject(object:THREE.Object3D):THREE.Box3{
    object.updateWorldMatrix(true,false);
    const c=new THREE.Box3().setFromObject(object);this.colliders.push(c);return c;
  }
  addColliderBox(box:THREE.Box3):THREE.Box3{this.colliders.push(box);return box;}
  surface(id:string,bounds:{minX:number;maxX:number;minZ:number;maxZ:number},height:number,style:string,opts:{active?:boolean;mode?:SurfaceDefinition['mode'];climbable?:boolean;thickness?:number;visible?:boolean}={}):{definition:SurfaceDefinition;mesh:THREE.Mesh}{
    const thickness=opts.thickness??.38,definition:SurfaceDefinition={id,...bounds,height,active:opts.active??true,mode:opts.mode,climbable:opts.climbable};
    this.surfaces.push(definition);
    const mesh=this.box(`surface-${id}`,this.scene,[(bounds.minX+bounds.maxX)/2,height-thickness/2,(bounds.minZ+bounds.maxZ)/2],[bounds.maxX-bounds.minX,thickness,bounds.maxZ-bounds.minZ],style);
    mesh.visible=opts.visible??definition.active??true;mesh.userData.surfaceId=id;return {definition,mesh};
  }
  textScreen(name:string,parent:THREE.Object3D,position:Vec3,size:[number,number]|[number,number,number],text:string,backlight=0x0c171c):THREE.Mesh{
    const canvas=typeof document!=='undefined'?document.createElement('canvas'):null;
    let texture:THREE.Texture;
    if(canvas){
      canvas.width=512;canvas.height=256;const c=canvas.getContext('2d')!;c.fillStyle=`#${backlight.toString(16).padStart(6,'0')}`;c.fillRect(0,0,512,256);c.fillStyle='#e4d9b9';c.font='bold 34px monospace';c.textAlign='center';c.textBaseline='middle';
      const lines=text.split('\n');lines.forEach((line,i)=>c.fillText(line,256,128+(i-(lines.length-1)/2)*46,480));texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    }else{
      const data=new Uint8Array(8*8*4);for(let i=0;i<64;i++)data.set([40,55,58,255],i*4);texture=new THREE.DataTexture(data,8,8,THREE.RGBAFormat);texture.needsUpdate=true;
    }
    this.textures.add(texture);
    const mat=new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide});this.materials.set(`screen:${name}`,mat);
    const screen=new THREE.Mesh(this.keep(new THREE.PlaneGeometry(size[0],size[1])),mat);screen.name=name;screen.position.set(...position);parent.add(screen);screen.userData.text=text;return screen;
  }
  humanoid(parent:THREE.Object3D,name:string,position:Vec3,style='cloth',opts:{scale?:number;watch?:boolean;mask?:boolean;uniform?:boolean}={}):THREE.Group{
    const g=this.group(name,parent,position);const scale=opts.scale??1;g.scale.setScalar(scale);
    const outfit=opts.uniform?'metal':style,head=this.sphere(`${name}-head`,g,[0,1.49,0],[.22,.26,.21],opts.mask?'darkConcrete':'skin');
    const torso=this.mesh(`${name}-body`,g,this.capsuleGeo,[0,.92,0],[1.25,1.05,.72],outfit);torso.rotation.z=Math.PI;
    this.cone(`${name}-coat`,g,[0,1.12,0],[.58,.52,.38],outfit);
    for(const sign of [-1,1]){
      const arm=this.cylinder(`${name}-arm-${sign}`,g,[sign*.35,.95,0],[.17,.65,.17],outfit);arm.rotation.z=sign*-.12;
      this.cylinder(`${name}-leg-${sign}`,g,[sign*.15,.34,0],[.19,.68,.2],opts.uniform?'darkConcrete':outfit);
      this.sphere(`${name}-hand-${sign}`,g,[sign*.35,.59,.02],[.1,.1,.1],opts.mask?'darkConcrete':'skin');
    }
    if(opts.watch){
      const watch=this.group(`${name}-pocket-watch-03-17`,g,[.19,1.1,.32]);
      const dial=this.cylinder(`${name}-watch-dial`,watch,[0,0,0],[.19,.035,.19],'amber');dial.rotation.x=Math.PI/2;
      this.torus(`${name}-watch-rim`,watch,[0,0,.03],[.19,.19,.19],'amber');
      const minute=this.box(`${name}-watch-minute`,watch,[0,0,.05],[.014,.12,.01],'darkConcrete');minute.rotation.z=-17*Math.PI/30;
      const hour=this.box(`${name}-watch-hour`,watch,[0,0,.055],[.02,.08,.01],'darkConcrete');hour.rotation.z=-3.15*Math.PI/6;
    }
    if(opts.mask)this.box(`${name}-mask`,g,[0,1.49,.19],[.34,.17,.05],'metal');
    void head;return g;
  }
  dispose():void{
    for(const geo of this.geometries)geo.dispose();for(const mat of new Set(this.materials.values()))mat.dispose();for(const texture of this.textures)texture.dispose();
    this.geometries.clear();this.materials.clear();this.textures.clear();
  }
}
