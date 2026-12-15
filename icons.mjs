import fs from 'node:fs'
import {crc32,deflateSync} from 'node:zlib'

// Original Ascend path in the 120-unit viewBox.
const strokes=[[28,82,49,61],[49,61,63,72],[63,72,91,35],[68,35,91,35],[91,35,91,58]]
const silver=[196,203,212], pink=[232,161,188]
function sample(x,y,small){
 const r=Math.hypot(x,y)
 if(Math.abs(r-97.5)<(small?5:2.5)){
  const a=(Math.atan2(y,x)*180/Math.PI+360)%360
  if(a>=8&&a<=82)return pink
  if(a>=188&&a<=262)return silver
 }
 if(Math.abs(r-99)<1)return [49,53,60]
 x=x/1.067+60;y=y/1.067+60
 for(const [a,b,c,d] of strokes){
  const u=c-a,v=d-b
  const t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v)))
  if(Math.hypot(x-a-t*u,y-b-t*v)<(small?6:4))return silver
 }
 return Math.hypot(Math.max(0,Math.abs(x-60)-33),Math.max(0,Math.abs(y-60)-33))<=27?[20,23,27]:[16,18,22]
}
function int(n){const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(tag,data){
 const bytes=Buffer.concat([Buffer.from(tag),data])
 return Buffer.concat([int(data.length),bytes,int(crc32(bytes))])
}
function png(n,scale){
 const data=Buffer.alloc(n*(3*n+1))
 const step=200/(n*scale)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const rgb=[0,0,0]
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const p=sample((x+(i+.5)/4-n/2)*step,(y+(j+.5)/4-n/2)*step,n<=48)
   for(let c=0;c<3;c++)rgb[c]+=p[c]
  }
  for(let c=0;c<3;c++)data[y*(3*n+1)+1+x*3+c]=Math.round(rgb[c]/16)
 }
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([int(n),int(n),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(data)),chunk('IEND',Buffer.alloc(0))])
}
export function makeIcons(){
 const manifest=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'))
 manifest.icons=[]
 const paths=[]
 for(const [size,scale,name] of [[48,.94,'tab'],[180,.84,'ios'],[192,.86,'192'],[512,.86,'512'],[512,.76,'maskable']]){
  const src='ascend-'+name+'.png'
  fs.writeFileSync('public/'+src,png(size,scale))
  paths.push('./'+src)
  if(size>=192)manifest.icons.push({src,sizes:size+'x'+size,type:'image/png',purpose:name==='maskable'?'maskable':'any'})
 }
 fs.writeFileSync('public/manifest.webmanifest',JSON.stringify(manifest))
 return paths
}