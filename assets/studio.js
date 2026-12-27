// The desktop is a single indexed mesh. The display, decals and soft shadows
// are drawn procedurally, so the whole scene runs without additional downloads.
(() => {
  const canvas = document.querySelector('#desktop');
  if (!canvas) return;
  const scene = canvas.parentElement;
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return; // Keep the static render and ordinary anchor links.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin, cos, PI, hypot, min, max} = Math;
  const half = PI / 2;
  const clamp = (v,a,b) => min(max(v,a),b);
  const add = (a,b) => a.map((v,i) => v+b[i]);
  const sub = (a,b) => a.map((v,i) => v-b[i]);
  const unit = v => v.map(x => x/(hypot(...v)||1));
  const cross = ([x,y,z],[u,v,w]) => [y*w-z*v,z*u-x*w,x*v-y*u];
  const rotate = ([x,y,z],[a=0,b=0,c=0]) => {
    [x,y] = [x*cos(c)-y*sin(c), x*sin(c)+y*cos(c)];
    [y,z] = [y*cos(a)-z*sin(a), y*sin(a)+z*cos(a)];
    return [x*cos(b)+z*sin(b), y, z*cos(b)-x*sin(b)];
  };
  const rgb = hex => hex.match(/../g).map(c => parseInt(c,16)/255);
  const vertices = [], indices = [];
  let origin = [0,0,0], rotation = [], part = 0;
  function group(center,angles,build) {
    origin = center; rotation = angles;
    build();
    origin = [0,0,0]; rotation = [];
  }
  function vertex(pos,normal,color,mode=0,u=0,v=0) {
    const id = vertices.length/13;
    vertices.push(...add(origin,rotate(pos,rotation)), ...rotate(normal,rotation), ...color, mode, u, v, part);
    return id;
  }
  function join(a,b) {
    for (let i=0; i<a.length; i++) {
      const j = (i+1)%a.length;
      indices.push(a[i],a[j],b[i], b[i],a[j],b[j]);
    }
  }

  // Rounded rectangular extrusion with independent corner and bevel radii.
  function box(x,y,z,w,h,d,r,color,bevel=r,mode=0,angles=[],detail=5) {
    const col=rgb(color), b=min(d*.499,r*.999,bevel), mid=[x,y,z];
    let prev;
    for (const side of [-1,1]) {
      for (let j=0; j<=detail; j++) {
        const angle=(side<0 ? detail-j : j)*half/detail;
        const rad=r-b*(1-cos(angle));
        const ring=[];
        for(let k=0; k<4; k++) {
          for(let i=0; i<=detail; i++) {
            const a=half*(k+i/detail);
            const px=(k===0||k===3 ? 1:-1)*(w/2-r)+rad*cos(a);
            const py=(k<2 ? 1:-1)*(h/2-r)+rad*sin(a);
            const p=[px,py,side*(d/2-b+b*sin(angle))];
            const n=[cos(a)*cos(angle),sin(a)*cos(angle),side*sin(angle)];
            ring.push(vertex(add(mid,rotate(p,angles)),rotate(n,angles),col,mode,px/w+.5,py/h+.5));
          }
        }
        if(prev) join(prev,ring);
        if (j===(side<0?0:detail)) {
          for(let i=1; i<ring.length-1; i++) indices.push(ring[0],ring[i],ring[i+1]);
        }
        prev=ring;
      }
    }
  }
  function cable(points,r,color) {
    const col=rgb(color);
    let last;
    for(let seg=0;seg<points.length-1;seg++) {
      const a=points[max(0,seg-1)],b=points[seg],c=points[seg+1],d=points[min(seg+2,points.length-1)];
      const sample=t=>a.map((f,i)=>b[i]+.5*t*((c[i]-f)+t*((2*f-5*b[i]+4*c[i]-d[i])+t*(3*b[i]-f-3*c[i]+d[i]))));
      for(let i=0;i<=10;i++) {
        const t=i/10, p=sample(t), dir=unit(sub(sample(t+.001),sample(t-.001)));
        const across=unit(cross(dir,[0,1,0])), up=cross(across,dir);
        const ring=[];
        for(let j=0;j<10;j++) {
          const ang=j*PI/5;
          const n=across.map((v,k)=>v*cos(ang)+up[k]*sin(ang));
          ring.push(vertex(add(p,n.map(v=>v*r)),n,col));
        }
        if(last) join(last,ring);
        last=ring;
      }
    }
  }

  // Contact shadows on the desk, from broad ambient shade to the feet.
  function shadow(x,z,w,d,opacity) {
    const ids=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
      vertex([x+u*w/2,-.012,z+v*d/2],[0,1,0],[opacity,0,0],1,u,v));
    indices.push(ids[0],ids[1],ids[2],ids[0],ids[2],ids[3]);
  }
  shadow(.5,0,7,5.6,.18);
  shadow(.1,.1,5,4.2,.33);
  shadow(0,.1,4.1,3.6,.46);
  shadow(.05,2.37,5.2,2.25,.24);
  shadow(0,2.4,4.8,1.91,.46);
  shadow(2.38,2.01,1.41,1.82,.52);
  const shadeCount=indices.length;
  const cream='ffefc9', light='fff6e2', sand='d6be9a', ink='29232a', black='161b26',
    orange='ff5d22', coral='ff5026', aqua='45d8c4', blue='5374fa', yellow='ffbf19';
  // Feet, base, case seam and orange rear housing.
  box(0,.127,0,3.08,.25,2.24,.08,ink,.07);
  box(0,.295,0,3.28,.32,2.44,.12,sand);
  box(0,2.13,-.37,3.51,3.61,2.06,.27,orange,.25,0,[],10);
  box(0,2.13,.618,3.43,3.54,.14,.25,'9f381e',.04);
  box(0,2.13,.998,3.55,3.65,.725,.29,cream,.165,0,[],10);
  // Bevel around the curved phosphor display.
  box(0,2.47,1.357,3.12,2.475,.07,.34,'c3a98b',.034,0,[],12);
  box(0,2.47,1.399,3.025,2.365,.116,.31,'58473c',.05,0,[],12);
  box(0,2.47,1.451,2.932,2.283,.104,.295,black,.048,0,[],12);
  box(0,2.47,1.508,2.781,2.126,.027,.262,black,.013,2,[],14);
  // Rainbow badge, glowing power indicator, disk drive and eject button.
  box(-1.156,.835,1.37,.522,.402,.036,.06,'c7ad8c',.017);
  box(-1.156,.843,1.391,.463,.344,.033,.044,light,.015);
  for (let i=0; i<4; i++) {
    box(-1.302+i*.096,.844,1.414,.078,.218,.017,.016,[coral,yellow,aqua,blue][i],.005,0,[0,0,-.19],2);
  }
  box(-.62,.743,1.369,.218,.115,.04,.056,'796144',.018);
  box(-.62,.744,1.395,.161,.063,.022,.031,'85ff60',.01,3);
  box(.683,.915,1.364,1.682,.19,.032,.078,'c0a47e',.012);
  box(.683,.92,1.383,1.585,.107,.032,.05,ink,.013);
  box(.686,.913,1.399,1.48,.031,.009,.012,'0f101a',.004);
  box(1.2,.635,1.385,.41,.152,.076,.054,'ab835a',.035);
  box(1.2,.647,1.422,.356,.116,.089,.044,coral,.04);
  // Cooling slots on the sides and top, recessed rear panel.
  for(const side of [-1,1]){
    for(let i=0;i<11;i++) {
      box(side*1.755,2.956,.363-i*.133,.069,1.056,.013,.034,'8a2a19',.006,0,[0,half,0],3);
      box(side*1.757,2.976,.36-i*.133,.044,1.014,.016,.022,'4e1d1c',.006,0,[0,half,0],3);
    }
    for(let i=0;i<7;i++) box(side*1.755,.81,-.224-i*.131,.062,.51,.015,.031,'752118',.007,0,[0,half,0],3);
  }
  for(let i=0;i<17;i++) box(-1.22+i*.152,3.936,-.715,.076,.794,.018,.035,'842a13',.006,0,[-half,0],3);
  box(0,1.33,-1.405,2.74,1.27,.084,.144,'cc3519',.04);
  box(0,1.33,-1.45,2.6,1.14,.063,.109,ink,.03);
  for(let i=0;i<3;i++) box(-.77+i*.594,1.39,-1.491,.402,.22,.05,.044,sand,.022);
  box(.905,1.36,-1.503,.348,.467,.114,.065,coral,.033);
  for(let i=0;i<15;i++) box(-1.18+i*.168,3.02,-1.405,.08,.974,.025,.04,'792217',.009,0,[],3);
  // Keyboard case and sculpted keycaps.
  group([0,.202,2.388], [.079], ()=>{
    const top=[-half,0,0];
    box(0,-.048,0,3.66,1.295,.179,.144,'bb9d7e',.067,0,top);
    box(0,.015,0,3.71,1.325,.207,.142,cream,.08,0,top);
    box(0,.117,-.023,3.456,1.075,.038,.071,'756253',.018,0,top);
    const keys=[
      [1,1,1,1,1,1,1,1,1,1,1,2],
      [1.5,1,1,1,1,1,1,1,1,1,1,1.5],
      [1.7,1,1,1,1,1,1,1,1,1,2.3],
      [1.4,1.4,5.8,1.4,1,1,1]
    ];
    keys.forEach((row,j)=>{
      let cursor=-1.682;
      row.forEach((size,i)=>{
        const w=size*.259, x=cursor+w/2, z=(j-1.5)*.254-.024;
        cursor+=w;
        let c=light;
        if (i===0||i===row.length-1||j===3) c=sand;
        if (j===0 && !i || j===2&&i===10) c=coral;
        if (j===3) c=[blue,ink,yellow,ink,aqua,aqua,aqua][i];
        box(x,.192,z,w-.019,.235,.142,.043,c,.037,0,top,2);
        box(x,.257,z,w-.058,.195,.047,.038,c,.023,0,top,2);
        if(j<3 && i && i<row.length-1)
          box(x-.024,.282,z-.022,.051,.023,.006,.009,'978a7b',.002,0,top,1);
      });
    });
  });
  // Mouse and fabric cables.
  group([2.345,.153,1.977],[0,-.14],()=>{
    box(0,-.022,0,.604,.938,.23,.233,'a1846f',.105,0,[-half,0]);
    box(0,.045,0,.633,.97,.316,.25,cream,.142,0,[-half,0],9);
    box(0,.174,-.173,.517,.412,.084,.117,ink,.04,0,[-half,0]);
    for(let k of [-1,1]) box(k*.123,.202,-.174,.235,.393,.072,.093,k===1?cream:orange,.033,0,[-half,0]);
  });
  cable([[2.39,.16,1.58],[2.56,.095,1.01],[3.07,.053,.633],[3.216,.053,.04],[2.928,.053,-.38],[2.363,.053,-.484],[1.95,.11,-.24],[1.64,.631,.122]],.047,ink);
  cable([[-.974,.17,1.78],[-1.601,.053,1.442],[-2.123,.053,1.387],[-2.271,.053,.975],[-2.094,.091,.703],[-1.61,.523,.332]],.044,ink);

  // Camera perspective is intentionally mild to keep the keys legible.
  const vertexShader = `#version 300 es
    layout(location=0) in vec3 position;
    layout(location=1) in vec3 normal;
    layout(location=2) in vec3 color;
    layout(location=3) in vec4 info;
    uniform vec4 view;
    out vec3 N, C, world, V;
    out vec2 uv;
    flat out int material;
    void main(){
      float cy=cos(view.x), sy=sin(view.x), cx=cos(view.y), sx=sin(view.y);
      mat3 turn=mat3(cy,0.,-sy, 0.,1.,0., sy,0.,cy);
      mat3 tilt=mat3(1.,0.,0., 0.,cx,sx, 0.,-sx,cx);
      vec3 p=tilt*(turn*(position-vec3(0.,1.77,.6)));
      N=tilt*turn*normal;
      C=color;
      uv=info.yz;
      material=int(info.x);
      world=position;
      V=vec3(0.,0.,16.)-p;
      float w=1.-p.z/16.;
      gl_Position=vec4((p.x-.31)*view.z/3.68,(p.y+.04)*view.z*view.w/3.68,-p.z/9.,w);
    }`;
  const fragmentShader = `#version 300 es
    precision highp float;
    in vec3 N,C,world,V;
    in vec2 uv;
    flat in int material;
    uniform vec4 mood;
    out vec4 frag;
    float rectangle(vec2 p,vec2 halfWidth) {
      vec2 s=abs(p)-halfWidth;
      return 1.-smoothstep(-.002,.002,max(s.x,s.y));
    }
    float noise(vec2 p) {
      vec3 p3=fract(vec3(p.xyx)*.1031);
      p3 += dot(p3,p3.yzx+33.33);
      return fract((p3.x+p3.y)*p3.z);
    }
    void main(){
      if(material==1){
        float a=C.r*pow(max(0.,1.-dot(uv,uv)),2.);
        frag=vec4(vec3(.31,.145,.072)*a,a);
        return;
      }
      vec3 n=normalize(N),v=normalize(V);
      float grain=noise(gl_FragCoord.xy)-.5;
      if(material==2) {
        vec2 q=uv-.5;
        vec2 t=q*(1.+.18*dot(q,q));
        vec2 eye=vec2(abs(t.x-mood.x)-.161,t.y-.075-mood.y);
        float eyes=rectangle(eye,vec2(.034,.087*mood.z));
        vec2 smile=vec2(abs(t.x-mood.x*.4),t.y+.151-mood.y*.4);
        float mouth=max(rectangle(smile,vec2(.091,.017)),
                     max(rectangle(smile-vec2(.107,.034),vec2(.017,.017)),
                         rectangle(smile-vec2(.141,.068),vec2(.017,.017))));
        float cheeks=rectangle(vec2(abs(t.x)-.247,t.y+.06),vec2(.052,.019));
        vec3 glow=vec3(.35,1.,.81);
        if(mood.w>.5) {
          vec2 p=vec2(abs(t.x),t.y);
          vec2 f=floor(p*vec2(22.,17.));
          float heart=step(f.x,4.)*step(f.y,3.)*step(-4.,f.y-f.x)
                    *step(f.y,2.+step(1.,f.x)-step(4.,f.x)*2.);
          eyes=heart;
          cheeks=0.;
          mouth=0.;
          glow=vec3(1.,.32,.21);
        }
        float mask=max(mouth,eyes);
        vec3 base=mix(vec3(.04,.07,.095),vec3(.108,.206,.218),1.-smoothstep(.02,.375,dot(q,q)));
        base+=.13*glow*exp(-53.*dot(eye,eye));
        base+=.074*glow*exp(-53.*dot(smile,smile));
        vec3 screen=base+mask*glow+vec3(.98,.25,.155)*cheeks;
        screen*=.95+.055*sin(uv.y*640.);
        screen+=.04*smoothstep(.07,.09,t.y-.52*t.x);
        screen+=.18*smoothstep(.27,.52,length(q))*smoothstep(.08,.6,t.y-.45*t.x);
        screen+=.27*exp(-1300.*pow(abs(length((q-vec2(-.323,.30))*vec2(1.,.81))-.119),2.))*smoothstep(.742,.79,q.y-q.x);
        frag=vec4(screen+.027*grain,1.);
        return;
      }
      vec3 L=normalize(vec3(-.55,.84,.65));
      float lit=dot(n,L);
      float diffuse=.65+.38*max(0.,lit)+.104*n.y+.068*n.z;
      vec3 paint=C*diffuse;
      paint+=vec3(.093,.042,.019)*(1.-n.y)*.62;
      paint*=mix(vec3(1.012,.89,.83),vec3(1.,1.,1.),smoothstep(-.35,.44,lit));
      float spec=max(dot(normalize(L+v),n),0.);
      float edge=pow(1.-abs(dot(n,v)),3.);
      paint+=vec3(1.,.96,.9)*(.148*pow(spec,29.)+.127*pow(spec,100.)+.145*edge);
      paint+=vec3(.174,.122,.087)*pow(max(0.,dot(n,normalize(vec3(.84,.47,-.21)))),7.);
      float ao=smoothstep(0.,.59,world.y);
      paint*=.78+.22*ao;
      if(world.z>1.68) paint*=.89+.11*smoothstep(.15,.32,world.y);
      if(material==3) paint=C;
      frag=vec4(paint+grain*.032,1.);
    }`;

  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertexShader],[gl.FRAGMENT_SHADER,fragmentShader]]) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) return;
    gl.attachShader(program,shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(indices),gl.STATIC_DRAW);
  [3,3,3,4].forEach((size,i)=>{
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,size,gl.FLOAT,false,52,i*12);
  });
  const count=indices.length-shadeCount;
  vertices.length=indices.length=0;
  const view=gl.getUniformLocation(program,'view');
  const mood=gl.getUniformLocation(program,'mood');
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);

  const initial=-.52;
  let turn=0, gazeX=0, gazeY=0, progress=0, frame=0, visible=true;
  let yaw=initial, pitch=.335, zoom=1, drag=null, heart=false, blink=1;
  function draw() {
    frame=0;
    if(!visible) return;
    const motion=reduced.matches ? 0:1;
    const targetYaw=initial+turn+motion*(progress*1.83+gazeX*.063);
    const targetPitch=.335+motion*(progress*.215-gazeY*.034);
    const targetZoom=1-.15*Math.abs(Math.sin((targetYaw+.52)*.5))-progress*.11*motion;
    const k = reduced.matches ? 1 : (drag ? .68 : .24);
    yaw+=(targetYaw-yaw)*k;
    pitch+=(targetPitch-pitch)*k;
    zoom+=(targetZoom-zoom)*k;
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(view,yaw,pitch,zoom,canvas.width/canvas.height);
    gl.uniform4f(mood,gazeX*.044*motion,-gazeY*.049*motion,blink,heart?1:0);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.drawElements(gl.TRIANGLES,shadeCount,gl.UNSIGNED_INT,0);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,shadeCount*4);
    if(Math.abs(yaw-targetYaw)+Math.abs(pitch-targetPitch)+Math.abs(zoom-targetZoom)>.003) requestDraw();
  }
  function requestDraw() { if(!frame&&visible) frame=requestAnimationFrame(draw); }
  function resize() {
    const w=canvas.offsetWidth, h=canvas.offsetHeight;
    if(!w||!h||gl.isContextLost()) return;
    const density=min(2,devicePixelRatio*1.25,1250/w);
    canvas.width=Math.round(w*density);
    canvas.height=Math.round(h*density);
    gl.viewport(0,0,canvas.width,canvas.height);
    draw();
    scene.classList.add('ready');
  }
  function scroll() {
    progress=clamp(scrollY/document.getElementById('hero').offsetHeight,0,1);
    requestDraw();
  }
  function changeScreen(){
    heart=!heart;
    canvas.setAttribute('aria-pressed',String(heart));
    requestDraw();
  }
  canvas.tabIndex=0;
  canvas.setAttribute('role','button');
  canvas.setAttribute('aria-pressed','false');
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0) return;
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,start:turn,moved:false};
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||!e.isPrimary) return;
    const dx=e.clientX-drag.x;
    if(Math.abs(dx)>5) drag.moved=true;
    if(drag.moved) turn=drag.start+dx/canvas.offsetWidth*PI*2;
    requestDraw();
  });
  canvas.addEventListener('pointerup',e=>{
    if(!drag||!e.isPrimary) return;
    if(!drag.moved) changeScreen();
    drag=null;
    requestDraw();
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null});
  canvas.addEventListener('click',e=>{if(e.detail===0) changeScreen()});
  canvas.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight') turn+=e.key==='ArrowLeft'?-.35:.35;
    else if(e.key==='Home') turn=0;
    else if(e.key==='Enter'||e.key===' ') changeScreen();
    else return;
    e.preventDefault();
    requestDraw();
  });
  addEventListener('pointermove',e=>{
    if(!visible||reduced.matches||e.pointerType!=='mouse') return;
    const rect=canvas.getBoundingClientRect();
    gazeX=clamp(2*(e.clientX-rect.left)/rect.width-1,-1,1);
    gazeY=clamp(2*(e.clientY-rect.top)/rect.height-1,-1,1);
    requestDraw();
  },{passive:true});
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting&&!gl.isContextLost();
    if(visible) scroll();
  }).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
  addEventListener('scroll',scroll,{passive:true});
  reduced.addEventListener('change',requestDraw);
  canvas.addEventListener('webglcontextlost',()=>{
    scene.classList.remove('ready');
    canvas.tabIndex=-1;
    visible=false;
  });
  setInterval(()=>{
    if(!visible||reduced.matches||document.hidden) return;
    blink=.18;
    requestDraw();
    setTimeout(()=>{blink=1; requestDraw()},125);
  },4900);
  scroll();
  resize();
})();
