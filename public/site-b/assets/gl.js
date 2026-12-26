/* Shared WebGL helpers: stage loop, ocean, sky and the AXVELA ship */
const MOBILE=matchMedia('(max-width: 820px)').matches||matchMedia('(pointer: coarse)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const GL={
  /* drives a pinned stage. scene = {scene,camera,frame(p,t,dt),resize(w,h)} */
  run(stage,story,canvas,make){
    let r;try{r=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch(e){stage.classList.add('no-gl');return null}
    if(!r.getContext()){stage.classList.add('no-gl');return null}
    r.outputColorSpace=THREE.SRGBColorSpace;let dpr=Math.min(devicePixelRatio||1,MOBILE?2:1.75);r.setPixelRatio(dpr);
    const s=make(r);let w=0,h=0,p=0,target=0,t=0,last=0,on=true,raf=0,slow=0,nfr=0;const ptr={x:0,y:0,tx:0,ty:0};
    const size=()=>{w=stage.clientWidth;h=stage.clientHeight;r.setSize(w,h,false);s.resize(w,h)};
    const viewportMode=matchMedia("(max-width:820px), (max-height:500px) and (orientation:landscape) and (pointer:coarse)");const read=()=>{const b=story.getBoundingClientRect(),len=b.height-(viewportMode.matches?stage.clientHeight:innerHeight);target=clamp(-b.top/Math.max(1,len))};
    const draw=()=>{s.frame(p,t,ptr);r.render(s.scene,s.camera)};
    const tick=now=>{raf=0;if(!on)return;const dt=Math.min(.05,(now-last)/1000||.016);last=now;if(!STILL)t+=dt;read();p=Math.abs(target-p)<.0004?target:p+(target-p)*(1-Math.exp(-dt*7));ptr.x+=(ptr.tx-ptr.x)*.06;ptr.y+=(ptr.ty-ptr.y)*.06;draw();
      /* drop resolution once if the device cannot keep up */
      if(nfr++>20&&dt>.034){if(++slow>40&&dpr>(MOBILE?1.3:.8)){dpr=Math.max(MOBILE?Math.min(1.25,devicePixelRatio||1):.75,dpr*.75);r.setPixelRatio(dpr);size();slow=0;nfr=0}}else slow=Math.max(0,slow-1);
      queue()};
    const queue=()=>{if(!raf&&on)raf=requestAnimationFrame(tick)};
    size();read();p=target;s.frame(p,t,ptr);
    new ResizeObserver(size).observe(stage);
    new IntersectionObserver(e=>{on=e[0].isIntersecting;if(on){last=performance.now();queue()}}).observe(stage);
    if(!MOBILE)stage.addEventListener('pointermove',e=>{ptr.tx=e.clientX/innerWidth*2-1;ptr.ty=e.clientY/innerHeight*2-1});
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();on=false;stage.classList.add('no-gl')});
    const api={renderer:r,scene:s,at(pp,tt){on=false;p=target=pp;t=tt;draw()},resume(){on=true;queue()},get p(){return p},ptr};stage._gl=api;queue();return api},
  tex(src,cb){const i=new Image(),t=new THREE.Texture(i);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;i.onload=()=>{t.needsUpdate=true;cb&&cb(t,i)};i.src=src;return t},
  canvasTex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t},
  /* keyframe track: [[p,v],...] with scalars or arrays, smooth */
  key(k,p){if(p<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(p<=k[i][0]){const a=k[i-1],b=k[i],t=ss(a[0],b[0],p);return Array.isArray(a[1])?a[1].map((v,n)=>mix(v,b[1][n],t)):mix(a[1],b[1],t)}return k[k.length-1][1]}
};

const NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}`;
const SKY=`
uniform vec3 uZen,uMid,uHor,uSunC,uSun;uniform float uStars,uCloud,uTime;
vec3 skyCol(vec3 d){float y=max(d.y,0.);vec3 c=mix(uHor,uMid,smoothstep(0.,.22,y));c=mix(c,uZen,smoothstep(.12,.75,y));
 float s=max(dot(d,uSun),0.);c+=uSunC*(pow(s,6.)*.16+pow(s,40.)*.35+pow(s,420.)*.9);return c;}
