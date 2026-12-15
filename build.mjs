import {makeIcons} from './icons.mjs'
import fs from 'node:fs'

fs.mkdirSync('public',{recursive:true})
for(const file of ['icon.svg','apple-touch-icon.png','manifest.webmanifest'])
 fs.copyFileSync(file,'public/'+file)
const icons=makeIcons()
const original=fs.readFileSync('index.html','utf8')
const split=original.lastIndexOf('<script>')
const js=original.slice(split+8)
const html=original.slice(0,split)
 .replace('href="apple-touch-icon.png">','href="ascend-ios.png"><link rel="icon" type="image/png" sizes="48x48" href="ascend-tab.png">')
 .replace('</style>',fs.readFileSync('login.css','utf8')+'</style>')
 .replace('<body>','<body class="guest">')
 .replace('<img src="icon.svg" alt="">','<span class="mark"><img src="icon.svg" alt=""></span>')
 .replace('</header>',`<aside id="profile" hidden>
   <button id="avatar" aria-label="Minha conta" aria-expanded="false" aria-controls="profilePanel"></button>
   <div id="profilePanel" hidden>
    <strong id="profileName"></strong>
    <span id="account"></span>
    <button id="logout"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5"/></svg>Sair da conta</button>
   </div>
  </aside></header>`)
 .replace('<section id="overview">','<div class="card welcome"><p class="intro">Acompanhem a meta de vocês.</p><button id="login" disabled><svg class="google" aria-hidden="true" viewBox="0 0 48 48"><path fill="#4285F4" d="M46 24.5c0-1.6-.15-3.1-.43-4.5H24v8.51h12.33a10.54 10.54 0 0 1-4.57 6.91v5.52h7.4C43.49 36.95 46 31.27 46 24.5Z"/><path fill="#34A853" d="M24 47c6.21 0 11.42-2.06 15.16-6.06l-7.4-5.52C29.71 36.8 27.1 37.6 24 37.6c-5.99 0-11.07-4.04-12.88-9.48H3.47v5.73A23 23 0 0 0 24 47Z"/><path fill="#FBBC05" d="M11.12 28.12a13.8 13.8 0 0 1 0-8.24v-5.73H3.47a23 23 0 0 0 0 19.7Z"/><path fill="#EA4335" d="M24 10.4c3.37 0 6.4 1.16 8.78 3.44l6.55-6.55C35.36 3.43 30.21 1 24 1A23 23 0 0 0 3.47 14.15l7.65 5.73C12.93 14.44 18.01 10.4 24 10.4Z"/></svg><span id="loginLabel">Entrar com Google</span></button></div><div id="secure" hidden><section id="overview">')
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
 .replace('on-track-v3','titanium-v4').replace("['./',","['./firebase-app.js','./firebase-auth.js','./firebase-firestore.js','./app.js','./',")
 .replace("'./apple-touch-icon.png'",JSON.stringify(icons).slice(1,-1))
 .replace("if(e.request.method", "if(!ASSETS.some(a=>new URL(a,self.location.href).href===e.request.url)||e.request.method"))
