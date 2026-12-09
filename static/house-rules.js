// "Nani's House Rules": a split-flap board that teaches while a report is being checked.
// Edit BOARDS to change the lessons. A row holds 18 characters; longer lines wrap.
(function(){
const BOARDS = [{"t": "Good photos", "l": ["Show it running.", "Water on, in the shot.", "That's your proof."], "p": [0, 1]}, {"t": "Get close", "l": ["Fill the frame.", "One subject.", "No guessing."], "p": [3, 2]}, {"t": "Location", "l": ["Say where.", "\"Loose outlet\" isn't enough.", "Add L: Office."]}, {"t": "Icons", "l": ["Red means act now.", "Not \"Observation\".", "Make them match."]}, {"t": "BlackBOX", "l": ["Your photo proves it works.", "Swap the stock image.", "Add it to the Summary."]}, {"t": "Insurance", "l": ["No blanks.", "No ####.", "N/A is fine."]}];
const box = document.getElementById('rules');
const style = document.createElement('style'); style.textContent = ".board{margin:16px 0;font-family:Lato,Arial,sans-serif;background:#16233D;border-radius:14px;padding:16px;color:#fff;cursor:pointer;perspective:700px}\n.kick{align-items:baseline;display:flex;justify-content:space-between;font-size:12px;font-weight:900;letter-spacing:.18em;color:#FCCC2A;text-transform:uppercase}\n.rows{margin-top:10px}.row{display:grid;grid-template-columns:repeat(18,1fr);gap:2px;margin-top:3px}\n.f{position:relative;height:27px;border-radius:3px;background:linear-gradient(#1b2438 49%,#000 49%,#000 52%,#10182a 52%);font:700 17px/27px 'Roboto Mono',Consolas,monospace;text-align:center;color:#fff}\n.f.turn{animation:turn .07s linear}@keyframes turn{from{transform:scaleY(.15)}}\n.board .pics{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.board .pics:empty{display:none}\n.board .pics figure{margin:0;position:relative}.board .pics img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;display:block}\n.board .pics figure:after{content:\"GOOD\";position:absolute;left:6px;bottom:6px;background:#1E9E4A;font:900 11px Lato,Arial;padding:3px 7px;border-radius:4px}\n.rules[hidden]{display:none}.rules{margin-top:14px}\n.rules .bar{height:10px;background:#fff;border-radius:6px;overflow:hidden}.rules .bar i{display:block;height:100%;width:0;background:#FF003C;transition:width .4s linear}\n@media print{.rules{display:none!important}}\n"; document.head.appendChild(style);
box.innerHTML = '<div class="bar"><i></i></div><div class="board" role="button" tabindex="0" title="Tap for the next rule"><div class="kick"><span><span class="wordmark" style="font-size:17px;color:#fff">Nan<span class="i-dot">ı</span></span>&rsquo;s House Rules</span><span class="topic"></span></div><div class="rows"></div><div class="pics"></div></div><button type="button" class="mute"></button>';
const bar = box.querySelector('.bar i'), board = box.querySelector('.board'), topic = box.querySelector('.topic'), body = box.querySelector('.rows'), pics = box.querySelector('.pics');
const ABC=` ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,:#/"'`, COLS=18, ROWS=6; let flips;
function wrap(lines){const out=[];lines.forEach(l=>{let cur='';l.toUpperCase().split(' ').forEach(w=>{if(cur&&(cur+' '+w).length>COLS){out.push(cur);cur=w}else cur=cur?cur+' '+w:w});out.push(cur)});while(out.length<ROWS)out.push('');return out.slice(0,ROWS)}
// A soft card riffle while the letters move, made in the browser (no sound file). Mute is remembered.
let ac, riffle, muted = false;
try{ muted = localStorage.getItem('nany:muted') === '1'; }catch(e){}
function wake(){  // phones only allow sound that starts from a tap
  const A = window.AudioContext || window.webkitAudioContext;
  if(muted || !A) return;
  ac = ac || new A();
  if(ac.state !== 'running') ac.resume().catch(() => {});
}
function clack(){
  if(muted || !ac || ac.state !== 'running') return;
  if(!riffle){
    riffle = ac.createBuffer(1, Math.round(ac.sampleRate * .09), ac.sampleRate);
    const d = riffle.getChannelData(0), up = .45;
    for(let n = 0; n < d.length; n++){ const x = n / d.length; d[n] = (Math.random() * 2 - 1) * (x < up ? x / up : Math.pow((1 - x) / (1 - up), 2)); }
  }
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = riffle; src.playbackRate.value = .9 + Math.random() * .2;
  f.type = 'lowpass'; f.frequency.value = 3200; f.Q.value = .3; g.gain.value = .16 * (.8 + Math.random() * .4);
  src.connect(f); f.connect(g); g.connect(ac.destination); src.start(ac.currentTime + Math.random() * .012);
}
function flap(lines){
 if(!body.children.length) body.innerHTML=('<div class="row">'+'<span class="f"></span>'.repeat(COLS)+'</div>').repeat(ROWS);
 const cells=body.querySelectorAll('.f'), want=wrap(lines).map(r=>r.padEnd(COLS)).join('');
 body.setAttribute('aria-label',lines.join(' '));
 clearInterval(flips); const calm=matchMedia('(prefers-reduced-motion:reduce)').matches; let tick=0;
 const left=[...cells].map((c,k)=>calm?0:6+(k%COLS)+Math.floor(k/COLS)*3);
 flips=setInterval(()=>{let busy=false;cells.forEach((c,k)=>{const to=want[k];if(left[k]>0&&(c.textContent.trim()||to!==' ')){left[k]--;busy=true;c.textContent=ABC[(k+tick)%ABC.length]}else if(c.textContent!==to){c.textContent=to}else return;c.classList.remove('turn');void c.offsetWidth;c.classList.add('turn')});tick++;if(busy)clack();if(!busy)clearInterval(flips)},70);
}
let i = 0, turn, fill, started = false;
function show(){
  const b = BOARDS[i % BOARDS.length];
  topic.textContent = b.t; flap(b.l);
  pics.innerHTML = (b.p || []).map(n => '<figure><img alt="Good example" src="/static/rule-good-' + (n + 1) + '.jpg"></figure>').join('');
  clearInterval(turn); turn = setInterval(next, 8000);
}
function next(){ i++; show(); }
const mute = box.querySelector('.mute');
mute.style.cssText = 'display:block;margin:-6px 0 0 auto;border:0;background:none;color:#51647F;font:700 13px Lato,Arial,sans-serif;padding:8px 4px;cursor:pointer';
function label(){ mute.innerHTML = muted ? '&#128263; Sound off' : '&#128266; Sound on'; }
mute.addEventListener('click', () => { muted = !muted; try{ localStorage.setItem('nany:muted', muted ? '1' : '0'); }catch(e){} label(); wake(); });
label();
board.addEventListener('click', () => { wake(); next(); });
board.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); next(); } });
window.houseRules = {
  start(){
    this.stop(); wake(); box.hidden = false; bar.style.width = '0';
    const began = Date.now();
    // runs take about 40 to 70 seconds; the bar slows and waits near the end until the result is in
    fill = setInterval(() => { bar.style.width = Math.min(95, (Date.now() - began) / 550) + '%'; }, 400);
    started = true;
    show();
  },
  stop(){
    clearInterval(turn); clearInterval(fill); clearInterval(flips); box.hidden = true;
    if(started) i++;  // the next run opens on a different rule
    started = false;
  }
};

})();