`;
const WAVES=[[1,.25,.16,15],[.7,.8,.1,9],[-.45,1,.07,6.1],[.95,-.5,.045,3.9],[-.8,-.35,.03,2.6]].map(w=>{const l=Math.hypot(w[0],w[1]);return [w[0]/l,w[1]/l,w[2],2*Math.PI/w[3]]});
const waveGLSL=`uniform float uAmp;uniform vec2 uFlow;
vec3 wave(vec2 p,float t,out vec3 n){vec3 o=vec3(0.);vec3 nn=vec3(0.,1.,0.);vec2 q=p+uFlow;${WAVES.map(([x,z,a,k])=>`{vec2 d=vec2(${x.toFixed(4)},${z.toFixed(4)});float k=${k.toFixed(4)},a=${a.toFixed(4)}*uAmp;float f=k*dot(d,q)-sqrt(9.8*k)*t*.55;float s=sin(f),c=cos(f);o+=vec3(d.x*a*c*.7,a*s,d.y*a*c*.7);nn-=vec3(d.x*k*a*c,k*a*s*.6,d.y*k*a*c);}`).join('')}n=normalize(nn);return o;}`;
const waveAt=(x,z,t,amp,fx,fz)=>{let y=0,nx=0,nz=0;for(const [dx,dz,a,k] of WAVES){const f=k*(dx*(x+fx)+dz*(z+fz))-Math.sqrt(9.8*k)*t*.55;y+=a*amp*Math.sin(f);nx+=dx*k*a*amp*Math.cos(f);nz+=dz*k*a*amp*Math.cos(f)}return [y,nx,nz]};

GL.ocean=function(U){
  const n=MOBILE?150:230,g=new THREE.BufferGeometry(),pos=new Float32Array((n+1)*(n+1)*3),idx=[];
  const curve=u=>Math.sign(u)*(Math.abs(u)*16+Math.pow(Math.abs(u),4)*420);
  for(let i=0,k=0;i<=n;i++)for(let j=0;j<=n;j++){pos[k++]=curve(j/n*2-1);pos[k++]=0;pos[k++]=curve(i/n*2-1)}
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;idx.push(a,b,a+1,a+1,b,b+1)}
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(idx);
  const m=new THREE.ShaderMaterial({uniforms:U,vertexShader:`${waveGLSL}uniform float uTime;varying vec3 vP;varying vec3 vN;varying float vH;
   void main(){vec3 n;vec3 p=position;float fade=1.-smoothstep(60.,220.,length(p.xz));vec3 w=wave(p.xz,uTime,n)*fade;p+=w;vH=w.y;vN=normalize(mix(vec3(0,1,0),n,fade));vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`precision highp float;${NOISE}${SKY}uniform vec3 uDeep,uShal,uTint;uniform vec2 uFlow;uniform float uWake,uGlow;varying vec3 vP;varying vec3 vN;varying float vH;
   void main(){vec3 V=normalize(cameraPosition-vP);float dist=length(cameraPosition-vP);vec2 q=vP.xz+uFlow;
    float e=.035;float lod=1./(1.+dist*.085);
    mat2 r1=mat2(.8,.6,-.6,.8);
    #define D(p) (vn((p)*vec2(1.3,2.3)+uTime*vec2(.35,.5))*.42+vn(r1*(p)*vec2(3.1,5.2)-uTime*vec2(.5,.4))*.24+vn((p)*vec2(7.,11.)+uTime*vec2(.7,-.9))*.12+vn(r1*(p)*19.-uTime*1.3)*.05)
    float d0=D(q);vec2 dn=vec2(D(q+vec2(e,0.))-d0,D(q+vec2(0.,e))-d0)/e;
    vec3 N=normalize(vN+vec3(-dn.x,0.,-dn.y)*.2*lod);
    float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);F=min(F,.92);
    vec3 R=reflect(-V,N);R.y=sqrt(R.y*R.y+.012);vec3 refl=skyCol(normalize(R));
    float up=smoothstep(-.25,.4,vH);vec3 body=mix(uDeep,uShal,up*.55+max(dot(N,uSun),0.)*.22);
    vec3 c=mix(body,refl,F);
    vec3 H=normalize(uSun+V);float sp=pow(max(dot(N,H),0.),320.)*4.+pow(max(dot(N,H),0.),60.)*.3;c+=uSunC*sp*.8;
    /* reflection of the coloured sail beside the hull */
    float sh=exp(-dot(vP.xz-vec2(.4,-.6),vP.xz-vec2(.4,-.6))*.12);c+=uTint*sh*(.12+F*.5)*(.5+d0);
    /* wake behind the ship (bow faces +z) */
    float along=-vP.z-1.3,lat=abs(vP.x);float w=0.;if(along>0.){float arm=1.15+along*.3;float fadeW=exp(-along*.055);w=exp(-pow((lat-arm)/(.28+along*.035),2.))*fadeW*1.15;w+=exp(-pow(lat/(.75+along*.05),2.))*exp(-along*.13)*.9;}
    float hull=exp(-pow((length(vP.xz*vec2(1.,.5)-vec2(0.,.25))-1.42)/.16,2.))*.7;
    float fo=fbm(q*2.3+vec2(0.,uTime*.2)),fi=fbm(q*6.5-uTime*.12);float foam=(w+hull)*uWake*smoothstep(.36,.72,fo*.6+fi*.55)*1.5+smoothstep(.27,.5,vH+fo*.12-.02)*smoothstep(.45,.75,fi)*.35*lod;
    c=mix(c,mix(vec3(.93,.96,1.),uHor,.25),clamp(foam,0.,.92));c+=uTint*uGlow*w*smoothstep(.4,.7,fi)*.9;
    c=mix(c,skyCol(normalize(vec3(-V.x,.004,-V.z))),1.-exp(-pow(dist*.0092,1.6)));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`});
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;return o};

