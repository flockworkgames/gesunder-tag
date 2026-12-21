// Schätzt Nährwerte pro Portion: [kcal, Protein g, Zucker g, Fett g]
// Aufruf: node tools/naehrwerte.js app/src/main/assets/rezepte.js          (zeigt die Werte)
//        node tools/naehrwerte.js app/src/main/assets/rezepte.js --write  (schreibt w: in Rezepte ohne Werte)
const fs=require('fs');const F=process.argv[2];
const src=fs.readFileSync(F,'utf8');eval(src.replace('const REZEPTE','global.R'));
// [regex, kcal,P,Z,F per 100 g, Stückgewicht g, EL g, Scheibe g]
const D=[
[/doppelte Hähnchen/,110,23.5,0,1.5,300],
[/Oberkeule/,160,19,0,9,100],
[/Hähnchen/,110,23.5,0,1.5,150],
[/Pute/,105,24,0,1,150],
[/Reis$|reis$|Basmati/,350,7,0.2,0.6],
[/Couscous/,360,12,0.5,1.5],
[/Vollkornnudeln \(gekocht\)/,150,6,1,1],
[/Tagliatelle|kurze Nudeln/,355,12.5,3,1.5],
[/Glasnudeln/,350,0.2,0,0.1],
[/Gnocchi/,150,3.5,1,0.5],[/Schupfnudeln/,165,4,1,1.5],
[/Rösti/,150,2.5,0.5,6,60],
[/Kartoffeln/,75,2,0.8,0.1,120],
[/Butter/,740,0.7,0.6,82,0,12],
[/Öl$|öl$|Öl /,884,0,0,100,0,10],
[/Kochsahne/,165,2.8,3.5,15],
[/saure Sahne/,115,3,3.5,10,0,15],
[/[Ss]ahne(?!-)/,320,2.4,3,32],
[/Schmand/,240,2.6,3.5,24],[/Crème fraîche/,290,2.4,2.5,30],[/Crème légère/,180,3,3.5,17],
[/Frischkäse light/,140,8,4,10],[/Frischkäse/,260,5.5,3.5,25],[/Mascarpone/,410,4,4,42],
[/fettarme Milch/,47,3.4,4.9,1.5],[/Milch/,64,3.3,4.8,3.5],[/Joghurt/,62,3.5,4,3.5],
[/Parmesan/,390,32,0,28,0,6],[/Bergkäse/,400,28,0,32],[/Gorgonzola/,350,19,0,30],[/Mozzarella/,250,18,1,19],
[/Schafskäse/,260,17,0.5,21],[/geriebener Käse/,360,25,0,28,0,6],
[/Kochschinken/,110,19,1,3.5,0,0,25],[/Bacon|Speck/,400,13,0,38,0,0,15],
[/^Ei(er)?$/,140,12.5,0.5,10,60],
[/^Salz|Pfeffer|Paprikapulver|Knoblauchpulver|Kreuzkümmel|Kurkuma|Curry$|Gyros|Rosmarin|Thymian|Backpulver|Gurkenwasser|Kräuter|Basilikum|Koriander|Petersilie|Kerbel|Minze|Melisse|Schnittlauch|rühpulver|Hühnerbrühe (Instant)|rühe \(Pulver\)|Sambal/,0,0,0,0],
[/[Bb]rühe/,3,0.2,0.2,0.1],
[/Weißwein \(/,80,0.1,0.5,0],[/Sherry/,120,0.2,1,0],
[/Paprika$/,30,1,4.5,0.3,160],
[/Fleischtomaten/,18,0.9,2.6,0.2,200],[/stückige Tomaten/,22,1.2,3.5,0.2],
[/getrocknete Tomaten/,250,13,30,3,5],[/Paste aus getrockneten/,300,4,20,25,0,15],
[/Tomatenmark/,80,4,12,0.5,0,15],[/[Tt]omate/,18,0.9,2.6,0.2,100],
[/Lauchzwiebeln|Frühlingszwiebeln/,30,1.8,2.3,0.3,15],
[/Zwiebel/,40,1.2,4.5,0.1,80],[/Schalotten/,40,1.2,4.5,0.1,30],
[/Knoblauch/,140,6,1,0.5,4],
[/Zucchini/,19,1.6,2,0.4,250],[/Brokkoli/,34,3.5,1.7,0.4,400],[/Blumenkohl/,25,2,2.5,0.3,800],
[/[Ss]pinat/,23,2.9,0.4,0.4],[/Champignons/,22,3,0.5,0.3],[/Shiitake/,34,2.2,2,0.5],
[/Möhren/,36,0.9,4.7,0.2,80],[/Lauch/,30,1.5,2.5,0.3],
[/Bohnenkerne/,100,7,1,0.5],[/[Bb]ohnen/,30,2,1.5,0.2],
[/Erbsen/,80,5.5,4.5,0.4],[/Zuckerschoten/,42,2.8,4,0.2],[/Sojasprossen/,30,3,0.5,0.2],
[/Kohlrabi/,27,2,3.5,0.1],[/Fenchel/,30,1.2,3,0.2,250],
[/kleine Salatgurke/,13,0.6,1.5,0.1,250],[/Gurke/,13,0.6,1.5,0.1,400],
[/Rote Bete/,43,1.6,7,0.2],
[/Kopfsalat/,15,1.3,1,0.2,300],[/Rucola|[Ss]alat/,15,1.3,1,0.2,0,0,0,30],
[/Avocado/,200,2,0.7,20,150],
[/süß-sauer/,140,0.5,30,0.3,0,18],[/Sweet-Chili/,220,0.5,50,0.5,0,18],[/Gochujang/,220,5,35,2,0,20],
[/Chili|Peperoni/,30,1.5,4,0.3,10],
[/Gewürzgurken/,20,0.5,2.5,0.2],[/Weintrauben/,70,0.7,16,0.2],
[/frische Ananas/,50,0.5,10,0.1],[/Ananas/,60,0.4,14,0.1],
[/Aprikosen/,65,0.5,14,0.1,250],[/Mandarinen/,60,0.6,14,0,175],
[/Limette|Zitrone$/,30,0.5,2,0.2,60],[/Zitronensaft|Essig/,25,0.3,2,0,0,15],
[/Ingwer/,80,1.8,1.7,0.8,15],
[/Oliven$/,145,1,0,15],[/Rosinen/,300,3,59,0.5],[/Preiselbeeren/,190,0.3,45,0.3,0,20],
[/Kokosmilch/,180,2,2.5,18],[/Ketchup/,105,1.5,22,0.2,0,15],
[/Honig/,305,0.3,80,0,0,20],[/^Zucker$/,400,0,100,0,0,12],
[/Sojasoße/,60,8,1,0,0,15],[/Austernsoße/,100,2,20,0,0,18],[/Fischsoße/,35,5,3,0,0,18],
[/Erdnusscreme|Erdnussmus/,600,25,5,50,0,16],[/Mandeln/,600,21,4,52],[/Cashew/,580,18,6,46],
[/Walnüsse/,680,15,2.5,65],[/Erdnüsse/,600,25,4,50],
[/Mehl/,350,10,0.5,1,0,10],[/Paniermehl|Panko/,360,11,3,2,0,10],[/Cornflakes/,370,7,3,1],
[/Stärke|stärke/,350,0.3,0,0.1,0,10],[/Soßenbinder/,380,0.5,1,3,0,10],
[/Fladenbrot/,270,9,2,1.5,80],[/Vollkornbrot/,220,8,3,1.5,0,0,50],
[/Tortilla/,300,9,2,7,60],[/Toast/,250,9,4,4,0,0,30],
[/Stroganoff/,90,1.5,5,6],[/Geflügel-Sahne-Soße/,100,1.5,3,8],
[/Senf/,90,6,3,4,0,15],
];
const U={g:1,ml:1,kg:1000,TL:5,Zehe:4,Zehen:4,cm:5,Stück:15,Handvoll:30,Dose:240,Bund:100,Stiele:0,Stiel:0,Topf:0};
function grams(a,u,n,d){
 if(u===''){const m=n.match(/à (\d+) g/);if(m)return a*+m[1];if(!d[5])throw 'Stückgewicht fehlt: '+n;return a*d[5]}
 if(u==='EL')return a*(d[6]||15);
 if(u==='Scheibe'||u==='Scheiben')return a*(d[7]||25);
 if(u==='Handvoll')return a*(d[8]||30);
 if(u==='Dose'){const m=n.match(/\((\d+) ml\)/);if(d[5]&&/Aprikosen|Mandarinen/.test(n))return a*d[5];return a*240}
 if(/Lauchzwiebeln|Frühlingszwiebeln/.test(n)&&u==='Bund')return a*100;
 if(u==='Bund')return 0;
 if(!(u in U))throw 'Einheit? '+u+' '+n;return a*U[u]}
const out={};
for(const r of R){const t=[0,0,0,0];
 for(const [a,u,n] of r.z){if(!a)continue;const d=D.find(x=>new RegExp(x[0].source,'i').test(n));if(!d)throw 'unbekannt: '+n;
  const g=grams(a,u,n,d);for(let i=0;i<4;i++)t[i]+=g*d[i+1]/100}
 // Bratöl bleibt zum Teil in der Pfanne: keine Korrektur, eher großzügig geschätzt
 out[r.id]=[Math.round(t[0]/r.p/10)*10,Math.round(t[1]/r.p),Math.round(t[2]/r.p),Math.round(t[3]/r.p)]}
if(process.argv[3]==='--write'){
 let s=src;for(const [id,w] of Object.entries(out)){if(new RegExp("\\{id:'"+id+"',[^\\n]*,w:\\[").test(s))continue;const re=new RegExp("(\\{id:'"+id+"',[^\\n]*?,q:)");
  if(!re.test(s))throw 'id '+id;s=s.replace(re,(m)=>m.replace(/,q:$/,',w:['+w.join(',')+'],q:'))}
 fs.writeFileSync(F,s)}
else for(const r of R)console.log(out[r.id].join('\t'),'\t',r.p,r.n)
