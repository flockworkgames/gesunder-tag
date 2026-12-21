// Einmalig benutzt: gab Rezepten unter 500 kcal pro Portion eine Beilage (Ziel ca. 600 kcal).
const fs=require('fs');const F=process.argv[2];const src=fs.readFileSync(F,'utf8');
const head=src.slice(0,src.indexOf('const REZEPTE=['));
eval(src.replace('const REZEPTE','global.R'));
const TARGET=600;
// Beilagen: kcal pro g, Zutat, Einheit, Rundung, min/max g pro Portion, Schritt
const B={
 reis:{k:3.5,n:'Beilage: Reis',u:'g',r:10,min:50,max:125,s:'Beilage: Reis nach Packung in Salzwasser garen.'},
 kart:{k:0.75,extra:40,n:'Beilage: Kartoffeln',u:'g',r:50,min:150,max:400,oil:1,s:'Beilage: Kartoffeln in Spalten schneiden, mit Öl, Salz und Paprikapulver mischen und bei 200 °C etwa 20 Minuten im Airfryer knusprig garen, zwischendurch schütteln. Am besten vor dem Fleisch garen und kurz warm halten.'},
 fladen:{k:2.7,n:'Beilage: Fladenbrot',u:'g',r:10,min:60,max:150,s:'Beilage: Fladenbrot kurz im Airfryer oder Toaster aufbacken.'},
 brot:{k:1.1,n:'Beilage: Vollkornbrot',u:'Scheiben',r:1,per:50*2.2,min:1,max:3,s:'Beilage: Vollkornbrot dazu reichen oder als Croûtons mitrösten.'},
};
// Zutat erhöhen: Regex auf vorhandene Zutat, kcal pro Einheit
const MORE={
 couscous:{re:/Couscous/i,k:3.6,r:10},
 reis:{re:/reis$|Reis$/,k:3.5,r:10},
 kart:{re:/Kartoffeln/,k:0.75,r:50},
 roesti:{re:/Rösti/,k:90,r:1,unit:true},
 nudeln:{re:/Vollkornnudeln/,k:1.5,r:10},
};
const PLAN={
 'h-paprika':'reis','h-couscous':'+couscous','h-bohnen':'reis','h-pfanne-aprikose':'reis','h-asia-ananas':'+reis',
 'h-kokos-limette':'reis','h-spanisch':'reis','h-feurig':'reis','h-fenchel':'reis','h-champignon':'reis','h-kurkuma':'reis',
 'p-kokos-curry':'reis','p-fix-wie-nix':'reis','p-asia':'reis','p-bohnen-tomaten':'+reis','p-spiesse':'reis','p-senfrahm':'reis',
 'p-turbo-wok':'reis','p-paprika-pilz':'reis','p-curry-rosinen':'+reis','p-stroganoff-reis':'+reis','p-stroganoff-roesti':'+roesti',
 'p-geschnetzeltes':'+reis','p-kohlrabi':'+kart','p-weintrauben':'reis',
 'a-haehnchenbrust':'kart','a-streifen-paprika':'kart','a-protein-streifen':'kart','a-pute-rosmarin':'kart','a-caesar':'brot',
 'a-honig-senf':'+kart','a-caprese':'reis','a-gyros':'fladen','a-mac-cheese':'+nudeln','a-nuggets':'kart','a-korea':'reis',
 'a-filet-paprika':'reis','a-flammkuchen-schnitzel':'+kart'};
const rnd=(x,r)=>Math.round(x/r)*r;
{const r=R.find(r=>r.id==='h-brokkoli-reis');r.p=3;delete r.w;r.b=1}
for(const r of R){const plan=PLAN[r.id];if(!plan)continue;if(!r.w||r.w[0]>=500)continue;
 const def=TARGET-r.w[0];
 if(plan[0]==='+'){const m=MORE[plan.slice(1)];const z=r.z.find(z=>m.re.test(z[2])&&z[0]);if(!z)throw r.id;
  let add=m.unit?Math.max(1,Math.round(def/m.k)):rnd(def/m.k,m.r);if(z[1]===''&&m.re.source==='Kartoffeln')add=Math.max(1,Math.round(def/(m.k*120)));add*=r.p;z[0]=Math.round((z[0]+add)*10)/10;
  r.z=r.z.map(x=>x);r.b=1}
 else{const b=B[plan];let pp;
  if(b.per){pp=Math.min(b.max,Math.max(b.min,Math.round(def/b.per)))}
  else pp=Math.min(b.max,Math.max(b.min,rnd((def-(b.extra||0))/b.k,b.r)));
  r.z.push([pp*r.p,b.u,b.n]);if(b.oil)r.z.push([r.p,'TL','Beilage: Öl für die Kartoffeln']);
  r.s.push(b.s);r.b=1}
 delete r.w}
const q=x=>"'"+String(x).replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"'";
const num=x=>String(x);
const ser=r=>{const o=["id:"+q(r.id),"n:"+q(r.n),"k:"+q(r.k),"m:"+r.m,"p:"+r.p];if(r.w)o.push("w:["+r.w.join(',')+"]");o.push("q:"+q(r.q));
 return '{'+o.join(',')+",\n z:["+r.z.map(z=>'['+num(z[0])+','+q(z[1])+','+q(z[2])+']').join(',')+"],\n s:["+r.s.map(q).join(',')+"]}"};
fs.writeFileSync(F,head+'const REZEPTE=[\n'+R.map(ser).join(',\n')+'\n];\n');
console.log(R.filter(r=>r.b).length,'angepasst');
