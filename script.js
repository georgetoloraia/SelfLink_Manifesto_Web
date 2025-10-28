// Background engine: two modes -> 'aura' and 'matrix'
const canvas = document.createElement('canvas');
canvas.className = 'canvas-bg';
document.body.appendChild(canvas);
const ctx = canvas.getContext('2d');
let W, H, RAF;
function resize(){ W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
window.addEventListener('resize', resize); resize();

let mode = document.body.dataset.theme || 'aura';

// ----- Aura mode -----
function drawAuraBackground(){
  ctx.clearRect(0,0,W,H);
  // gradient haze
  const g = ctx.createRadialGradient(W*0.5, H*0.35, 0, W*0.5, H*0.35, Math.max(W,H)*0.8);
  g.addColorStop(0, 'rgba(162,155,254,0.25)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0,0,W,H);

  const t = performance.now()*0.001;
  const rings = 3;
  for(let i=0;i<rings;i++){
    const r = Math.min(W,H)*0.18 + i*26 + Math.sin(t*0.6 + i)*6;
    ctx.beginPath();
    ctx.arc(W/2, H/2, r, 0, Math.PI*2);
    ctx.strokeStyle = `rgba(129,236,236,${0.35 - i*0.08})`;
    ctx.lineWidth = 1.2;
    ctx.shadowColor = '#81ecec';
    ctx.shadowBlur = 8;
    ctx.stroke();
  }

  RAF = requestAnimationFrame(drawAuraBackground);
}

// ----- Matrix mode -----
let pts = [];
function initMatrix(){
  pts = Array.from({length: 75}, () => ({
    x: Math.random()*W, y: Math.random()*H,
    vx: (Math.random()-0.5)*0.45, vy: (Math.random()-0.5)*0.45
  }));
}
function drawMatrixBackground(){
  ctx.clearRect(0,0,W,H);

  // subtle vignette
  const g = ctx.createRadialGradient(W*0.5, H*0.2, 0, W*0.5, H*0.2, Math.max(W,H));
  g.addColorStop(0,'rgba(15,30,60,0.35)');
  g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);

  // move points
  for(const p of pts){
    p.x+=p.vx; p.y+=p.vy;
    if(p.x<0||p.x>W) p.vx*=-1;
    if(p.y<0||p.y>H) p.vy*=-1;
    ctx.beginPath(); ctx.arc(p.x,p.y,2,0,Math.PI*2);
    ctx.fillStyle = '#74b9ff'; ctx.fill();
  }
  // links
  for(let i=0;i<pts.length;i++){
    for(let j=i+1;j<pts.length;j++){
      const dx=pts[i].x-pts[j].x, dy=pts[i].y-pts[j].y;
      const d=Math.hypot(dx,dy);
      if(d<140){
        ctx.strokeStyle = `rgba(124,199,255,${1 - d/140})`;
        ctx.lineWidth = .6;
        ctx.beginPath();
        ctx.moveTo(pts[i].x, pts[i].y);
        ctx.lineTo(pts[j].x, pts[j].y);
        ctx.stroke();
      }
    }
  }

  // occasional shooting line
  if(Math.random()<0.02){
    ctx.strokeStyle = 'rgba(162,155,254,.6)';
    ctx.lineWidth=1.2;
    const y = Math.random()*H;
    ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y+Math.random()*6-3); ctx.stroke();
  }

  RAF = requestAnimationFrame(drawMatrixBackground);
}

// Switcher based on body[data-theme]
function startBg(){
  cancelAnimationFrame(RAF);
  if(mode==='aura'){ drawAuraBackground(); }
  else { initMatrix(); drawMatrixBackground(); }
}
startBg();

// Highlight active nav link
(function(){
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav a').forEach(a=>{
    const href = a.getAttribute('href');
    if(href.endsWith(path)) a.classList.add('active');
  });
})();