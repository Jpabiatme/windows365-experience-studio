import * as esbuild from 'esbuild';
import fs from 'fs';
const r = await esbuild.build({ entryPoints:['src/app.jsx'], bundle:true, minify:true, write:false, outdir:'out', jsx:'automatic', format:'iife', target:['chrome100','edge100','safari15','firefox100'], define:{'process.env.NODE_ENV':'"production"', __HOSTED__: process.env.HOSTED ? 'true' : 'false'}, logLevel:'warning' });
let js='', css='';
for (const f of r.outputFiles) { if (f.path.endsWith('.js')) js=f.text; if (f.path.endsWith('.css')) css=f.text; }
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Windows 365 Experience Studio</title>
<meta name="claude:search" content="An interactive presales experience that explains Windows 365 Cloud PCs through people on a 3D globe. Presenters step through five scenes: meet a Cloud PC, follow a working day across time zones, compare Enterprise with Flex Dedicated and Flex Shared, explore overlapping shifts, and find the right fit for a workforce. Dark navy, Fluent-inspired design with a guided tour and presenter notes.">
<style>${css}</style></head>
<body><div id="root"></div><script>${js.replace(/<\/script/g,'<\\/script')}</script></body></html>`;
fs.mkdirSync('dist',{recursive:true}); fs.writeFileSync(process.env.HOSTED ? 'dist/hosted.html' : 'dist/index.html', html);
if (!process.env.HOSTED) { fs.mkdirSync('docs',{recursive:true}); fs.writeFileSync('docs/index.html', html); fs.writeFileSync('docs/.nojekyll', ''); }
console.log('ok', (html.length/1024).toFixed(0)+'KB');
