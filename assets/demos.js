// Run the live Pages deployment of Elsewhere and TeaVM builds of the
// three Java repositories. See tools/playground for the build and pins.
const $ = selector => document.querySelector(selector);
const stage = $('#runtime');
const codePanel = $('#code-panel');
const codeButton = $('#view-code');
const file = $('#file');
const choices = [...document.querySelectorAll('[data-app]')];
const apps = {
  julia: ['JuliaSet', 'b0e2d4f35c0b3324b64cadc8d958112e4ce34dd2', ['JuliaSets.java']],
  elsewhere: ['elsewhere', '97a5fdbc30b269c05b8a3d6c4296fdef10b18d21', ['src/app.js', 'src/visibility.js', 'src/chunks.js', 'src/blocks.js', 'src/chunk-builder.js', 'src/world.js', 'src/layers.js', 'src/materials.js', 'src/climate.js', 'src/interiors.js', 'src/facades.js']],
  maze: ['2D3DMaze', '54c500379c1273115e41d5f7dac4bd2206e2dc5b', ['MazeProject.java','MazeProject.txt']],
  mines: ['MineSweeper', '577373178ddabb19930f23aa2d5e3f3e1a032133', ['MineSweeper.java']]
};
const asset = name => new URL('./playground/'+name,import.meta.url);
async function data(name) {
  const response = await fetch(asset(name));
  if(!response.ok) throw new Error('Cannot load '+name);
  return response.json();
}

let active, dispose, files, icons, request=0;
function updateLink() {
  const [repo,sha] = apps[active];
  $('#source').href='https://github.com/AtharvaK123/'+repo+'/blob/'+sha+'/'+file.value;
}
async function showFile() {
  updateLink();
  const code=codePanel.querySelector('code');
  code.textContent='Opening source…';
  try {
    files ||= await data('sources.json');
    code.textContent=files[file.value];
    code.parentElement.scrollTop=0;
    code.parentElement.scrollLeft=0;
  } catch {
    code.textContent='Couldn’t open this file here. Use the GitHub link below.';
  }
}
file.onchange=showFile;
function viewCode(open) {
  codeButton.setAttribute('aria-expanded',String(open));
  codeButton.querySelector('b').textContent=open?'Run project':'View source';
  stage.hidden=open;
  codePanel.hidden=!open;
  if(open) showFile();
}
codeButton.onclick=()=>viewCode(codePanel.hidden);

function failure() {
  stage.innerHTML='<p class="loading" role="alert">This project couldn’t load. <button class="text-link">Try again</button></p>';
  stage.querySelector('button').onclick=()=>select(active,true);
}
async function select(id,restart=false) {
  if(id===active&&!restart){viewCode(false);return}
  const token=++request;
  if(dispose) dispose();
  dispose=null;
  active=id;
  document.querySelector('.lab').dataset.running=id;
  choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.app===id)));
  file.replaceChildren(...apps[id][2].map(path=>new Option(path,path)));
  file.disabled=file.length===1;
  updateLink();
  viewCode(false);
  $('.runtime-note').textContent=id==='elsewhere'?'Three.js · Live site':'Java · Browser build';
  stage.innerHTML='<p class="loading" role="status">Loading project…</p>';
  try {
    if(id==='elsewhere') dispose=elsewhere();
    else if(id==='julia') dispose=julia();
    else {
      const java=await import('./playground/games.js');
      if(id==='mines') icons ||= await data('icons.json');
      if(token!==request) return;
      dispose=id==='maze'?maze(java):mines(java);
    }
  } catch(error) {
    console.error(error);
    if(token===request) failure();
  }
}
choices.forEach(b=>b.onclick=()=>select(b.dataset.app));
document.querySelectorAll('[data-demo]').forEach(b=>{
  b.hidden=false;
  b.onclick=()=>{
    select(b.dataset.demo);
    if(location.hash!=='#playground') location.hash='playground';
    else $('#playground').scrollIntoView();
    choices.find(choice=>choice.dataset.app===active).focus({preventScroll:true});
  };
});
select('julia');

