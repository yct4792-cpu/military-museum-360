/* Render a square picture of every item into src/img/<id>.jpg */
const launch=require('./browser');
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../src'),OUT=ROOT+'/img/';fs.mkdirSync(OUT,{recursive:true});
const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
 if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.statusCode=404;return r.end();}
 r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html; charset=utf-8','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f));});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const b=await launch();
const pg=await b.newPage({viewport:{width:344,height:900},deviceScaleFactor:1});
await pg.goto('http://127.0.0.1:'+srv.address().port+'/index.html');
const only=process.argv[2]?process.argv[2].split(','):null;
const ids=only||await pg.evaluate(()=>window.H360.items.filter(i=>!i.special).map(i=>i.id));
await pg.addStyleTag({content:'#stage{height:auto!important;aspect-ratio:1/1} .ov,.tags{display:none!important} #top,#nav{display:none!important}'});
for(const id of ids){await pg.evaluate(id=>{location.hash='#i-'+id},id);await pg.waitForTimeout(150);
 await pg.evaluate(()=>{const h=window.H360.current,n=h.S.n;h.seek(n-1,2.3,'real')});
 await pg.locator('#stage').screenshot({path:OUT+id+'.jpg',type:'jpeg',quality:78});}
console.log(ids.length,'thumbnails');await b.close();srv.close();})();
