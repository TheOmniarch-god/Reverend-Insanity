'use strict';
// Offline experiment, not a complete upload service or an authorization boundary.
const sharp=require('sharp');
const MAX_INPUT_BYTES=20*1024*1024;
const MAX_INPUT_PIXELS=40_000_000;
const MAX_OUTPUT_BYTES=500*1024;
const MAX_DIMENSION=2048;
function signature(buffer){
  if(buffer.length>=3 && buffer[0]===0xff && buffer[1]===0xd8 && buffer[2]===0xff)return 'jpeg';
  if(buffer.length>=8 && buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return 'png';
  if(buffer.length>=12 && buffer.toString('ascii',0,4)==='RIFF' && buffer.toString('ascii',8,12)==='WEBP')return 'webp';
  return null;
}
async function prepareImage(buffer){
  if(!Buffer.isBuffer(buffer) || buffer.length===0 || buffer.length>MAX_INPUT_BYTES)throw Error('Invalid image size');
  const kind=signature(buffer);
  if(!kind)throw Error('Unsupported image type');
  const options={limitInputPixels:MAX_INPUT_PIXELS,failOn:'warning',animated:true};
  let meta;
  try{meta=await sharp(buffer,options).metadata()}catch{throw Error('Invalid image')}
  if(meta.format!==kind || !meta.width || !meta.height || meta.width*meta.height>MAX_INPUT_PIXELS || (meta.pages||1)!==1)throw Error('Invalid image');
  // Decode from the original bytes on every attempt. Sharp strips EXIF/XMP/IPTC by default;
  // do not add withMetadata/keepMetadata. Never return the original input bytes.
  let dimension=MAX_DIMENSION;
  for(let attempt=0;attempt<5;attempt++){
    let result;
    try{result=await sharp(buffer,options).rotate().resize({width:dimension,height:dimension,fit:'inside',withoutEnlargement:true}).webp({quality:80}).toBuffer({resolveWithObject:true})}catch{throw Error('Invalid image')}
    if(result.data.length<=MAX_OUTPUT_BYTES)return {data:result.data,width:result.info.width,height:result.info.height,format:'webp'};
    dimension=Math.floor(dimension*.75);
  }
  throw Error('Image could not be reduced to the output limit');
}
module.exports={prepareImage,MAX_INPUT_BYTES,MAX_INPUT_PIXELS,MAX_OUTPUT_BYTES,MAX_DIMENSION};
