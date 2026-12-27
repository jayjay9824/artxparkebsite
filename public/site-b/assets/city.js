/* Concept B: the original logo as a floating studio city. Letter outlines come straight from the logo SVG. */
GL.city=function(r,labs){
 r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
 const C={sea:'#2460f0',deep:'#1746cf',white:'#ffffff',coral:'#ff5a47',yel:'#ffc62e',aqua:'#43d6e6',pink:'#ff86c2',vio:'#7a4dff',ink:'#0d1440',mint:'#3ddc97'};
 const scene=new THREE.Scene();scene.background=new THREE.Color(C.sea);const city=new THREE.Group();scene.add(city);const WH=.8;
 const cam=new THREE.PerspectiveCamera(20,1,1,600);cam.up.set(0,0,-1);
 const sun=new THREE.DirectionalLight('#fff4e2',3.1);sun.position.set(-16,34,14);sun.castShadow=true;sun.shadow.mapSize.set(MOBILE?1536:2560,MOBILE?1536:2560);Object.assign(sun.shadow.camera,{left:-24,right:24,top:22,bottom:-22,near:4,far:90});sun.shadow.bias=-.0012;sun.shadow.normalBias=.07;scene.add(sun,sun.target,new THREE.HemisphereLight('#ffffff','#7fa4ff',1.65));
 {const es=new THREE.Scene();es.background=new THREE.Color('#dfe9ff');const b=new THREE.Mesh(new THREE.BoxGeometry(60,8,60),new THREE.MeshBasicMaterial({color:'#2f5fe0',side:THREE.BackSide}));b.position.y=-12;es.add(b);const w=new THREE.Mesh(new THREE.BoxGeometry(14,3,1),new THREE.MeshBasicMaterial({color:'#ffffff'}));w.position.set(0,9,-10);es.add(w);const pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromScene(es,.02).texture;scene.environmentIntensity=.55}
 const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.62,metalness:0,...o}),emi=(c,i=1)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i,roughness:.5});
 const mesh=(g,m,x=0,y=0,z=0,p=scene)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
 /* sea */
 const sx=MOBILE?90:130,sz=MOBILE?90:90,sg=new THREE.PlaneGeometry(150,110,sx,sz);sg.rotateX(-Math.PI/2);const sb=sg.attributes.position.array.slice(),sea=new THREE.Mesh(sg,new THREE.MeshStandardMaterial({color:'#1645cf',flatShading:true,roughness:.85,metalness:0}));sea.receiveShadow=true;scene.add(sea);
 /* wake: Kelvin wave pattern (diverging + transverse waves) laid along the route the ship has really sailed.
    drawn on one small transparent sheet just behind the hull; bends with the turn, widens and dies out */
 const WN=18,WSTEP=.5,W0={uP:{value:Array.from({length:WN},()=>new THREE.Vector2())},uT:{value:0},uPix:{value:.03}};
 const wakeM=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:W0,transparent:true,depthWrite:false,premultipliedAlpha:true,
  vertexShader:'varying vec2 vSea;void main(){vec4 w=modelMatrix*vec4(position,1.);vSea=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`precision highp float;varying vec2 vSea;uniform vec2 uP[${WN}];uniform float uT,uPix;
   float wh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float wn(vec2 p){p+=200.;vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
   void main(){vec2 p=vSea;
    float best=1e9,s=0.,run=0.;
    for(int i=0;i<${WN-1};i++){vec2 a=uP[i],e=uP[i+1]-a;float l=max(length(e),1e-4),h=clamp(dot(p-a,e)/(l*l),0.,1.);vec2 q=p-a-e*h;float d=dot(q,q);if(d<best){best=d;s=run+h*l;}run+=l;}
    float life=exp(-s*.16)*(1.-smoothstep(3.6,8.2,s))*smoothstep(.3,1.6,s);
    if(life<.004)discard;
    float K=4.6,v=max(sqrt(best)*1.18+(wn(p*.8+uT*.1)-.5)*.16,.012),x=s+.25;
    float r=v*2.8284/x,root=sqrt(max(x*x-8.*v*v,0.)),m=min(r,1.);
    float qd=(x+root)/(4.*v),qt=2.*v/(x+root);
    float pd=K*(x-v*qd)*sqrt(1.+qd*qd),pt=K*(x-v*qt)*sqrt(1.+qt*qt);
    float inside=r<1.?1.:exp(-(r-1.)*9.);
    float sharp=1.-smoothstep(.7,1.7,K*(1.+qd*qd)*uPix);
    float hd=cos(pd)*(.14+.8*exp(-(1.-m)*3.2))*sharp*exp(-max(qd-1.5,0.)*.7),ht=cos(pt)*.4*(1.-.5*m);
    float w=(hd+ht)*inside*life*(.6+.6*wn(p*1.5-uT*.1));
    float cw=.3+s*.05,churn=exp(-v*v/(cw*cw))*exp(-s*.38)*smoothstep(1.5,2.6,s);
    float froth=churn*smoothstep(.35,.85,wn(p*4.+uT*.2)*.6+wn(p*9.-uT*.25)*.45);
    vec4 o=vec4(0.);float a=clamp(w*.95,0.,.55);o=vec4(vec3(.66,.78,1.)*a,a);
    a=clamp(-w*.8,0.,.42);o=o*(1.-a)+vec4(vec3(.08,.24,.82)*a,a);
    a=clamp(froth*.7,0.,.5);o=o*(1.-a)+vec4(vec3(.9,.95,1.)*a,a);
    gl_FragColor=o;}`}));
 wakeM.frustumCulled=false;scene.add(wakeM);
 const wakeTrail=(an,rx,rz,z0,X,Z,yaw)=>{const P=W0.uP.value,bow=1.5;P[0].set(X+Math.sin(yaw)*bow,Z+Math.cos(yaw)*bow);P[1].set(X,Z);let a=an,px=X,pz=Z,d=0,n=2;
  for(let k=0;k<1500&&n<WN;k++){a+=.004;const x=Math.cos(a)*rx,z=Math.sin(a)*rz+z0;d+=Math.hypot(x-px,z-pz);px=x;pz=z;if(d>=WSTEP){P[n++].set(x,z);d=0}}
  let x0=1e9,z1=1e9,x1=-1e9,z2=-1e9;P.forEach(q=>{x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);z1=Math.min(z1,q.y);z2=Math.max(z2,q.y)});const g=3.2;wakeM.position.set((x0+x1)/2,.16,(z1+z2)/2);wakeM.scale.set(x1-x0+g*2,1,z2-z1+g*2)};
 /* original logo shapes */
 const SC=1/60,data=new SVGLoader().parse(window.LOGO_SVG.replace(/currentColor/g,'#ffffff')),shapes=[];data.paths.forEach(p=>SVGLoader.createShapes(p).forEach(s=>shapes.push(s)));
 const flat=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,(x-819)*SC,z,(y-570)*SC)}for(let i=0;i<p.count;i+=3){for(const a of [p]){const b=[a.getX(i+1),a.getY(i+1),a.getZ(i+1)];a.setXYZ(i+1,a.getX(i+2),a.getY(i+2),a.getZ(i+2));a.setXYZ(i+2,...b)}}g.deleteAttribute('normal');g.computeVertexNormals();return g};
 const ext=(d)=>{let g=new THREE.ExtrudeGeometry(shapes,{depth:d,bevelEnabled:false,curveSegments:10});if(g.index)g=g.toNonIndexed();return flat(g)};
 const base=mesh(ext(.42),mat('#e9eefc'),0,-.2,0,city);
 const floor=mesh(ext(.04),mat('#ffc9b4'),0,.23,0,city);floor.castShadow=false;
 const lid=mesh(ext(.3),[mat('#ffffff',{roughness:.35}),mat('#ffffff',{roughness:.35})],0,WH,0,city);
 /* walls */
 const wp=[],wi=[],outs=[];shapes.forEach(s=>{const e=s.extractPoints(10);[e.shape,...e.holes].forEach(o=>{outs.push(o);o.forEach((a,i)=>{const b=o[(i+1)%o.length],n=wp.length/3,X=v=>(v.x-819)*SC,Z=v=>(v.y-570)*SC;wp.push(X(a),.2,Z(a),X(b),.2,Z(b),X(a),WH,Z(a),X(b),WH,Z(b));wi.push(n,n+1,n+2,n+1,n+3,n+2)})})});
 const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));wg.setIndex(wi);wg.computeVertexNormals();const wall=mesh(wg,mat('#ffffff',{side:THREE.DoubleSide,roughness:.5}),0,0,0,city);
 /* interior points, tested against the real outlines */
 const inside=(x,y)=>shapes.some(s=>{const e=s._e||(s._e=s.extractPoints(6));const pip=o=>{let c=false;for(let i=0,j=o.length-1;i<o.length;j=i++)if((o[i].y>y)!==(o[j].y>y)&&x<(o[j].x-o[i].x)*(y-o[i].y)/(o[j].y-o[i].y)+o[i].x)c=!c;return c};return pip(e.shape)&&!e.holes.some(pip)});
 const clear=(x,y)=>{let m=1e9;outs.forEach(o=>o.forEach((a,i)=>{const b=o[(i+1)%o.length],dx=b.x-a.x,dy=b.y-a.y,t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)),d=Math.hypot(x-a.x-t*dx,y-a.y-t*dy);if(d<m)m=d}));return m};
 let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 const pts=[];for(let y=388;y<755;y+=21)for(let x=6;x<1634;x+=21){const X=x+(rnd()-.5)*5,Y=y+(rnd()-.5)*5;if(inside(X,Y)){const d=clear(X,Y);if(d>9)pts.push([(X-819)*SC,(Y-570)*SC,d*SC])}}
 const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S3=new THREE.Vector3(1,1,1),V3=new THREE.Vector3(),COL=new THREE.Color(),pal=[C.coral,C.yel,C.aqua,C.pink,C.vio,C.mint];
 const inst=(g,m,list,cast=true,parent=scene)=>{const o=new THREE.InstancedMesh(g,m,Math.max(1,list.length));o.count=list.length;list.forEach((l,i)=>{E.set(0,l.r||0,0);Q.setFromEuler(E);S3.setScalar(l.s||1);o.setMatrixAt(i,M.compose(V3.set(l.x,l.y,l.z),Q,S3));if(l.c)o.setColorAt(i,COL.set(l.c))});o.castShadow=cast;o.receiveShadow=true;o.frustumCulled=false;parent.add(o);return o};
 const desk=[],scr=[],ppl=[],rack=[],pot=[],leaf=[],lite=[],rug=[],head=[],src=[];const room=new THREE.Group();city.add(room);
 pts.forEach(([x,z,d],i)=>{const k=rnd(),r=rnd()*6.28,c=pal[(Math.floor((x+14)/4.2)+Math.floor(rnd()*2))%6];
  if(k<.33){desk.push({x,y:.36,z,r});scr.push({x:x+Math.sin(r)*.02,y:.55,z:z+Math.cos(r)*.02,r,c:rnd()<.5?c:'#8ff0ff'});if(d>.24){const px=x+Math.sin(r)*.24,pz=z+Math.cos(r)*.24;ppl.push({x:px,z:pz,c});}src.push([x,z])}
  else if(k<.55){ppl.push({x,z,c,walk:1});if(rnd()<.35)rug.push({x,y:.275,z,c})}
  else if(k<.67)rack.push({x,y:.52,z,r:0,c});else if(k<.8){pot.push({x,y:.33,z});leaf.push({x,y:.52,z,c:rnd()<.5?C.mint:'#1fb77a'})}
  else if(k<.9)lite.push({x,y:.55,z,r,c:'#fff3c2'})});
 inst(new THREE.BoxGeometry(.34,.18,.17),mat('#ffffff'),desk,true,room);inst(new THREE.BoxGeometry(.28,.18,.025),emi('#ffffff',.25),scr,true,room);inst(new THREE.BoxGeometry(.19,.52,.19),mat('#ffffff'),rack,true,room);
 inst(new THREE.CylinderGeometry(.06,.045,.12,8),mat('#ffffff'),pot,true,room);inst(new THREE.IcosahedronGeometry(.12,0),mat('#ffffff',{flatShading:true}),leaf,true,room);inst(new THREE.CylinderGeometry(.24,.24,.012,20),mat('#ffffff'),rug,false,room);
 inst(new THREE.CylinderGeometry(.01,.02,.6,6),mat(C.ink),lite,true,room);inst(new THREE.BoxGeometry(.16,.11,.05),emi('#fff1b8',1.2),lite.map(l=>({...l,y:.88})),true,room);
 const body=inst(new THREE.CapsuleGeometry(.048,.13,3,8),mat('#ffffff'),ppl.map(p=>({...p,y:.38})),true,room),heads=inst(new THREE.SphereGeometry(.05,10,8),mat('#ffd3b5'),ppl.map(p=>({x:p.x,y:.53,z:p.z})),true,room);
 /* verifying gate above the X of the logo */
 const GX=(712-819)*SC,GZ=(548-570)*SC,gate=new THREE.Group();gate.position.set(GX,3.3,GZ);const ring=mesh(new THREE.TorusGeometry(1.25,.09,14,64),emi('#ffffff',.7),0,0,0,gate),ring2=mesh(new THREE.TorusGeometry(1.5,.03,8,64),emi(C.aqua,1),0,0,0,gate);const film=new THREE.Mesh(new THREE.CircleGeometry(1.2,48),new THREE.MeshBasicMaterial({color:'#9ff2ff',transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));gate.add(film);scene.add(gate);
 /* five project islands */
 const isl=[],cy=(r1,r2,h,m,x,y,z,g,s=32)=>mesh(new THREE.CylinderGeometry(r1,r2,h,s),m,x,y,z,g),bx=(w,h,d,m,x,y,z,g)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,g);
 const person=(g,x,z,c,y=.3,s=1)=>{mesh(new THREE.CapsuleGeometry(.07*s,.18*s,3,8),mat(c),x,y+.14*s,z,g);mesh(new THREE.SphereGeometry(.07*s,10,8),mat('#ffd3b5'),x,y+.36*s,z,g)};
 const pic=(k)=>new THREE.MeshBasicMaterial({map:GL.tex(TEX[k]),toneMapped:false});
 const mk=[g=>{cy(2.1,1.9,.5,mat('#3a2a63'),0,0,0,g,48);const s=bx(2.9,1.86,.12,mat('#1b1430'),0,1.35,-.75,g);const p=new THREE.Mesh(new THREE.PlaneGeometry(2.74,1.71),pic('cip'));p.position.set(0,1.35,-.68);g.add(p);bx(2.2,.32,.5,mat('#ffffff'),0,.42,.45,g);[-.7,0,.7].forEach((x,i)=>{bx(.5,.34,.04,emi(pal[i+2],.35),x,.78,.35,g);person(g,x,1.02,pal[i],.26)});bx(.2,.2,.2,mat(C.coral),1.5,.36,.8,g)},
  g=>{cy(2.1,1.9,.5,mat('#e8edff'),0,0,0,g,48);bx(2.5,.06,1.5,mat('#35c26a'),0,.3,.1,g);bx(2.5,.065,.02,mat('#fff'),0,.3,.1,g).scale.x=.01;const cc=new THREE.Mesh(new THREE.RingGeometry(.26,.29,32),mat('#fff'));cc.rotation.x=-Math.PI/2;cc.position.set(0,.34,.1);g.add(cc);for(let k=0;k<4;k++)bx(3.1-k*.12,.2,.26,mat(k%2?'#ffffff':'#c9d5ff'),0,.36+k*.2,-.95-k*.24,g);const led=bx(2.6,.34,.06,new THREE.MeshBasicMaterial({map:GL.canvasTex(1024,128,(c,w,h)=>{const q=c.createLinearGradient(0,0,w,0);['#2460f0','#7a4dff','#ff4fa3','#ffc62e','#2460f0'].forEach((a,i)=>q.addColorStop(i/4,a));c.fillStyle=q;c.fillRect(0,0,w,h);const im=new Image();im.onload=()=>{for(let i=0;i<4;i++)c.drawImage(im,60+i*256,10,132,108);led.material.map.needsUpdate=true};im.src=TEX.symbol})}),0,.5,-.72,g);g.userData.led=led;[-1.15,1.15].forEach(x=>bx(.03,.3,.5,mat('#fff'),x,.46,.1,g));[[-.5,.2,C.coral],[.2,-.1,C.coral],[.6,.4,C.ink],[-.1,.5,C.ink]].forEach(a=>person(g,...a,.32));[-1.6,1.6].forEach(x=>{cy(.04,.05,2,mat('#dfe6ff'),x,1.2,-1,g,8);bx(.5,.26,.08,emi('#fff7d6',1),x,2.2,-.95,g)})},
  /* IDVELA: a toy film set. An actor is filmed on a round stage; behind, three chunky film frames show the same character moving,
     and a ring like the one above the logo looks at each frame in turn. Toy figures only: no faces and no product screen */
  g=>{cy(2.1,1.9,.5,mat('#ff7fb8'),0,0,0,g,48);const U={f:[]},ink='#2a1a5e',hero=(p,x,y,z,s)=>{const o=new THREE.Group();o.position.set(x,y,z);o.scale.setScalar(s);p.add(o);mesh(new THREE.CapsuleGeometry(.1,.2,4,12),mat(C.yel),0,.2,0,o);mesh(new THREE.SphereGeometry(.105,14,12),mat('#ffd3b5'),0,.5,0,o);[-1,1].forEach(k=>{const a=mesh(new THREE.CapsuleGeometry(.032,.15,3,8),mat(C.yel),k*.135,.29,0,o);a.rotation.z=k*.5});return o};
    [[-1.27,-.42,.5,1,C.aqua],[0,-.86,0,1.12,C.vio],[1.27,-.42,-.5,1,C.coral]].forEach(([x,z,r,s,c],n)=>{const f=new THREE.Group();f.position.set(x,.25,z);f.rotation.y=r;f.scale.setScalar(s);g.add(f);
      const W=1.24,H=1.5,B=.27;[[0,H-B/2,W,B],[0,B/2,W,B]].forEach(([a,b,w,h])=>bx(w,h,.24,mat(ink),a,b,0,f));[-1,1].forEach(k=>bx(.1,H,.24,mat(ink),k*(W/2-.05),H/2,0,f));bx(W-.16,H-.4,.07,emi(c,.28),0,H/2,-.07,f);for(let i=0;i<5;i++)[B/2,H-B/2].forEach(y=>bx(.13,.12,.05,mat('#ffffff'),-.46+i*.23,y,.115,f));
      U.f.push([f,hero(f,0,B,.06,1.42)])});
    U.ring=new THREE.Group();g.add(U.ring);mesh(new THREE.TorusGeometry(.6,.065,12,44),emi('#ffffff',.55),0,0,0,U.ring);mesh(new THREE.TorusGeometry(.72,.022,8,44),emi(C.aqua,.9),0,0,0,U.ring);const gl=new THREE.Mesh(new THREE.CircleGeometry(.57,36),new THREE.MeshBasicMaterial({color:'#9ff2ff',transparent:true,opacity:.24,side:THREE.DoubleSide,depthWrite:false}));U.ring.add(gl);
    /* the stage, the actor and the camera */
    cy(.58,.62,.14,mat(C.vio),-.62,.32,.82,g,40);cy(.46,.46,.05,mat('#ffffff'),-.62,.405,.82,g,40);U.actor=hero(g,-.62,.43,.82,1.25);
    const cam3=new THREE.Group();cam3.position.set(.66,.25,.98);cam3.rotation.y=-1.42;g.add(cam3);[0,2.1,4.2].forEach(a=>{const l=cy(.03,.035,.62,mat(C.ink),Math.sin(a)*.13,.28,Math.cos(a)*.13,cam3,8);l.rotation.set(Math.cos(a)*.42,0,-Math.sin(a)*.42)});bx(.3,.3,.48,mat('#ffffff'),0,.72,0,cam3);const ln=cy(.11,.13,.2,mat(C.ink),0,.72,.32,cam3,20);ln.rotation.x=Math.PI/2;[-.12,.13].forEach(z=>{const r=cy(.15,.15,.09,mat(C.coral),0,.98,z,cam3,24);r.rotation.z=Math.PI/2});
    person(g,1.2,.98,C.aqua,.26);
    g.userData.run=t=>{const s=(t*.32)%4,k=Math.min(2,s<3?s:Math.max(0,(4-s)*2.99)),i=Math.floor(k),q=ss(.62,1,k-i),n=Math.min(2,i+1),m=(a,b)=>a+(b-a)*q,A=U.f[i][0],Z=U.f[n][0],r=m(A.rotation.y,Z.rotation.y),x=m(A.position.x,Z.position.x),z=m(A.position.z,Z.position.z);U.ring.rotation.y=r;U.ring.position.set(x+Math.sin(r)*.3,1.05+Math.sin(t*1.6)*.05,z+Math.cos(r)*.3);
      U.f.forEach(([f,h],j)=>{const w=t*2.2+j*.9;h.position.y=.27+Math.abs(Math.sin(w))*.1;h.rotation.z=[.2,0,-.2][j]+Math.sin(w)*.08});U.actor.position.y=.43+Math.abs(Math.sin(t*2.2))*.1;U.actor.rotation.y=Math.sin(t*1.1)*.4;U.actor.rotation.z=Math.sin(t*2.2)*.08;}},
  g=>{cy(2.1,1.9,.5,mat('#8fdc8a'),0,0,0,g,48);const hill=mesh(new THREE.SphereGeometry(.95,20,12),mat('#5cc26b',{flatShading:true}),-.75,.1,-.75,g);hill.scale.y=.75;cy(.1,.15,1.15,mat('#f4f6ff'),-.75,1.3,-.75,g,16);cy(.33,.24,.2,mat('#ffffff'),-.75,1.9,-.75,g,20);cy(.26,.33,.12,mat(C.coral),-.75,2.06,-.75,g,20);cy(.02,.05,.75,mat(C.coral),-.75,2.45,-.75,g,8);
    const han=(x,z,s,r)=>{const h=new THREE.Group();h.position.set(x,.25,z);h.rotation.y=r;h.scale.setScalar(s);g.add(h);bx(1.2,.14,.8,mat('#d9d3c7'),0,.07,0,h);bx(.98,.4,.6,mat('#fff3dc'),0,.34,0,h);[-.45,-.15,.15,.45].forEach(a=>bx(.06,.42,.05,mat('#c4452f'),a,.34,.32,h));const rf=new THREE.Shape();rf.moveTo(-.86,.0);rf.quadraticCurveTo(-.4,.06,-.3,.36);rf.lineTo(.3,.36);rf.quadraticCurveTo(.4,.06,.86,0);const rg=new THREE.ExtrudeGeometry(rf,{depth:.95,bevelEnabled:false});rg.translate(0,0,-.475);mesh(rg,mat('#3b4a66'),0,.54,0,h);bx(.72,.08,.1,mat('#2a3650'),0,.92,0,h)};han(.6,-.3,1,-.2);han(-.7,.75,.75,.35);han(.75,.95,.7,-.5);for(let i=0;i<9;i++){const a=i*.7+.4,R=1.65;mesh(new THREE.IcosahedronGeometry(.17,0),mat(i%3?'#2fae5d':'#ff9ecb',{flatShading:true}),Math.cos(a)*R,.42,Math.sin(a)*R,g)}},
  g=>{cy(2.1,1.9,.5,mat('#17315f'),0,0,0,g,48);const G=new THREE.CylinderGeometry(1.7,1.7,1.7,48,1,true,Math.PI*.68,Math.PI*.64);const m=new THREE.MeshBasicMaterial({map:GL.tex(TEX.studio),side:THREE.BackSide,toneMapped:false});m.map.wrapS=THREE.RepeatWrapping;m.map.repeat.x=-1;const w=new THREE.Mesh(G,m);w.position.set(0,1.15,0);g.add(w);bx(.5,.12,.34,mat(C.ink),-.6,.34,.7,g);bx(.07,.6,.07,mat(C.ink),-.6,.66,.7,g);const arm=bx(1.1,.06,.06,mat(C.ink),-.25,1.02,.55,g);arm.rotation.y=.4;arm.rotation.z=.16;bx(.26,.17,.17,mat(C.coral),.28,1.14,.34,g);[1.35,-1.45].forEach(x=>{cy(.02,.03,1.2,mat(C.ink),x,.8,.45,g,6);bx(.36,.42,.06,emi('#fff6dc',1),x,1.5,.45,g)});person(g,.75,.85,C.yel,.26);person(g,1.05,.55,C.mint,.26)}];
 mk.forEach((f,i)=>{const g=new THREE.Group();g.userData.i=i;scene.add(g);f(g);isl.push(g)});for(let i=0;i<120;i++)rnd();/* keeps the block pattern of the earlier scenes as it was */
 /* small ripples of foam */
 const foam=isl.map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(2.12,2.3,48),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.6}));m.rotation.x=-Math.PI/2;scene.add(m);return m});
 /* data blocks: letters -> gate -> islands */
 const NB=MOBILE?70:130,bk=new THREE.InstancedMesh(new THREE.BoxGeometry(.26,.26,.26),mat('#ffffff',{roughness:.35}),NB);bk.castShadow=true;bk.frustumCulled=false;scene.add(bk);const bd=Array.from({length:NB},(_,i)=>({s:src[Math.floor(rnd()*src.length)]||[0,0],t:i%isl.length,o:i/NB,c:pal[i%6],r:rnd()}));bk.setColorAt(0,COL.set('#fff'));
 const ship=GL.ship();ship.scale.set(-.62,.62,.62);ship.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(ship);
 let asp=1,W=1,H=1,port=false,hot=-1;const lay=()=>isl.forEach((g,i)=>{/* five islands: 2-1-2 on tall screens, 3-2 on square ones, one row on wide ones */const sx=[-1,1,0,-1,1][i],row=[0,0,1,2,2][i];if(mob&&!wide){g.position.set(sx*clamp(asp*7.4,3.3,5.2),0,23+row*8.4)}else if(port){g.position.set(sx*2.95,0,7+row*7)}else if(midL)g.position.set(i<3?(i-1)*6.6:(i-3.5)*6.6,0,7.4+(i<3?0:6.6));else g.position.set((i-2)*6.1,0,8.1+Math.abs(i-2)*-.6);hits[i].position.set(g.position.x,1.1,g.position.z)});
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),D=new THREE.Vector3();
 /* selection: fixed, invisible hit areas so a target never slips away from the pointer */
 let calm=0,midL=false;const hits=isl.map((_,i)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(2.35,2.35,2.3,20));m.visible=false;m.userData.i=i;scene.add(m);return m});
 /* ---- phones: the camera is fitted to the free space left by the text, so nothing is cut at the edges ---- */
 let mob=false,wide=false,shot=null;
 const aim=(x,z,d,tl,tn)=>{cam.position.set(x+Math.sin(tn)*Math.sin(tl)*d,Math.cos(tl)*d,z+Math.cos(tn)*Math.sin(tl)*d);if(tl<.001)cam.position.z+=.0001;cam.up.set(-Math.sin(tn)*(tl<.2?tl*5:1),tl>.2?.4:0,-1);cam.lookAt(x,0,z);cam.setViewOffset(W,H,0,0,W,H);cam.updateMatrixWorld()};
 /* pts: world points that must be visible, R: free rectangle in pixels [x,y,w,h] */
 const fit=(pts,tl,tn,R)=>{let x=0,z=0,d=120;const q=new THREE.Vector3(),bb=()=>{aim(x,z,d,tl,tn);let a=1e9,b=1e9,c=-1e9,e=-1e9;for(const p of pts){q.set(p[0],p[1],p[2]).project(cam);const u=(q.x+1)/2*W,v=(1-q.y)/2*H;a=Math.min(a,u);c=Math.max(c,u);b=Math.min(b,v);e=Math.max(e,v)}return [a,b,c,e]};
  for(let i=0;i<16;i++){let b=bb();d=clamp(d*Math.max((b[2]-b[0])/R[2],(b[3]-b[1])/R[3]),16,420);b=bb();const u=2*Math.tan(Math.PI/18)*d/H,ex=(R[0]+R[2]/2-(b[0]+b[2])/2)*u,ey=(R[1]+R[3]/2-(b[1]+b[3])/2)*u/Math.max(.3,Math.cos(tl));x+=-Math.cos(tn)*ex-Math.sin(tn)*ey;z+=Math.sin(tn)*ex-Math.cos(tn)*ey}return [x,z,d,tl,tn]};
 const word=[];scene.updateMatrixWorld(true);{const a=lid.geometry.attributes.position,q=new THREE.Vector3(),P=[];for(let i=0;i<a.count;i++){q.fromBufferAttribute(a,i).applyMatrix4(lid.matrixWorld);P.push([q.x,q.z])}/* outermost points only */for(let k=0;k<40;k++){const c=Math.cos(k*Math.PI/20),s=Math.sin(k*Math.PI/20);let b=P[0],m=-1e9;for(const e of P){const v=e[0]*c+e[1]*s;if(v>m){m=v;b=e}}word.push([b[0],0,b[1]],[b[0],.85,b[1]])}}const gateTop=[[GX-2.4,6,GZ],[GX+2.4,6,GZ]];
 const plan=()=>{if(!mob)return;const m=16,E=id=>$(id),nav=E('#nav').offsetHeight,vb=E('#prog'),bot=vb.offsetTop,top=nav+6,right=id=>{const x=E(id);return x.offsetLeft+x.offsetWidth};
  const zone=(id,k=0)=>wide?[right(id)+18,top,W-m-right(id)-18,H-top-14]:[m+k,top,W-2*(m+k),E(id).offsetTop-top-14];
  const A=fit(word,0,0,wide?zone('#t0'):zone('#t0',W*.055)),B=fit(word,.5,wide?.2:.5,zone('#t1')),Cc=fit(word,.52,wide?.35:1.08,zone('#t2')),Dd=fit([...word,...gateTop],.62,wide?-.25:1.16,zone('#t3'));
  const ip=isl.flatMap(g=>{const {x,z}=g.position;return [[x-2.4,0,z],[x+2.4,0,z],[x,2.7,z-1.2],[x,0,z+2.4]]}),lab=labs[0]?labs[0].offsetHeight:40;
  const F=fit(wide?[...word,...ip]:ip,wide?.8:.6,0,wide?[m,top,W-2*m,bot-top-lab-14]:[m,top+4,W-2*m,E('#t4').offsetTop-top-lab-24]);
  const O=fit([...word,...ip],.62,0,[m+6,top,W-2*m-12,H-top-90]);
  shot=[[0,A],[.1,A],[.23,B],[.31,B],[.42,Cc],[.49,Cc],[.6,Dd],[.69,Dd],[.76,wide?F:O],[.84,F],[1,F]]};
 addEventListener('axp-lang',()=>requestAnimationFrame(plan));if(document.fonts&&document.fonts.ready)document.fonts.ready.then(plan);
 const api={scene,camera:cam,isl,hits,set hot(i){hot=i},
  resize(w,h){W=w;H=h;asp=w/h;port=asp<.85;midL=!port&&asp<1.3;labs.forEach(l=>{if(l)l._w=0});wide=MOBILE&&h<=500&&asp>1.2;mob=wide||(port&&w<=820);sea.scale.set(mob?2.4:1,1,mob?2.4:1);cam.aspect=asp;cam.updateProjectionMatrix();lay();plan()},
  frame(p,t,ptr){
   /* camera: [target x, target z, distance, tilt from vertical, turn] */
   const k=port?[[0,[0,0,176,0,0]],[.1,[0,0,170,.0,0]],[.27,[-6.6,.4,66,.56,.25]],[.42,[-9.2,.2,40,.6,.3]],[.6,[GX+.4,.2,46,.7,-.3]],[.78,[0,14.4,92,.6,0]],[1,[0,14.4,88,.62,0]]]
    :[[0,[0,0,64,0,0]],[.09,[0,0,62,0,0]],[.27,[-2.2,2,56,.66,.3]],[.43,[-8.4,1.2,25,.58,.34]],[.62,[GX-2.4,.4,30,.74,-.26]],[.79,[0,6.4,53,.86,0]],[1,[0,6.6,50.5,.9,0]]];
   const v=GL.key(mob&&shot?shot:k,p).slice(),end=ss(.66,.8,p),px=1-end,tl=v[3]+ptr.y*.03*(p>.2?1:0)*px,tn=v[4]+ptr.x*-.06*(p>.12?1:0)*px;
   /* results: every island fits the frame, and the view no longer follows the pointer */
   if(!mob&&!port&&end>0){if(midL){v[1]=mix(v[1],9.4,end);v[2]*=mix(1,Math.max(1.12,1.36/asp),end)}else v[2]*=mix(1,Math.max(1,1.86/asp),end)}calm+=((hot>=0?1:0)-calm)*.2;D.set(v[0],0,v[1]);
   if(mob){aim(v[0],v[1],v[2],v[3],v[4]);const sz=wide?0:v[1]*ss(.69,.83,p);sun.position.z=14+sz;sun.target.position.z=sz}else{cam.position.set(D.x+Math.sin(tn)*Math.sin(tl)*v[2],Math.cos(tl)*v[2],D.z+Math.cos(tn)*Math.sin(tl)*v[2]);if(tl<.001)cam.position.z+=.0001;cam.up.set(-Math.sin(tn)*(tl<.2?tl*5:1),tl>.2?.4:0,-1);cam.lookAt(D);{const sh=GL.key(port?[[0,.16],[.12,.16],[.27,.06],[.8,.07]]:[[0,.215],[.1,.215],[.27,0]],p);cam.setViewOffset(W,H,0,H*sh,W,H)}cam.updateMatrixWorld();if(sun.target.position.z){sun.position.z=14;sun.target.position.z=0}}
   const f=sg.attributes.position,am=mix(.05,.3,ss(.08,.25,p));for(let i=0;i<f.count;i++){const x=sb[i*3],z=sb[i*3+2];f.array[i*3+1]=am*(Math.sin(x*.55+t*1.1)*.5+Math.sin(z*.8-t*.9+x*.2)*.5+Math.sin((x+z)*1.3+t*1.7)*.25)-.18}f.needsUpdate=true;
   /* lid */
   const L=mob?ss(.325,.43,p):ss(.24,.4,p);city.scale.y=mix(.02,1,ss(.1,.24,p));lid.position.y=WH+L*L*15;lid.rotation.x=-L*.35;lid.position.z=-L*9;const fade=mob?1-ss(.33,.385,p):1-ss(.31,.41,p);lid.material.forEach(m=>{m.transparent=fade<1;m.opacity=fade});lid.visible=fade>.01;lid.castShadow=fade>.6;room.visible=p>.2;
   const R=.0;ppl.forEach((q,i)=>{const y=.38+Math.abs(Math.sin(t*3+i))*.02,r=q.walk?Math.sin(t*.5+i)*.09:0;M.makeTranslation(q.x+r,y,q.z);body.setMatrixAt(i,M);M.makeTranslation(q.x+r,y+.155,q.z);heads.setMatrixAt(i,M)});body.instanceMatrix.needsUpdate=heads.instanceMatrix.needsUpdate=true;
   const ga=ss(.42,.52,p);gate.scale.setScalar(Math.max(.001,ga));gate.rotation.y=Math.PI/2-.55;ring2.rotation.z=t*.5;ring2.scale.setScalar(1+Math.sin(t*2)*.03);film.material.opacity=.25+.15*Math.sin(t*4);
   const g1=ss(.36,.42,p),g2=ss(.5,.56,p),up=ss(.66,.8,p);
   bd.forEach((d,i)=>{const s=(d.o+t*.045)%1;let sc=1,y;b.set(GX,3.3,GZ);
     if(s<.5){const u=s*2;a.set(d.s[0],.7,d.s[1]);c.copy(a).lerp(b,ss(0,1,u));y=mix(a.y,b.y,ss(0,1,u))+Math.sin(u*Math.PI)*(1+d.r*1.4);sc=g1*ss(0,.12,u);COL.set(d.c)}
     else{const u=(s-.5)*2,I=isl[d.t].position;a.set(I.x,.6,I.z);c.copy(b).lerp(a,u);y=mix(b.y,.4,u*u)+Math.sin(u*Math.PI)*2.2;sc=g2*(1-ss(.9,1,u));COL.set('#ffffff')}
     E.set(s<.5?t*2+i:0,s<.5?t*1.4+i:Math.PI/4,0);Q.setFromEuler(E);S3.setScalar(Math.max(.0001,sc*(s<.5?.8+d.r*.5:.85)));bk.setMatrixAt(i,M.compose(V3.set(c.x,y,c.z),Q,S3));bk.setColorAt(i,COL)});bk.instanceMatrix.needsUpdate=true;bk.instanceColor.needsUpdate=true;
   isl.forEach((g,i)=>{const u=ss(.6+i*.018,.74+i*.018,p);g.position.y=mix(-4.6,.12,u)+Math.sin(t*1.1+i)*.05*u*(1-calm);g.visible=u>.01;const h=hot===i?1.07:1;g.scale.setScalar(mix(g.scale.x||1,h,.2));g.rotation.y=Math.sin(t*.3+i)*.05*(1-calm);foam[i].material.color.set(hot===i?'#ffc62e':'#ffffff');foam[i].position.set(g.position.x,.17,g.position.z);foam[i].material.opacity=u*(hot===i?1:.55);foam[i].scale.setScalar(hot===i?1.13:1+.05*Math.sin(t*2+i));
     const l=labs[i];if(l){const o=ss(.8,.85,p);l.style.opacity=o;l.style.visibility=o<.05?'hidden':'visible';if(o>.05){V3.set(g.position.x,-.2,g.position.z+(port?2.5:2.5)).project(cam);if(!l._w)l._w=l.offsetWidth;l._x=clamp((V3.x+1)/2*W,l._w/2+12,W-l._w/2-12);l._y=(1-V3.y)/2*H;l.style.transform=`translate(${l._x.toFixed(1)}px,${l._y.toFixed(1)}px) translateX(-50%)`}}});
   isl[2].userData.run(t);isl[1].userData.led.material.map.wrapS=THREE.RepeatWrapping;isl[1].userData.led.material.map.offset.x=(t*.06)%1;
   /* the ship sails around the letters */
   const rx=mob&&!wide?14.6:port?10:17.2,rz=mob&&!wide?7.4:5.4,an=-t*.13+2.3,X=Math.cos(an)*rx,Z=Math.sin(an)*rz+(port?0:-.2),dx=Math.sin(an)*rx,dz=-Math.cos(an)*rz,yaw=Math.atan2(dx,dz);ship.position.set(X,.18+Math.sin(t*1.6)*.06,Z);ship.rotation.set(Math.sin(t*1.3)*.04,yaw,Math.sin(t*1.1)*.05);ship.userData.update(t,.9);wakeTrail(an,rx,rz,port?0:-.2,X,Z,yaw);W0.uT.value=t;W0.uPix.value=2*Math.tan(Math.PI/18)*v[2]/(H*r.getPixelRatio());
  }};
 return api};
