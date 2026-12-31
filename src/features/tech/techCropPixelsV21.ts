// Detect only high-confidence uniform black screenshot borders. Never infer a product's content.
export type CropRect={left:number;top:number;right:number;bottom:number}
export const fullCropV21=():CropRect=>({left:0,top:0,right:0,bottom:0})
export function detectBlackBordersV21(data:Uint8ClampedArray,w:number,h:number):CropRect{
 const dark=(x:number,y:number)=>{const i=(y*w+x)*4;return data[i+3]>240&&Math.max(data[i],data[i+1],data[i+2])<=28}
 const row=(y:number)=>{let n=0;for(let x=0;x<w;x++)if(dark(x,y))n++;return n/w>=.90}
 const col=(x:number)=>{let n=0;for(let y=0;y<h;y++)if(dark(x,y))n++;return n/h>=.90}
 function edge(n:number,test:(i:number)=>boolean,reverse:boolean){let last=-1,miss=0;const max=Math.floor(n*.28);for(let i=0;i<max;i++){if(test(reverse?n-1-i:i)){last=i;miss=0}else if(++miss>2)break}return last>=Math.max(3,Math.floor(n*.008))&&last<max-1?last+1:0}
 const t=edge(h,row,false),b=edge(h,row,true),l=edge(w,col,false),r=edge(w,col,true)
 return {left:100*l/w,top:100*t/h,right:100*r/w,bottom:100*b/h}
}
export function validCropV21(r:CropRect){return Object.values(r).every(v=>Number.isFinite(v)&&v>=0&&v<=50)&&r.left+r.right<=65&&r.top+r.bottom<=65}
async function bitmapV21(file:File):Promise<ImageBitmap>{return createImageBitmap(file)}
export async function suggestCropV21(file:File):Promise<CropRect>{
 const im=await bitmapV21(file)
 try{const ratio=Math.min(1,500/im.width,1200/im.height),w=Math.max(1,Math.round(im.width*ratio)),h=Math.max(1,Math.round(im.height*ratio)),canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return fullCropV21();ctx.drawImage(im,0,0,w,h);return detectBlackBordersV21(ctx.getImageData(0,0,w,h).data,w,h)
 }finally{im.close()}
}
export async function renderCropV21(file:File,r:CropRect):Promise<File>{
 if(!validCropV21(r))throw Error('INVALID_CROP')
 const im=await bitmapV21(file)
 try{const x=Math.floor(im.width*r.left/100),y=Math.floor(im.height*r.top/100),w=Math.max(1,Math.floor(im.width*(1-(r.left+r.right)/100))),h=Math.max(1,Math.floor(im.height*(1-(r.top+r.bottom)/100)))
 const scale=Math.min(1,2400/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale))
 const ctx=c.getContext('2d');if(!ctx)throw Error('INVALID_FILE');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,x,y,w,h,0,0,c.width,c.height)
 for(const quality of [.94,.87,.78,.68]){
 const blob=await new Promise<Blob|null>(resolve=>c.toBlob(resolve,'image/jpeg',quality));if(blob&&blob.size<=5*1024*1024)return new File([blob],file.name.replace(/\.[^.]+$/,'')+'-teo.jpg',{type:'image/jpeg'})
 }throw Error('INVALID_FILE')
 }finally{im.close()}
}
