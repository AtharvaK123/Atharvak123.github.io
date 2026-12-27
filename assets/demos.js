// The three original browser demos, with keyboard and touch controls.
(() => {
const modal=document.querySelector('#demo');
const content=modal.querySelector('#demo-body');
const source=modal.querySelector('#source');
let cleanup;
const demos={
  julia:['Julia Set',mountJulia,'JuliaSet'],
  mines:['Minesweeper',mountMinesweeper,'MineSweeper'],
  budget:['Budget Tracker',mountBudget,'budgetTrackerApp'],
  trail:['Particle field',mountTrail],
  shell:['Terminal',mountTerminal]
};
document.querySelector('#playground').hidden=false;
document.querySelectorAll('[data-demo]').forEach(button=>{
  button.hidden=false;
  button.addEventListener('click',()=>{
    const [title,mount,repo]=demos[button.dataset.demo];
    modal.querySelector('h3').textContent=title;
    source.hidden=!repo;
    if(repo) source.href='https://github.com/AtharvaK123/'+repo;
    modal.showModal();
    cleanup=mount(content);
    modal.scrollTop=0;
  });
});
modal.querySelector('#close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) modal.close();
});
modal.addEventListener('close',()=>{
  cleanup?.();
  content.replaceChildren();
});

function mountMinesweeper(root){
  const SIZE=9, MINES=10;
  let flagMode=false;
  let board, revealed, flagged, over, firstClick;
  root.innerHTML = `<div id="msMeta"><span id="msCount"></span><span id="msState">playing</span><button class="btn" id="msReset" >Reset</button></div><div id="msBoard"></div><button id="flag-mode" aria-pressed="false">Flag mode</button><p>Reveal all the safe squares. Right-click or turn on flag mode to mark a mine.</p>`;
  const boardEl = root.querySelector('#msBoard');
  const mode=root.querySelector('#flag-mode');
  mode.onclick=()=>{flagMode=!flagMode;mode.setAttribute('aria-pressed',String(flagMode))};
  const countEl = root.querySelector('#msCount');
  const stateEl = root.querySelector('#msState');
  root.querySelector('#msReset').onclick = init;

  function init(){
    flagMode=false;mode.setAttribute('aria-pressed','false');
    board = Array.from({length:SIZE},()=>Array(SIZE).fill(0));
    revealed = Array.from({length:SIZE},()=>Array(SIZE).fill(false));
    flagged = Array.from({length:SIZE},()=>Array(SIZE).fill(false));
    over=false; firstClick=true;
    countEl.textContent = `mines: ${MINES}`;
    stateEl.textContent = 'playing'; stateEl.style.color='';
    render();
  }
  function placeMines(sr,sc){
    let placed=0;
    while(placed<MINES){
      const r=Math.floor(Math.random()*SIZE), c=Math.floor(Math.random()*SIZE);
      if(board[r][c]===9 || (Math.abs(r-sr)<=1 && Math.abs(c-sc)<=1)) continue;
      board[r][c]=9; placed++;
    }
    for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++){
      if(board[r][c]===9) continue;
      let n=0;
      for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
        const rr=r+dr, cc=c+dc;
        if(rr>=0&&rr<SIZE&&cc>=0&&cc<SIZE&&board[rr][cc]===9) n++;
      }
      board[r][c]=n;
    }
  }
  function flood(r,c){
    if(r<0||r>=SIZE||c<0||c>=SIZE||revealed[r][c]||flagged[r][c]) return;
    revealed[r][c]=true;
    if(board[r][c]===0){
      for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++) flood(r+dr,c+dc);
    }
  }
  function checkWin(){
    for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++){
      if(board[r][c]!==9 && !revealed[r][c]) return false;
    }
    return true;
  }
  function render(){
    const active=[...boardEl.children].indexOf(document.activeElement);
    boardEl.innerHTML='';
    for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++){
      const cell=document.createElement('button');
      cell.className='ms-cell'+(revealed[r][c]?' revealed':'');
      if(revealed[r][c] && board[r][c]===9){cell.classList.add('mine'); cell.textContent='●';}
      else if(revealed[r][c] && board[r][c]>0){cell.textContent=board[r][c]; cell.style.color=['','#3556a9','#126e64','#b6361b','#6d2d94'][board[r][c]]||'#242222';}
      else if(flagged[r][c]){cell.textContent='⚑'; cell.style.color='var(--ink)';}
      cell.onclick=()=>{
        if(over||revealed[r][c]) return;
        if(flagMode){flagged[r][c]=!flagged[r][c];render();return;}
        if(flagged[r][c]) return;
        if(firstClick){placeMines(r,c); firstClick=false;}
        if(board[r][c]===9){
          board.forEach((row,i)=>row.forEach((v,j)=>{if(v===9){revealed[i][j]=true;flagged[i][j]=false}})); over=true;
          stateEl.textContent='boom — reset to try again'; stateEl.style.color='#b12a0b';
        } else {
          flood(r,c);
          if(checkWin()){over=true; stateEl.textContent='cleared!'; stateEl.style.color='#08724b';}
        }
        render();
      };
      cell.oncontextmenu=(e)=>{
        e.preventDefault();
        if(over||revealed[r][c]) return;
        flagged[r][c]=!flagged[r][c];
        render();
      };
      cell.setAttribute('aria-label','Row '+(r+1)+', column '+(c+1)+', '+(flagged[r][c]?'flagged':revealed[r][c]?board[r][c]===9?'mine':board[r][c]+' nearby mines':'covered'));
      boardEl.appendChild(cell);
    }
    if(active>=0)boardEl.children[active].focus({preventScroll:true});
  }
  init();
}


