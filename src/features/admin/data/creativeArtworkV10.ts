// Original procedural graphic compositions, not photographic assets.
export const creativeServices = [
 ['capcut-pro','#65d9f3'],['canva-pro','#b28cff'],['claude-pro','#f0a580'],
 ['gemini-pro','#96b5ff'],['chatgpt-plus','#6ae2bd'],['snapchat-plus','#f2d950'],
 ['netflix','#ff6876'],['spotify-premium','#69e998'],['perplexity-pro','#6ae0dd'],
 ['microsoft-copilot-pro','#91afff'],['midjourney','#b8a7f8'],['elevenlabs','#d7e1f1'],
] as const
export const creativeLayouts = [
 ['مدار','Orbite','◎'],['منصة','Podium','◇'],['زجاج','Verre','▱'],['موجة','Onde','≋'],['نجوم','Éclat','✦'],
] as const
export function serviceAccent(slug:string):string {return creativeServices.find(x=>x[0]===slug)?.[1]||'#8bafff'}
export function drawCreativeArtwork(ctx:CanvasRenderingContext2D,w:number,h:number,accent:string,layout:number,seedText:string){
 const seed=Array.from(seedText).reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,17)
 const at=(i:number)=>((Math.sin(seed*.001+i*49.37)*43758.5453)%1+1)%1
 ctx.save();const glow=ctx.createRadialGradient(w*(.27+at(1)*.46),h*.38,0,w*.5,h*.45,w*.8);glow.addColorStop(0,accent+'45');glow.addColorStop(.5,accent+'10');glow.addColorStop(1,'#07101b00');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
 const ellipse=(x:number,y:number,rx:number,ry:number,rotation:number)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,rotation,0,Math.PI*2)}
 const cy=h*.49; const size=Math.min(w,h)
 if(layout===0){ // orbital rings
  for(let i=0;i<6;i++){ctx.strokeStyle=accent+(i%2?'39':'73');ctx.lineWidth=i===2?9:2;ellipse(w*.5,cy,size*(.28+i*.047),size*(.12+i*.028),-.58+at(2)*.25);ctx.stroke()}
  for(let i=0;i<5;i++){const a=at(5+i)*Math.PI*2;ctx.fillStyle=accent;ctx.shadowColor=accent;ctx.shadowBlur=24;ellipse(w*.5+Math.cos(a)*size*.4,cy+Math.sin(a)*size*.19,5+i,5+i,0);ctx.fill()}
 }else if(layout===1){ // layered metallic podium
  for(let i=0;i<3;i++){const y=h*.58+i*size*.045;const rx=size*(.22+i*.07);const g=ctx.createLinearGradient(w/2-rx,y,w/2+rx,y+size*.07);g.addColorStop(0,'#101929');g.addColorStop(.47,accent+'99');g.addColorStop(1,'#17233a');ctx.fillStyle=g;ellipse(w*.5,y,rx,size*.065,0);ctx.fill();ctx.strokeStyle=accent+'75';ctx.lineWidth=2;ctx.stroke()}
  ctx.strokeStyle=accent+'66';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(w*.13,h*.24);ctx.lineTo(w*.35,h*.7);ctx.lineTo(w*.75,h*.7);ctx.lineTo(w*.88,h*.24);ctx.stroke()
 }else if(layout===2){ // tilted glass panels
  for(let i=0;i<4;i++){ctx.save();ctx.translate(w*(.15+i*.23),h*(.29+at(i+7)*.22));ctx.rotate(-.32+at(i+20)*.64);const g=ctx.createLinearGradient(-size*.12,0,size*.13,size*.23);g.addColorStop(0,accent+'44');g.addColorStop(1,'#09132722');ctx.fillStyle=g;ctx.strokeStyle=accent+'60';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(-size*.1,-size*.13,size*.22,size*.29,24);ctx.fill();ctx.stroke();ctx.restore()}
 }else if(layout===3){ // flowing waves
  for(let i=0;i<9;i++){ctx.beginPath();ctx.moveTo(-40,h*.25+i*size*.04);ctx.bezierCurveTo(w*.28,h*.04+i*size*.05,w*.6,h*.82+i*size*.02,w+40,h*.32+i*size*.04);ctx.strokeStyle=accent+(i%3===0?'65':'24');ctx.lineWidth=i%3===0?7:2;ctx.stroke()}
 }else{ // constellation
  const pts=Array.from({length:19},(_,i)=>[w*(.06+at(i*3+2)*.88),h*(.19+at(i*3+3)*.58)])
  ctx.strokeStyle=accent+'35';ctx.lineWidth=2;for(let i=1;i<pts.length;i++){ctx.beginPath();ctx.moveTo(...pts[i-1] as [number,number]);ctx.lineTo(...pts[i] as [number,number]);ctx.stroke()}
  for(const [x,y] of pts){ctx.fillStyle=accent;ctx.shadowColor=accent;ctx.shadowBlur=16;ellipse(x,y,4,4,0);ctx.fill()}
 }
 ctx.shadowBlur=0;drawServiceObjects(ctx,w,h,accent,layout,seedText);ctx.strokeStyle=accent+'45';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(28,28,w-56,h-56,32);ctx.stroke();ctx.restore()
}