function julia(){
  const presets={
    Spiral:[20,-745,113,910,840,11,10],
    Frost:[20,-800,156,630,920,10,10],
    Orbit:[20,-123,745,240,800,9,10]
  };
  const sliders=[
    ['Shape',0,100,10],['Real (A)',-2000,2000,1000],['Imaginary (B)',-2000,2000,1000],
    ['Hue',0,1000,1000],['Saturation',0,1000,1000],['Zoom',1,100,10],['Brightness',0,100,10]
  ];
  stage.innerHTML=`<div class="fractal-view">
    <canvas width="768" height="512" aria-label="Julia set rendered by JuliaSets.java"></canvas>
    <div class="preset-line"><span>Presets</span>${Object.keys(presets).map(n=>'<button class="small-control">'+n+'</button>').join('')}</div>
    </div>
    <div class="controls">
      <h3>Julia Set</h3>
      <p>Try moving A or B to reshape the fractal.</p>
      <div class="ranges">${sliders.map(([label,min,max])=>`<label>${label}<input type="range" aria-label="${label}" min="${min}" max="${max}"><output></output></label>`).join('')}</div>
      <div class="play-actions"><button class="small-control" id="reset-julia">Reset</button>
      <button class="small-control dark" id="save-julia" disabled>Save PNG ↓</button></div>
    </div>`;
  const canvas=stage.querySelector('canvas');
  const ctx=canvas.getContext('2d',{alpha:false});
  const inputs=[...stage.querySelectorAll('input')];
  const save=$('#save-julia');
  const worker=new Worker(asset('fractal.js'),{type:'module'});
  let busy=false,queued=false;
  function draw(){
    inputs.forEach((input,i)=>input.nextElementSibling.value=String(Number(input.value)/sliders[i][3]));
    save.disabled=true;
    if(busy){queued=true;return}
    busy=true;
    worker.postMessage(inputs.map(i=>Number(i.value)));
  }
  worker.onmessage=({data:{pixels,width,height}})=>{
    ctx.putImageData(new ImageData(pixels,width,height),0,0);
    busy=false;
    if(queued){queued=false;draw()}
    else save.disabled=false;
  };
  worker.onerror=()=>{worker.terminate();if(canvas.isConnected)failure()};
  function preset(name) {
    inputs.forEach((input,i)=>input.value=presets[name][i]);
    draw();
  }
  inputs.forEach(input=>input.oninput=draw);
  stage.querySelectorAll('.preset-line button').forEach(b=>b.onclick=()=>preset(b.textContent));
  $('#reset-julia').onclick=()=>preset('Spiral');
  save.onclick=()=>{
    const a=document.createElement('a');
    a.href=canvas.toDataURL('image/png');
    a.download='JuliaSet.png';
    a.click();
  };
  preset('Spiral');
  return ()=>worker.terminate();
}

function elsewhere(){
  const world='https://atharvak123.github.io/elsewhere/';
  stage.innerHTML=`<div class="world-help"><span><strong>Elsewhere</strong> · Click to explore with WASD. Press Esc to release the pointer. On mobile, use the on-screen controls.</span>
    <a href="${world}" target="_blank" rel="noopener noreferrer">Open full site ↗</a></div>
    <iframe src="${world}" title="Elsewhere, interactive 3D world" allow="fullscreen" allowfullscreen></iframe>`;
  const frame=stage.querySelector('iframe');
  return ()=>frame.remove();
}

function maze(java){
  stage.innerHTML=`<div class="map-view"><canvas tabindex="0" aria-label="Maze. Arrow keys to move, space to switch views."></canvas></div>
    <div class="controls">
      <h3>2D / 3D Maze</h3>
      <p class="maze-hint"></p>
      <div class="maze-buttons">
        <button data-key="38" aria-label="Up">↑</button>
        <button data-key="37" aria-label="Left">←</button>
        <button data-key="40" aria-label="Down">↓</button>
        <button data-key="39" aria-label="Right">→</button>
      </div>
      <output class="mono" id="position"></output>
      <div class="play-actions"><button id="switch" class="small-control dark">Switch to 3D</button>
      <button id="restart" class="small-control">Restart</button></div>
      <button class="text-link" id="scale">Show full map</button>
    </div>`;
  const canvas=stage.querySelector('canvas');
  const drawing=document.createElement('canvas');
  drawing.width=1815;drawing.height=900;
  const ctx=drawing.getContext('2d');
  const css=color=>'#'+color.toString(16).padStart(6,'0');
  self.portfolioDisplay={
    rect(x,y,w,h,color,line) {
      if(line){ctx.lineWidth=line;ctx.strokeStyle=css(color);ctx.strokeRect(x,y,w,h)}
      else {ctx.fillStyle=css(color);ctx.fillRect(x,y,w,h)}
    },
    polygon(x,y,color,line) {
      ctx.beginPath();
      x.forEach((v,i)=>ctx.lineTo(v,y[i]));
      ctx.closePath();
      if(line){ctx.lineWidth=line;ctx.strokeStyle=css(color);ctx.stroke()}
      else{ctx.fillStyle=css(color);ctx.fill()}
    },
    text(s,x,y){ctx.fillText(s,x,y)}
  };
  let full=false,finished=false;
  function draw() {
    const three=java.is3D(),row=java.playerRow(),col=java.playerColumn();
    const w=three?1100:1815,h=three?900:615;
    const cw=!three&&!full?525:w,ch=!three&&!full?345:h;
    const left=Math.max(0,Math.min(w-cw,(col+.5)*15-cw/2));
    const top=Math.max(0,Math.min(h-ch,(row+.5)*15-ch/2));
    canvas.width=cw;canvas.height=ch;
    canvas.getContext('2d').drawImage(drawing,left,top,cw,ch,0,0,cw,ch);
    $('#position').textContent=finished?'Exit reached!':three?'Facing '+String.fromCharCode(java.facing()):'Row '+(row+1)+' · Column '+(col+1);
    $('.maze-hint').textContent=three?'Turn left or right, then move forward. Space returns to the map.':'Guide the pink square to the green exit. Use the arrows or the buttons below.';
    $('#switch').textContent=three?'Switch to 2D':'Switch to 3D';
    $('#scale').hidden=!!three;
    $('#scale').textContent=full?'Follow player':'Show full map';
    $('[data-key="40"]').disabled=!!three;
  }
  function restart(){java.startMaze();finished=false;full=false;draw()}
  function move(code){
    finished=!!java.moveMaze(code);
    draw();
  }
  stage.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>move(Number(b.dataset.key)));
  $('#switch').onclick=()=>move(32);
  $('#scale').onclick=()=>{full=!full;draw()};
  $('#restart').onclick=restart;
  const keys={ArrowUp:38,ArrowLeft:37,ArrowRight:39,ArrowDown:40,' ':32};
  function key(e){
    if(stage.hidden||e.altKey||e.ctrlKey||e.metaKey||!Object.hasOwn(keys,e.key)) return;
    const bounds=canvas.getBoundingClientRect();
    if(bounds.bottom<100||bounds.top>innerHeight-80) return;
    if(e.target.matches('input,select,textarea')||e.key===' '&&e.target.matches('button,a')) return;
    e.preventDefault();move(keys[e.key]);
  }
  document.addEventListener('keydown',key);
  restart();
  return ()=>{document.removeEventListener('keydown',key);delete self.portfolioDisplay};
}