function mountJulia(root){
  root.innerHTML = `<canvas id="juliaCanvas" width="420" height="420" aria-label="Julia set fractal"></canvas><div class="sliders"><label>Real<input type="range" min="-1" max="1" step=".001" value="-.7"></label><label>Imaginary<input type="range" min="-1" max="1" step=".001" value=".27"></label></div><div class="julia-hint">Move across the fractal to change its shape. Click to freeze or unfreeze it.</div>`;
  const canvas = root.querySelector('#juliaCanvas');
  const ctx = canvas.getContext('2d');
  let W=420,H=420, cx=-0.7, cy=0.27015, locked=false;
  const img = ctx.createImageData(W,H);
  function draw(){
    const maxIter=60;
    for(let py=0;py<H;py++){
      for(let px=0;px<W;px++){
        let zx = (px-W/2)/(W*0.28);
        let zy = (py-H/2)/(H*0.28);
        let iter=0;
        while(zx*zx+zy*zy<4 && iter<maxIter){
          const xt = zx*zx - zy*zy + cx;
          zy = 2*zx*zy + cy;
          zx = xt;
          iter++;
        }
        const idx=(py*W+px)*4;
        if(iter===maxIter){img.data[idx]=8;img.data[idx+1]=7;img.data[idx+2]=15;}
        else{
          const t=iter/maxIter;
          img.data[idx]=Math.floor(40+t*175);
          img.data[idx+1]=Math.floor(30+ (1-t)*90 + Math.sin(t*4)*40);
          img.data[idx+2]=Math.floor(140+t*110);
        }
        img.data[idx+3]=255;
      }
    }
    ctx.putImageData(img,0,0);
  }
  const [real,imag]=root.querySelectorAll('input');
  function slide(){ cx=Number(real.value); cy=Number(imag.value); draw() }
  real.oninput=imag.oninput=slide;
  canvas.addEventListener('pointermove', (e)=>{
    if(locked) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX-rect.left)/rect.width;
    const y = (e.clientY-rect.top)/rect.height;
    cx = (x-0.5)*2; cy=(y-0.5)*2;
    real.value=cx;imag.value=cy;draw();
  });
  canvas.addEventListener('click', ()=> {
    locked=!locked;
    root.querySelector('.julia-hint').textContent=locked?'Frozen. Click to unfreeze.':'Move across the fractal to change its shape. Click to freeze or unfreeze it.';
  });
  draw();
}


function mountBudget(root){
  root.innerHTML=`<form id="transactions">
    <label>Description<input name="description" placeholder="Lunch" maxlength="60" required></label>
    <label>Amount ($)<input name="amount" type="number" min=".01" max="1000000000" step=".01" inputmode="decimal" required></label>
    <label>Type<select name="type"><option value="1">Income</option><option value="-1">Expense</option></select></label>
    <button>Add</button></form>
    <h3 id="total" aria-live="polite"></h3><div id="items"></div>
    <p>This demo clears your entries when you close it.</p>`;
  const form=root.querySelector('form');
  const list=root.querySelector('#items');
  const tx=[];
  const dollars=n=>(n/100).toLocaleString('en-US',{style:'currency',currency:'USD'});
  function render(){
    root.querySelector('#total').textContent='Balance '+dollars(tx.reduce((s,t)=>s+t.cents,0));
    list.replaceChildren();
    tx.forEach(({name,cents},i)=>{
      const row=document.createElement('div');
      const del=document.createElement('button');
      del.textContent='×';
      del.setAttribute('aria-label','Remove '+name);
      del.onclick=()=>{ tx.splice(i,1); render() };
      row.textContent=name+' · '+dollars(cents);
      row.append(del);
      list.append(row);
    });
  }
  form.onsubmit=e=>{
    e.preventDefault();
    const values=new FormData(form);
    const cents=Math.round(Number(values.get('amount'))*100)*Number(values.get('type'));
    tx.unshift({name:values.get('description').trim()||'Transaction',cents});
    form.reset();
    render();
    form.elements.description.focus();
  };
  render();
}