GL.sky=function(U,sea){const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:U,vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader:`precision highp float;${NOISE}${SKY}uniform vec3 uDeep;varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=skyCol(d);${sea?'c=mix(uDeep*.6,c*1.25,smoothstep(-.03,.03,d.y));':''}if(d.y>.0){vec2 p=d.xz/(d.y+.16);float cl=fbm(p*vec2(.55,1.35)+uTime*.008);cl=smoothstep(.46,.86,cl)*smoothstep(.0,.16,d.y)*uCloud;float s=max(dot(d,uSun),0.);c=mix(c,mix(uMid*1.12+.05,uSunC*.75+uHor*.45,pow(s,3.)*.8+.12),cl*.6);
   vec2 g=d.xz/(d.y+.4)*95.;float st=step(.9875,h21(floor(g)))*smoothstep(.42,.0,length(fract(g)-.5));c+=st*uStars*(.55+.45*sin(uTime*2.+h21(floor(g)+3.)*40.))*smoothstep(.03,.3,d.y);}
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`});const s=new THREE.Mesh(new THREE.SphereGeometry(300,48,32),m);s.frustumCulled=false;s.renderOrder=-1;return s};

/* The ship of the existing site rebuilt in 3D: round silver deck, helm, mast and the original sail artwork */
GL.ship=function(){
  const G=new THREE.Group();
  const steel=new THREE.MeshStandardMaterial({color:0xdfe5f0,metalness:.92,roughness:.24,envMapIntensity:1.25}),chrome=new THREE.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.12,envMapIntensity:1.3}),white=new THREE.MeshStandardMaterial({color:0xf3f6fb,metalness:.15,roughness:.35}),glass=new THREE.MeshStandardMaterial({color:0x101a33,metalness:.7,roughness:.08,envMapIntensity:1.6});
  /* outline: t from 0 (stern) to 1 (bow) */
  const L=6,half=t=>1.62*Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(clamp(t),.66))),.56),sheer=t=>.72+.42*Math.pow(t,2.6),zz=t=>-2.2+L*t;
  const NS=56,NP=16,v=[],id=[];
  for(let i=0;i<=NS;i++){const t=i/NS,b=t>=1?0:half(t),h=sheer(t);for(let j=-NP;j<=NP;j++){const a=j/NP,s=Math.abs(a),y=mix(-.55+.35*t*t,h,Math.pow(s,1.75)),x=Math.sign(a)*b*Math.pow(s,.52)*(1-.1*(1-s));v.push(x,y,zz(t)+(s-1)*.25*(1-2*t)*(t<.5?1:-.6))}}
  const row=2*NP+1;for(let i=0;i<NS;i++)for(let j=0;j<row-1;j++){const a=i*row+j,b=a+row;id.push(a,a+1,b,a+1,b+1,b)}
  const hull=new THREE.BufferGeometry();hull.setAttribute('position',new THREE.Float32BufferAttribute(v,3));hull.setIndex(id);hull.computeVertexNormals();
  const hm=steel.clone();hm.side=THREE.DoubleSide;G.add(new THREE.Mesh(hull,hm));
  /* transom */
  const edge=(off,dy)=>{const pts=[];for(let i=0;i<=NS;i++){const t=i/NS;pts.push(new THREE.Vector3(Math.max(0,half(t)-off),sheer(t)+dy,zz(t)))}for(let i=NS;i>=0;i--){const t=i/NS;pts.push(new THREE.Vector3(-Math.max(0,half(t)-off),sheer(t)+dy,zz(t)))}return pts};
  const shp=new THREE.Shape(edge(.05,0).map(p=>new THREE.Vector2(p.x,p.z)));
  const dg=new THREE.ShapeGeometry(shp,1);{const p=dg.attributes.position,uv=dg.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getY(i);p.setXYZ(i,x,sheer(clamp((z+2.2)/L))-.1,z);uv.setXY(i,x*.8,z*.8)}dg.index.array.reverse();dg.computeVertexNormals()}
  const wood=GL.canvasTex(256,256,(c)=>{c.fillStyle='#b9b0ab';c.fillRect(0,0,256,256);for(let i=0;i<16;i++){c.fillStyle=`rgba(${120+i*5%40},${108+i*7%30},100,${.12+i%3*.06})`;c.fillRect(i*16,0,15,256);c.fillStyle='rgba(40,38,52,.75)';c.fillRect(i*16+15,0,1.6,256);c.fillRect(i*16,(i*67)%256,16,1.4)}});wood.wrapS=wood.wrapT=THREE.RepeatWrapping;
  G.add(new THREE.Mesh(dg,new THREE.MeshStandardMaterial({map:wood,roughness:.55,metalness:.1,side:THREE.DoubleSide})));
  const tube=(pts,r,mat,closed)=>{const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,closed),180,r,8,closed),mat);G.add(m);return m};
  tube(edge(0,0),.05,chrome,true);
  const rl=edge(.07,.36).filter(p=>p.z<2.9);tube(rl.slice(0,rl.length/2),.013,chrome);tube(rl.slice(rl.length/2),.013,chrome);
  const posts=rl.filter((_,i)=>i%5===2),pg=new THREE.InstancedMesh(new THREE.CylinderGeometry(.011,.011,.4,6),chrome,posts.length),M=new THREE.Matrix4();posts.forEach((p,i)=>pg.setMatrixAt(i,M.makeTranslation(p.x,p.y-.18,p.z)));G.add(pg);
  /* low cabin */
  const cab=(sx,sy,sz,y,z,mat)=>{const g=new THREE.SphereGeometry(1,40,20,0,Math.PI*2,0,Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),yy=p.getY(i),zv=p.getZ(i),q=v=>Math.sign(v)*Math.pow(Math.abs(v),.62);p.setXYZ(i,q(x)*sx,Math.pow(yy,.55)*sy,q(zv)*sz)}g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.position.set(0,y,z);G.add(m)};
  cab(.78,.3,.95,.68,1.05,white);cab(.8,.19,.98,.72,1.05,glass);cab(.62,.36,.78,.68,1.05,white);
  [-.5,.5].forEach(x=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.12,20,14),white);b.position.set(x,1.14,.85);G.add(b);const c=new THREE.Mesh(new THREE.CylinderGeometry(.1,.12,.12,20),chrome);c.position.set(x,1.03,.85);G.add(c)});
  /* helm */
  const helm=new THREE.Group();helm.add(new THREE.Mesh(new THREE.TorusGeometry(.32,.016,10,48),chrome));for(let i=0;i<4;i++){const s=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.64,6),chrome);s.rotation.z=i*Math.PI/4;helm.add(s)}helm.position.set(0,1.12,-1.05);G.add(helm);const ped=new THREE.Mesh(new THREE.CylinderGeometry(.05,.1,.5,20),chrome);ped.position.set(0,.85,-1);G.add(ped);
  /* mast + sail. sail image 510x820 -> world */
  const K=6.1/820,X0=-1.94,Y0=.78,SW=510*K,SH=6.1;
  const mast=new THREE.Mesh(new THREE.CylinderGeometry(.055,.11,2.3,20),chrome);mast.position.set(.12,1.75,.55);G.add(mast);
  const nx=26,ny=36,sg=new THREE.PlaneGeometry(SW,SH,nx,ny),base=sg.attributes.position.array.slice();
  const sail=new THREE.Mesh(sg,new THREE.MeshStandardMaterial({map:GL.tex(TEX.sail),side:THREE.DoubleSide,transparent:true,alphaTest:.25,roughness:.5,metalness:0,emissive:0xffffff,emissiveIntensity:.5}));sail.material.emissiveMap=sail.material.map;
  const rig=new THREE.Group();rig.position.set(.12,0,.55);rig.rotation.y=-.5;G.add(rig);sail.position.set(X0+SW/2-.12,Y0+SH/2,0);rig.add(sail);
  /* tip light at image point (629-130, 60-60) */
  const tip=new THREE.Vector3(X0+499*K-.12,Y0+(820-22)*K+.12,.02);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.055,16,12),new THREE.MeshBasicMaterial({color:0x4b86ff}));lamp.position.copy(tip);rig.add(lamp);
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:GL.canvasTex(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(190,215,255,1)');g.addColorStop(.25,'rgba(70,130,255,.55)');g.addColorStop(1,'rgba(40,90,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)}),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));glow.scale.setScalar(.9);glow.position.copy(tip);rig.add(glow);
  
  G.userData={sail,helm,glow,update(t,wind=1){const p=sg.attributes.position;for(let i=0;i<p.count;i++){const x=base[i*3],y=base[i*3+1],u=x/SW+.5,v=y/SH+.5,belly=Math.sin(Math.PI*clamp(u*.9+.05))*Math.sin(Math.PI*clamp(v*.85+.1));p.setZ(i,belly*.62*wind+Math.sin(u*7+v*4-t*3.1)*.035*(.3+u)*wind+Math.sin(v*9-t*2.2)*.014)}p.needsUpdate=true;sg.computeVertexNormals();helm.rotation.z=Math.sin(t*.4)*.5;glow.material.opacity=.7+.3*Math.sin(t*2.6)}};
  return G};

