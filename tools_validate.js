global.window = {}; const fs=require('fs');
for (const f of fs.readdirSync(__dirname+'/data')) eval(fs.readFileSync(__dirname+'/data/'+f,'utf8'));
let bad=0, total=0; const ids=new Set();
for (const d of window.DECKS){ for(const c of d.cards){ total++;
  if(c.length<3||c.length>6||!c[1]||!c[2]){console.log('bad shape',d.id,c[1]);bad++}
  const k=d.id+c[1]; if(ids.has(k)){console.log('dup',k);bad++} ids.add(k);} 
  console.log(d.id, d.cards.length);}
console.log('total',total,'bad',bad); process.exit(bad?1:0);
