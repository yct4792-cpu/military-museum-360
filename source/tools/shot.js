/* Screenshot scenes and report errors.
   node tools/shot.js id1,id2,...   -> test/shots/<id>-real.png, <id>-xray.png, <id>-s<N>.png (with steps flag)
   node tools/shot.js --file a-air.js [--steps]   -> all items defined in that file */
const launch=require('./browser');
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../src'),OUT=path.resolve(__dirname,'../test/shots')+'/';fs.mkdirSync(OUT,{recursive:true});
const args=process.argv.slice(2);const steps=args.includes('--steps');const fi=args.indexOf('--file');
const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
 if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.statusCode=404;return r.end();}
 r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html; charset=utf-8','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f));});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const port=srv.address().port;
const b=await launch();
const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true});let errs=[],cur='';
pg.on('pageerror',e=>errs.push(cur+': '+e.message));pg.on('console',m=>{if((m.type()==='error'&&!/Failed to load resource/.test(m.text()))||(m.type()==='warning'&&/THREE/.test(m.text())&&!/GPU stall|WebGL-/.test(m.text())))errs.push(cur+': '+m.text())});
const url='http://127.0.0.1:'+port+'/index.html';await pg.goto(url);
let ids;
if(fi>=0){const src=fs.readFileSync(ROOT+'/js/'+args[fi+1],'utf8');ids=[...src.matchAll(/\bid:\s*'([a-z0-9-]+)'/g)].map(m=>m[1]);
 ids=await pg.evaluate(l=>l.filter(i=>window.H360.byId[i]),ids);
 if(!ids.length)errs.push('no items registered from '+args[fi+1]);}
else ids=(args[0]&&!args[0].startsWith('--'))?args[0].split(','):await pg.evaluate(()=>window.H360.items.map(i=>i.id));
for(const id of ids){cur=id;
 await pg.evaluate(id=>{location.hash='#i-'+id},id);await pg.waitForTimeout(150);
 const info=await pg.evaluate(id=>{const it=window.H360.byId[id];if(!it)return null;
  const bad=[];['id','room','e','n','what','how','nums','year','hist','place','facts','safety','quiz','wiki','media','ctrl','chain','steps','build'].forEach(k=>{if(it[k]==null)bad.push('missing '+k)});
  if(it.quiz&&it.quiz.length!==3)bad.push('quiz must have 3 questions');
  const bi=(s,w)=>{if(typeof s!=='string'||s.indexOf('|')<0)bad.push(w+' not bilingual')};
  ['n','what','how','hist','safety'].forEach(k=>it[k]&&bi(it[k],k));(it.steps||[]).forEach((s,i)=>bi(s.c,'step '+i));(it.facts||[]).forEach((s,i)=>bi(s,'fact '+i));
  (it.quiz||[]).forEach((q,i)=>{bi(q[0],'quiz '+i);bi(q[3],'quiz why '+i)});
  return {n:it.steps.length,bad,has:!!window.H360.current}},id);
 if(!info){errs.push(id+': not registered');continue;}
 if(info.bad.length)errs.push(id+': '+info.bad.join(', '));
 if(!info.has){errs.push(id+': 3D failed to start');continue;}
 const shot=async(name,i,view)=>{await pg.evaluate(([i,view])=>window.H360.current.seek(i,2.3,view),[i,view]);await pg.locator('#stage').screenshot({path:OUT+name+'.png'});};
 await shot(id+'-real',info.n-1,'real');await shot(id+'-xray',Math.min(2,info.n-1),'xray');
 if(steps)for(let s=0;s<info.n;s++)await shot(id+'-s'+s,s,'auto');
 /* exercise the slider ends */
 await pg.evaluate(()=>{const c=window.H360.current.ctrl;window.H360.current.value(c.min);window.H360.current.seek(3,0.5);window.H360.current.value(c.max);window.H360.current.seek(3,0.5)});
 const over=await pg.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(over>1)errs.push(id+' page overflows sideways by '+over);
 process.stdout.write(id+' ');
}
console.log('\n'+(errs.length?[...new Set(errs)].slice(0,40).join('\n'):'no errors'),'|',ids.length,'items');await b.close();srv.close();})();
