// Regenerate text-translated portfolio derivatives, never the Orta application.
// Run from the repo root: node scripts/translate-orta.mjs
import sharp from 'sharp';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { translations } from './orta-translations.mjs';

const fontDir=join(tmpdir(),'portfolio-orta-fonts');
await mkdir(fontDir,{recursive:true});
const fonts={};
for(const weight of ['Regular','Bold']) {
  const file=join(fontDir,`WantedSans-${weight}.ttf`);
  try { await readFile(file); } catch {
    const url=`https://cdn.jsdelivr.net/gh/wanteddev/wanted-sans@v1.0.3/packages/wanted-sans/fonts/ttf/WantedSans-${weight}.ttf`;
    const response=await fetch(url);
    if(!response.ok) throw new Error(`Font download: ${response.status}`);
    await writeFile(file,Buffer.from(await response.arrayBuffer()));
  }
  fonts[weight]=file;
}
const xml=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let count=0;
for(const [key,regions] of Object.entries(translations)) {
  const input=`public/workflows/orta-${key}.webp`;
  const {data:source,info}=await sharp(input).removeAlpha().raw().toBuffer({resolveWithObject:true});
  const {width,height,channels}=info;
  const pixel=(x,y)=>[...source.subarray((y*width+x)*channels,(y*width+x)*channels+3)];
  for(const lang of ['en','ko']) {
    const patches=[];
    for(const {box:[x,y,w,h],size,weight,align,color:override,background:fill,...copy} of regions) {
      if(x<1||y<0||x+w>=width||y+h>height) throw new Error(`${key}: invalid edit rectangle`);
      // Interpolate the existing background from either side of each text row.
      // This preserves the captured gradient/fade instead of painting a flat
      // rectangle across the app's dark cards and translucent sticky surfaces.
      const pixels=Buffer.alloc(w*h*3);
      const fixed=fill?fill.slice(1).match(/../g).map(v=>parseInt(v,16)):null;
      for(let row=0;row<h;row++) {
        const left=pixel(x-1,y+row),right=pixel(x+w,y+row);
        for(let col=0;col<w;col++) for(let c=0;c<3;c++) {
          pixels[(row*w+col)*3+c]=fixed?.[c]??Math.round(left[c]+(right[c]-left[c])*col/(w-1));
        }
      }
      // Foreground color is sampled from the source's strongest contrasting
      // pixels, so blue buttons, amber debt and muted labels keep their colors.
      const background=pixel(x,y), brightness=p=>p[0]*.2126+p[1]*.7152+p[2]*.0722;
      const light=brightness(background)>130;
      let foreground=background,contrast=0;
      for(let yy=y;yy<y+h;yy++) for(let xx=x;xx<x+w;xx++) {
        const p=pixel(xx,yy),diff=light?brightness(background)-brightness(p):brightness(p)-brightness(background);
        if(diff>contrast) { foreground=p;contrast=diff; }
      }
      const color=override??`#${foreground.map(v=>v.toString(16).padStart(2,'0')).join('')}`;
      const text=copy[lang];
      let fontSize=size,rendered;
      // Fit the real translated label inside its original control. Never clip
      // or stretch glyphs, and never resize/move the captured UI to make room.
      do {
        rendered=await sharp({text:{text:`<span foreground="${color}">${xml(text)}</span>`,fontfile:fonts[weight>=600?'Bold':'Regular'],font:`Wanted Sans ${weight>=600?'Bold ':''}${fontSize}`,rgba:true,dpi:72,align:align==='right'?'right':align==='center'?'centre':'left',spacing:6}}).png().toBuffer({resolveWithObject:true});
        if(rendered.info.width<=w&&rendered.info.height<=h) break;
        fontSize--;
      } while(fontSize>=14);
      if(fontSize<14) throw new Error(`${key}/${lang}: label cannot fit: ${text}`);
      const left=align==='center'?Math.round((w-rendered.info.width)/2):align==='right'?w-rendered.info.width:0;
      const top=Math.floor((h-rendered.info.height)/2);
      const patch=await sharp(pixels,{raw:{width:w,height:h,channels:3}}).composite([{input:rendered.data,left,top}]).png().toBuffer();
      patches.push({input:patch,left:x,top:y});
    }
    await mkdir(`public/workflows/${lang}`,{recursive:true});
    const output=`public/workflows/${lang}/orta-${key}.webp`;
    await sharp(input).composite(patches).webp({lossless:true}).toFile(output);
    // Any changed pixel outside an explicitly translated label is a failure.
    // In particular the phone, icons, privacy masks and numerical-only inputs
    // remain the exact source pixels, not an approximate reconstruction.
    const result=await sharp(output).removeAlpha().raw().toBuffer();
    for(let yy=0;yy<height;yy++) for(let xx=0;xx<width;xx++) {
      const offset=(yy*width+xx)*3;
      if(source[offset]===result[offset]&&source[offset+1]===result[offset+1]&&source[offset+2]===result[offset+2]) continue;
      if(!regions.some(({box:[x,y,w,h]})=>xx>=x&&xx<x+w&&yy>=y&&yy<y+h)) throw new Error(`${output}: unapproved pixel edit at ${xx},${yy}`);
    }
    console.log(`${output}: ${regions.length} translated labels; all other pixels unchanged`);
    count++;
  }
}
console.log(`Wrote ${count} translated captures. Original source files unchanged.`);