function mountTrail(root){
  root.innerHTML='<canvas width="800" height="580" id="trail" aria-label="Interactive particle trail" tabindex="0"></canvas><p>Drag, move the pointer or use the arrow keys to draw a trail.</p>';
  const canvas=root.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  const colors=['#ff6a30','#ffc834','#9c86ff','#80e3c9'];
  let frame,x=400,y=290;
  const trail=Array.from({length:70},(_,i)=>[400+180*Math.cos(i/14),290+119*Math.sin(i/14)]);
  function draw(){
    ctx.clearRect(0,0,800,580);
    for(let i=trail.length-1;i>=0;i--){
      const pt=trail[i],next=trail[i-1]||[x,y];
      pt[0]+=(next[0]-pt[0])*.63;
      pt[1]+=(next[1]-pt[1])*.63;
      ctx.fillStyle=colors[Math.floor(i/7)%4];
      ctx.beginPath();ctx.arc(...pt,3+(70-i)*.33,0,Math.PI*2);ctx.fill();
    }
    frame=requestAnimationFrame(draw);
  }
  canvas.onpointermove=canvas.onpointerdown=e=>{
    const r=canvas.getBoundingClientRect();
    x=(e.clientX-r.left)*800/r.width;
    y=(e.clientY-r.top)*580/r.height;
  };
  canvas.onkeydown=e=>{
    if(!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    x=Math.min(790,Math.max(10,x+({ArrowRight:40,ArrowLeft:-40}[e.key]||0)));
    y=Math.min(570,Math.max(10,y+({ArrowDown:40,ArrowUp:-40}[e.key]||0)));
  };
  draw();
  return ()=>cancelAnimationFrame(frame);
}

function surprise(){
  const face=document.querySelector('#desktop');
  face.click();
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)
    document.body.animate([{filter:'hue-rotate(160deg)'},{filter:'hue-rotate(0deg)'}],1500);
}
let sequence='';
addEventListener('keydown',e=>{
  if(e.target.matches('input,select'))return;
  sequence=(sequence+e.key.toLowerCase()).slice(-90);
  if(sequence.endsWith('arrowuparrowuparrowdownarrowdownarrowleftarrowrightarrowleftarrowrightba')) surprise();
});
function mountTerminal(root){
  root.innerHTML=`<div id="terminal"><div role="log"></div><form><label>$ <input aria-label="Portfolio command" spellcheck="false" autocomplete="off"></label></form></div>`;
  const input=root.querySelector('input'),log=root.querySelector('[role=log]');
  function say(t){
    const line=document.createElement('div');
    line.textContent=t;
    log.append(line);
    log.scrollTop=log.scrollHeight;
  }
  say('Welcome. Type help for a list of commands.');
  input.focus();
  root.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const cmd=input.value.trim();
    input.value='';
    say('$ '+cmd);
    const [verb,arg='']=cmd.split(/\s+/);
    const sections='home about journey projects playground blogs contact';
    if(verb==='help') say('whoami · ls [projects|blog|-a] · cat blog/latest.md · cd <section> · konami · theme · clear');
    else if(verb==='whoami') say('Atharva Kadam, Data Science student at Rutgers University.');
    else if(verb==='ls'){
      if(arg==='projects') say('Elsewhere  JuliaSet  SmartCamera  MineSweeper  budgetTrackerApp  MinionAI');
      else if(arg.startsWith('blog')) say('blog-6.md  blog-5.md  blog-4.md  blog-3.md  blog-2.md  blog-1.md');
      else say(sections+(arg==='-a'?' .something.html':''));
    }
    else if(verb==='cat'&&arg==='blog/latest.md') say(document.querySelector('.story-link h3').textContent);
    else if(verb==='cat'&&['.something.html','something.html'].includes(arg)){
      const today=new Date();
      if(today.getMonth()===3&&today.getDate()===1) location.href='./something.html';
      else say('Come back on April 1st.');
    }
    else if(verb==='cd'||verb==='open'){
      const id=arg.replace('.md','').replaceAll('/','');
      if(id==='blogs'||id==='blog') location.href='./blogs/';
      else if(sections.split(' ').includes(id)||id==='archives'){
        modal.close();
        location.hash=id==='home'?'hero':id;
      } else say('No such section. Try ls.');
    }
    else if(verb==='konami'){modal.close();surprise()}
    else if(verb==='theme') say('Cream, tangerine and a little bit of mint.');
    else if(verb==='clear') log.replaceChildren();
    else say('Unknown command. Try help.');
  };
}
})();
