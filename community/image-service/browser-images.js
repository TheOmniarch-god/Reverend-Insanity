// Client-side bandwidth optimisation only: the server must independently decode and validate.
export async function prepareBrowserImage(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>20*1024*1024||file.size===0)throw Error('Unsupported image');
 const bitmap=await createImageBitmap(file);
 try{
  if(bitmap.width*bitmap.height>40000000)throw Error('Image dimensions are too large');
  const canvas=document.createElement('canvas');let ratio=Math.min(1,2048/Math.max(bitmap.width,bitmap.height));
  for(let attempt=0;attempt<5;attempt++){
   canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
   const context=canvas.getContext('2d');if(!context)throw Error('Image processing unavailable');context.drawImage(bitmap,0,0,canvas.width,canvas.height);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',0.8));
   if(!blob||blob.type!=='image/webp')throw Error('Image processing unavailable');
   if(blob.size<=512000)return blob;ratio*=0.75;
  }
  throw Error('Unable to reduce image');
 }finally{bitmap.close()}
}