function mines(java){
  stage.innerHTML=`<div class="board-scroll"><div id="board" role="group" aria-label="Minesweeper board"></div></div>
    <div class="controls">
      <h3>Minesweeper</h3>
      <p>Reveal the safe squares. After the first move, right-click or use flag mode to mark a mine.</p>
      <label class="difficulty">Difficulty<select id="level">
        <option value="0">Beginner · 9 × 9</option>
        <option value="1">Medium · 16 × 16</option>
        <option value="2">Hard · 26 × 26</option>
      </select></label>
      <div class="mine-stats mono"><span id="count"></span><span id="time">0 s</span></div>
      <output id="game-state">Choose your first square.</output>
      <div class="play-actions"><button class="small-control" id="flag" aria-pressed="false">⚑ Flag mode</button>
        <button class="small-control dark" id="restart"><img src="${icons['smile0.png']}" alt=""> Restart</button></div>
    </div>`;
  const board=$('#board'),flag=$('#flag'),level=$('#level');
  let size,clock,flagging;
  function render(){
    const result=java.result();
    if(result)clearInterval(clock);
    let flags=0;
    for(let i=0;i<board.children.length;i++){
      const cell=board.children[i],r=Math.floor(i/size),c=i%size;
      const value=java.square(r,c);
      const isFlag=value==='flag0.png';
      if(isFlag)flags++;
      if(value===cell.dataset.value)continue;
      cell.dataset.value=value;
      const open=value!==''&&!isFlag;
      cell.classList.toggle('open',open);
      cell.replaceChildren();
      if(icons[value]){
        const img=document.createElement('img');
        img.src=icons[value];img.alt='';
        cell.append(img);
      }
      const label=isFlag?'flagged':value==='mine0.png'?'mine':value==='open'?'clear':value?value[0]+' adjacent mines':'covered';
      cell.setAttribute('aria-label','Row '+(r+1)+', column '+(c+1)+', '+label);
    }
    $('#count').textContent=java.mineCount()+' mines · '+flags+' flags';
    $('#game-state').textContent=result?(result.includes('Won')?'You won!':'You hit a mine. Try again.'):java.clicked()?'Game in progress':'Choose your first square.';
    flag.disabled=!java.clicked()||!!result;
  }
  function click(i,right){
    if(java.result())return;
    const first=!java.clicked();
    java.reveal(Math.floor(i/size),i%size,right||flagging?3:1);
    if(first&&java.clicked())clock=setInterval(()=>$('#time').textContent=java.tick()+' s',1000);
    render();
  }
  function restart(){
    clearInterval(clock);
    java.startMines(Number(level.value));
    size=java.side();flagging=false;
    flag.setAttribute('aria-pressed','false');
    $('#time').textContent='0 s';
    board.style.setProperty('--size',size);
    board.replaceChildren();
    for(let i=0;i<size*size;i++){
      const b=document.createElement('button');
      b.tabIndex=i===0?0:-1;
      b.onclick=()=>click(i,false);
      b.oncontextmenu=e=>{e.preventDefault();click(i,true)};
      b.onkeydown=e=>{
        if(e.key.toLowerCase()==='f'){e.preventDefault();click(i,true);return}
        const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-size,ArrowDown:size}[e.key];
        if(!delta)return;
        e.preventDefault();
        const next=board.children[i+delta];
        if(next){b.tabIndex=-1;next.tabIndex=0;next.focus()}
      };
      board.append(b);
    }
    board.parentElement.scrollTo(0,0);
    render();
  }
  flag.onclick=()=>{flagging=!flagging;flag.setAttribute('aria-pressed',String(flagging))};
  level.onchange=restart;
  $('#restart').onclick=restart;
  restart();
  return ()=>clearInterval(clock);
}
