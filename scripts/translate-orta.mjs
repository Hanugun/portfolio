// Regenerate text-translated portfolio derivatives, never the Orta application.
// Run from the repo root: node scripts/translate-orta.mjs
import sharp from 'sharp';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { translations, privacyLabels } from './orta-translations.mjs';

const fontDir=join(tmpdir(),'portfolio-orta-fonts');
await mkdir(fontDir,{recursive:true});
const fonts={};
// Neutral UI faces, including actual 600-weight text instead of making every
// semibold source label bold. Pin both locale fonts to a reviewed revision.
for(const [lang,name,path] of [['en','Noto Sans','notosans/NotoSans%5Bwdth,wght%5D.ttf'],['ko','Noto Sans KR','notosanskr/NotoSansKR%5Bwght%5D.ttf']]) {
  const file=join(fontDir,`${name.replaceAll(' ','')}.ttf`);
  try { await readFile(file); } catch {
    const url=`https://raw.githubusercontent.com/google/fonts/2984c575fdce412ee02b2baaba67672b9a9434d8/ofl/${path}`;
    const response=await fetch(url);
    if(!response.ok) throw new Error(`Font download: ${response.status}`);
    await writeFile(file,Buffer.from(await response.arrayBuffer()));
  }
  fonts[lang]={file,name};
}
const xml=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let count=0;
for(const [key,regions] of Object.entries(translations)) {
  const edits=[...regions,...(privacyLabels[key]??[])];
  const input=`public/workflows/orta-${key}.webp`;
  const {data:source,info}=await sharp(input).removeAlpha().raw().toBuffer({resolveWithObject:true});
  const {width,height,channels}=info;
  const pixel=(x,y)=>[...source.subarray((y*width+x)*channels,(y*width+x)*channels+3)];
  for(const lang of ['en','ko']) {
    const patches=[];
    for(const {box:[x,y,w,h],size,weight,align,color:override,background:fill,surface,...copy} of edits) {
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
        rendered=await sharp({text:{text:`<span foreground="${color}" weight="${weight}">${xml(text)}</span>`,fontfile:fonts[lang].file,font:`${fonts[lang].name} ${fontSize}`,rgba:true,dpi:72,align:align==='right'?'right':align==='center'?'centre':'left',spacing:6}}).png().toBuffer({resolveWithObject:true});
        if(rendered.info.width<=w&&rendered.info.height<=h) break;
        fontSize--;
      } while(fontSize>=14);
      if(fontSize<14) throw new Error(`${key}/${lang}: label cannot fit: ${text}`);
      const left=align==='center'?Math.round((w-rendered.info.width)/2):align==='right'?w-rendered.info.width:0;
      const top=surface==='sales-footer'?5:Math.floor((h-rendered.info.height)/2);
      // This redaction reaches the existing rounded chip's edge. Keep that
      // captured contour instead of extending a dark rectangle beyond it.
      const base=surface==='shop-chip'
        ? sharp(Buffer.from(`<svg width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f4f5f7"/><rect x="55" y="237" width="275" height="87" rx="43.5" fill="#172033"/></svg>`))
        : surface==='sales-footer'
        ? sharp(Buffer.from(`<svg width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffffff"/><rect x="66" y="1316.5" width="161" height="146" rx="43" fill="#e8f2ff"/></svg>`))
        : sharp(pixels,{raw:{width:w,height:h,channels:3}});
      const overlays=[];
      if(surface==='sales-footer') {
        // The old mask also covered the top of the native calendar icon. Reuse
        // that same icon's pixels from the supplied, already-redacted sale
        // capture; its position and ink silhouette match the completion screen.
        const icon=await sharp('public/workflows/orta-sale-0-empty.webp').extract({left:125,top:1348,width:42,height:11}).removeAlpha().raw().toBuffer();
        const rgba=Buffer.alloc(42*11*4);
        for(let i=0;i<42*11;i++) { rgba.set([23,32,51],i*4);rgba[i*4+3]=Math.min(255,Math.round((255-icon[i*3])*255/(255-23))); }
        overlays.push({input:await sharp(rgba,{raw:{width:42,height:11,channels:4}}).png().toBuffer(),left:125-x,top:1348-y});
      }
      const patch=await base.composite([...overlays,{input:rendered.data,left,top}]).png().toBuffer();
      patches.push({input:patch,left:x,top:y});
    }
    await mkdir(`public/workflows/${lang}`,{recursive:true});
    const output=`public/workflows/${lang}/orta-${key}.webp`;
    await sharp(input).composite(patches).webp({lossless:true}).toFile(output);
    // Any changed pixel outside an explicit label or existing redaction fails.
    // In particular the phone, icons and numerical-only inputs
    // remain the exact source pixels, not an approximate reconstruction.
    const result=await sharp(output).removeAlpha().raw().toBuffer();
    for(let yy=0;yy<height;yy++) for(let xx=0;xx<width;xx++) {
      const offset=(yy*width+xx)*3;
      if(source[offset]===result[offset]&&source[offset+1]===result[offset+1]&&source[offset+2]===result[offset+2]) continue;
      if(!edits.some(({box:[x,y,w,h]})=>xx>=x&&xx<x+w&&yy>=y&&yy<y+h)) throw new Error(`${output}: unapproved pixel edit at ${xx},${yy}`);
    }
    console.log(`${output}: ${regions.length} translated labels, ${edits.length-regions.length} existing redactions restyled; all other pixels unchanged`);
    count++;
  }
}
console.log(`Wrote ${count} translated captures. Original source files unchanged.`);