/* Picture panel that appears the way an image model works: noise first, then finer and finer detail, then a verifying scan line */
GL.panel=function(tex,w=1.6,h=1){
  const m=new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,uniforms:{map:{value:tex},uGen:{value:0},uVer:{value:0},uTime:{value:0},uA:{value:1},uAsp:{value:w/h},uHot:{value:0}},
   vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`precision highp float;uniform sampler2D map;uniform float uGen,uVer,uTime,uA,uAsp,uHot;varying vec2 vU;${NOISE}
   float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
   vec3 pal(float t){return mix(mix(vec3(.02,.12,.95),vec3(.45,.16,.95),smoothstep(0.,.5,t)),mix(vec3(.95,.12,.62),vec3(.75,.92,1.),smoothstep(.7,1.,t)),smoothstep(.45,.8,t));}
   void main(){vec2 p=(vU-.5)*vec2(uAsp,1.);float d=box(p,vec2(uAsp*.5,.5),.055);float aa=fwidth(d);float a=1.-smoothstep(-aa,aa,d);if(a<.01)discard;
    float g=clamp(uGen,0.,1.);float res=mix(9.,260.,pow(g,2.4));vec2 cell=floor(vU*vec2(uAsp,1.)*res);vec2 uvq=(cell+.5)/(vec2(uAsp,1.)*res);
    float fr=floor(uTime*9.);float n=h21(cell+fr*.37);vec2 uvs=mix(uvq,vU,smoothstep(.72,1.,g));
    float un=1.-uVer;float line=1.-uVer*1.12+.06;float done=smoothstep(line-.004,line+.004,vU.y);
    float sh=.006*(1.-done)*smoothstep(.6,1.,g);vec3 img=vec3(texture2D(map,uvs+vec2(sh,0.)).r,texture2D(map,uvs).g,texture2D(map,uvs-vec2(sh,0.)).b);
    img=mix(img*vec3(.82,.8,1.05)+vec3(.02,.0,.06),img,done);
    vec3 nz=pal(fract(n*.8+cell.x*.013+cell.y*.021));float k=smoothstep(.0,.9,g);k=clamp(k*1.25-n*.35*(1.-k),0.,1.);vec3 c=mix(nz,img,k);
    float on=step(.001,uVer)*step(uVer,.999);c+=vec3(.35,.72,1.)*exp(-abs(vU.y-line)*70.)*on*1.4;
    float edge=smoothstep(-.02,-.006,d);c=mix(c,mix(vec3(1.),vec3(.45,.8,1.),done),edge*mix(.25,.95,done));c+=uHot*.12;
    float in0=smoothstep(0.,.12,uGen);gl_FragColor=vec4(c,a*uA*in0);
    #include <colorspace_fragment>
   }`});
  const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);return o};
GL.fandomTex=()=>GL.canvasTex(960,600,(c,w,h)=>V.draw(c.canvas,'fandom',2.4));
