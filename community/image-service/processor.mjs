// WebAssembly image processor for a future Supabase Edge upload handler.
// Caller MUST initialize ImageMagick before use. This module does not authenticate,
// persist objects, enforce user quotas, or by itself create a safe upload service.
import {ImageMagick, MagickFormat, ResourceLimits} from '@imagemagick/magick-wasm';
const MAX_BYTES=512000, MAX_SIDE=2048, MAX_PIXELS=4194304;
export function configureImageLimits(){
 ResourceLimits.width=BigInt(MAX_SIDE);ResourceLimits.height=BigInt(MAX_SIDE);
 ResourceLimits.area=BigInt(MAX_PIXELS);ResourceLimits.listLength=2n;
 ResourceLimits.maxProfileSize=1048576n;ResourceLimits.disk=0n;ResourceLimits.memory=134217728n;
}
export function processImage(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length<12||bytes.length>MAX_BYTES)throw Error('Invalid image size');
 if(String.fromCharCode(...bytes.slice(0,4))!=='RIFF'||String.fromCharCode(...bytes.slice(8,12))!=='WEBP')throw Error('Unsupported image type');
 try{
  return ImageMagick.readCollection(bytes,MagickFormat.WebP,images=>{
   if(images.length!==1)throw Error('Animation not supported');
   const image=images[0];
   if(image.width<1||image.height<1||image.width>MAX_SIDE||image.height>MAX_SIDE||image.width*image.height>MAX_PIXELS)throw Error('Invalid image dimensions');
   image.autoOrient();image.strip();image.quality=80;
   const output=image.write(MagickFormat.WebP,data=>new Uint8Array(data));
   if(output.length>MAX_BYTES)throw Error('Image too large after processing');
   return {bytes:output,width:image.width,height:image.height};
  });
 }catch{throw Error('Invalid or unsupported image')}
}