// Semantic emblems, not official brand marks. Keep the main text area clear.
function drawServiceObjects(ctx:CanvasRenderingContext2D,w:number,h:number,accent:string,layout:number,slug:string){
 const glyphs:Record<string,string>={'capcut-pro':'✂','canva-pro':'✎','claude-pro':'▤','gemini-pro':'✦','chatgpt-plus':'•••','snapchat-plus':'◉','netflix':'▶','spotify-premium':'♫','perplexity-pro':'⌕','microsoft-copilot-pro':'⌘','midjourney':'◈','elevenlabs':'≋'};
 const glyph=glyphs[slug]||'✦';const unit=Math.min(w,h);const positions=[[.12,.35,-.24],[.88,.46,.25],[.15,.53,-.18],[.86,.29,.28],[.12,.64,-.32]];
 const [x,y,angle]=positions[layout]||positions[0];
 const r=unit*.095;
 const token=(px:number,py:number,scale:number,rotation:number)=>{
  ctx.save();ctx.translate(px,py);ctx.rotate(rotation);ctx.scale(scale,scale);
  ctx.shadowColor='#00000099';ctx.shadowBlur=r*.35;ctx.shadowOffsetY=r*.21;
  const side=ctx.createLinearGradient(-r,0,r,r);side.addColorStop(0,'#101725');side.addColorStop(.5,accent+'aa');side.addColorStop(1,'#172238');
  ctx.fillStyle=side;ctx.beginPath();ctx.roundRect(-r,-r+r*.20,2*r,2*r,r*.34);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  const face=ctx.createLinearGradient(-r,-r,r,r);face.addColorStop(0,accent);face.addColorStop(.24,accent+'b0');face.addColorStop(.7,'#172438');face.addColorStop(1,'#0a1425');
  ctx.fillStyle=face;ctx.beginPath();ctx.roundRect(-r,-r,2*r,2*r,r*.34);ctx.fill();ctx.strokeStyle='#ffffff65';ctx.lineWidth=Math.max(1,r*.021);ctx.stroke();
  ctx.beginPath();ctx.moveTo(-r*.7,-r*.76);ctx.lineTo(r*.38,-r*.76);ctx.strokeStyle='#ffffff7a';ctx.stroke();
  ctx.fillStyle='#eaf4ff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`bold ${r*(glyph==='•••'?.85:1.13)}px Arial, sans-serif`;ctx.fillText(glyph,0,0,r*1.52);
  ctx.restore();
 };
 ctx.save();ctx.globalAlpha=.84;token(w*x,h*y,1,angle);ctx.globalAlpha=.42;token(w*(1-x),h*(y<.45?.63:.28),.58,-angle);ctx.restore();
}
