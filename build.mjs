import fs from 'node:fs'

fs.mkdirSync('public',{recursive:true})
for(const file of ['icon.svg','apple-touch-icon.png','manifest.webmanifest'])
 fs.copyFileSync(file,'public/'+file)
const original=fs.readFileSync('index.html','utf8')
const split=original.lastIndexOf('<script>')
const js=original.slice(split+8)
const html=original.slice(0,split)
 .replace('<section id="overview">','<div class="card"><button id="login">Entrar com Google</button> <span id="account"></span></div><div id="secure" hidden><section id="overview">')
 .replace('TOTAL ACUMULADO','SALDO CONJUNTO')
 .replace('<div class="pair">','<div class="pair"><div class="card" style="border-top:4px solid #C4CBD4">Prata<strong id="silver"></strong></div><div class="card" style="border-top:4px solid #E8A1BC">Rosa<strong id="pink"></strong></div></div><div class="pair">')
 .replace('Toque para marcar ou desmarcar.', 'Toque para marcar ou desmarcar seus depósitos. P = prata · R = rosa.')
 .replace('Exporte uma cópia ou importe depositos.txt.', 'Exporte os dois saldos. A importação e a opção de zerar afetam apenas os seus depósitos.')
 .replace('>Zerar<','>Zerar meus<')
 .replace('<p id="status"', '</div><p id="status"')
 .replace('<nav>', '<nav hidden>')
fs.writeFileSync('public/index.html',html+'<script type="module" src="./app.js"></script></body></html>')
let ui=js.slice(0,js.indexOf('let paid='))+js.slice(js.indexOf('function render'),js.indexOf("$('reset').onclick"))
ui=ui.replace("b.onclick=()=>{paid.has(v)?paid.delete(v):paid.add(v);save()}",`
 const who=owners.get(v)
 if(who){
 b.style.background=colors[who]; b.style.color='#111316'
 b.textContent=(who==='silver'?'P ':'R ')+money(v).split(',')[0]
 }
 b.disabled=busy || Boolean(who && who!==role)
 b.onclick=()=>change([v],!!who)`)
 .replace("return d",`const a=range(i,'silver')
 d.querySelector('i').style.background=gradient(n?a/n:0,'to top')
 return d`)
 .replace("const t=[...paid]", "const paid=new Set(owners.keys());const t=[...paid]")
 .replace("$('grid').replaceChildren", "tint(t,p);$('grid').replaceChildren")
const version=JSON.parse(fs.readFileSync('node_modules/firebase/package.json')).version
const base='https://www.gstatic.com/firebasejs/'+version+'/'
let code=ui+'\n'+fs.readFileSync('cloud.js','utf8')
for(const name of ['app','auth','firestore']){
 const file='firebase-'+name+'.js'
 const response=await fetch(base+file)
 if(!response.ok)throw Error(file)
 fs.writeFileSync('public/'+file,(await response.text()).replaceAll(base,'./'))
 code=code.replace("'firebase/"+name+"'","'./"+file+"'")
}
fs.writeFileSync('public/app.js',code)
fs.writeFileSync('public/sw.js', fs.readFileSync('sw.js','utf8')
 .replace('on-track-v3','titanium-v1').replace("['./',","['./firebase-app.js','./firebase-auth.js','./firebase-firestore.js','./app.js','./',")
 .replace("if(e.request.method", "if(!ASSETS.some(a=>new URL(a,self.location.href).href===e.request.url)||e.request.method"))
