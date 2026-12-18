const {P,HOLES}=require('./land.js');
function pip(pt,poly){let [x,y]=pt,ins=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];if(((yi>y)!=(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))ins=!ins;}return ins;}
const N=+process.argv[2]||14000;const out=[];const ga=Math.PI*(3-Math.sqrt(5));
for(let i=0;i<N;i++){const y=1-(i/(N-1))*2;const r=Math.sqrt(1-y*y);const th=ga*i;const x=Math.cos(th)*r,z=Math.sin(th)*r;
 const lat=Math.asin(y)*180/Math.PI;const lon=Math.atan2(z,x)*180/Math.PI;
 if(lat<-80) continue;
 let land=false;for(const k in P){if(pip([lon,lat],P[k])){land=true;break;}}
 if(land&&pip([lon,lat],HOLES.caspian))land=false;
 if(land)out.push(Math.round(lon*10),Math.round(lat*10));}
require('fs').writeFileSync('src/landdots.js','// Generated from simplified hand-authored outlines (tools/land.js). [lon*10, lat*10] pairs.\nexport const LAND_DOTS = new Int16Array(['+out.join(',')+']);\n');
console.log(out.length/2,'dots');
// preview
const W=1440,H=720;const px=out;require('fs').writeFileSync('/tmp/dots.json',JSON.stringify(px));
