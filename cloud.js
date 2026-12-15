import {initializeApp} from 'firebase/app'
import {getAuth,GoogleAuthProvider,onAuthStateChanged,signInWithPopup,signOut} from 'firebase/auth'
import {getFirestore,doc,collection,getDocFromServer,onSnapshot,runTransaction} from 'firebase/firestore'
const colors={silver:'#C4CBD4',pink:'#E8A1BC'}
let owners=new Map(),busy=false,role,stop,epoch=0
const statusMsg=s=>$('status').textContent=s
const sum=a=>a.reduce((x,y)=>x+y,0)
const mine=r=>values.filter(v=>owners.get(v)===r)
const range=(i,r)=>mine(r).filter(v=>Math.ceil(v/100)===i+1).length
const gradient=(f,d)=>'linear-gradient('+d+',#C4CBD4 '+100*f+'%,#E8A1BC 0)'
function tint(t,p){
 const a=sum(mine('silver'))
 $('silver').textContent=money(a)
 $('pink').textContent=money(t-a)
 $('progress').style.background=gradient(t?a/t:0,'to right')
 $('ring').style.background='conic-gradient(#C4CBD4 '+a/183+'%,#E8A1BC 0 '+p+'%,transparent 0)'
}
$('login').disabled=true
statusMsg('Conectando…')
async function start(){
 const config=await fetch('/__/firebase/init.json').then(r=>r.json())
 const app=initializeApp(config)
 auth=getAuth(app); db=getFirestore(app)
 $('login').disabled=false
 $('login').onclick=async()=>{
 try{if(auth.currentUser)await signOut(auth)
 else await signInWithPopup(auth,new GoogleAuthProvider())}
 catch{statusMsg('Não foi possível concluir o login. Verifique os pop-ups.')}
 }
 onAuthStateChanged(auth,async user=>{
 const n=++epoch
 stop?.(); role=null; owners.clear();render();tab(1)
 $('secure').hidden=document.querySelector('nav').hidden=true
 showProfile(false)
 $('profile').hidden=!user
 $('profile').classList.remove('pink')
 const name=user?.displayName?.trim()||user?.email?.split('@')[0]||''
 $('avatar').textContent=Array.from(name)[0]?.toUpperCase()||''
 $('profileName').textContent=name
 $('account').textContent=''
 document.body.classList.toggle('guest',!user)
 document.querySelector('header small').textContent=user?'TITANIUM EDITION':'TITANIUM'
 $('loginLabel').textContent=user?'Sair':'Entrar com Google'
 statusMsg(user?'Verificando acesso…':'Acesso exclusivo do casal')
 if(!user)return
 try{
 let r='silver'
 try{await getDocFromServer(doc(db,'access',r))}
 catch(e){if(e.code!=='permission-denied')throw e
 r='pink';await getDocFromServer(doc(db,'access',r))}
 if(n!==epoch)return
 role=r
 $('profile').classList.toggle('pink',r==='pink')
 $('account').textContent=r==='silver'?'Prata Titanium':'Rosa Titanium'
 stop=onSnapshot(collection(db,'deposits'),{includeMetadataChanges:true},snap=>{
 if(n!==epoch||snap.metadata.hasPendingWrites)return
 if(snap.metadata.fromCache){statusMsg('Sem confirmação do servidor.');return}
 owners=new Map(snap.docs.map(d=>[Number(d.id),d.data().owner]))
 render();$('secure').hidden=document.querySelector('nav').hidden=false
 statusMsg('Sincronizado')
 },()=>{if(n===epoch){$('secure').hidden=document.querySelector('nav').hidden=true;statusMsg('Acesso interrompido. Entre novamente.')}})
 }catch(e){if(n===epoch)statusMsg(e.code==='permission-denied'?'Conta não autorizada. Saia e escolha outra.':'Verifique sua conexão e entre novamente.')}
 })
}
function showProfile(open){
 $('profilePanel').hidden=!open
 $('avatar').setAttribute('aria-expanded',String(open))
}
$('avatar').onclick=()=>showProfile($('profilePanel').hidden)
$('logout').onclick=()=>{showProfile(false);$('login').click()}
document.addEventListener('click',e=>{if(!$('profile').contains(e.target))showProfile(false)})
document.addEventListener('focusin',e=>{if(!$('profile').contains(e.target))showProfile(false)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('profilePanel').hidden){showProfile(false);$('avatar').focus()}
})
let auth,db
start().catch(()=>statusMsg('Configuração indisponível. Reconecte e recarregue.'))
async function change(list,remove=false){
 if(busy||!role||!list.length)return
 const r=role,n=epoch
 busy=true;render()
 try{
 await runTransaction(db,async tx=>{
 const refs=list.map(v=>doc(db,'deposits',String(v)))
 const docs=await Promise.all(refs.map(ref=>tx.get(ref)))
 if(n!==epoch||docs.some(d=>remove?d.data()?.owner!==r:d.exists()))throw Error('conflict')
 for(const ref of refs)if(remove)tx.delete(ref);else tx.set(ref,{owner:r})
 })
 if(n===epoch)statusMsg('Gravação confirmada.')
 }catch{if(n===epoch)alert('Operação não confirmada. Confira os valores sincronizados e a conexão antes de tentar novamente.')}
 finally{busy=false;render()}
}
function backup(){
 const data={version:2,depositos:[...owners.keys()],silver:mine('silver'),pink:mine('pink')}
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
 a.download='on-track-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('export').onclick=backup
$('reset').onclick=()=>{
 const list=mine(role)
 if(list.length&&confirm('Baixar backup e excluir seus '+list.length+' depósitos de '+money(sum(list))+'?')){backup();change(list,true)}
}
$('import').onclick=()=>$('file').click()
$('file').onchange=async()=>{
 const n=epoch
 try{
 const f=$('file').files[0];if(!f)return
 if(f.size>100000)throw Error()
 const data=JSON.parse(await f.text())
 if(n!==epoch)return
 const valid=a=>Array.isArray(a)&&a.every(v=>values.includes(v))&&new Set(a).size===a.length
 if(!valid(data.depositos))throw Error()
 let list=data.depositos
 if('version'in data){
 if(data.version!==2||!valid(data.silver)||!valid(data.pink))throw Error()
 const both=[...data.silver,...data.pink]
 if(!valid(both)||both.length!==list.length||both.some(v=>!list.includes(v)))throw Error()
 list=data[role]
 }
 const conflicts=list.filter(v=>owners.has(v)&&owners.get(v)!==role)
 const fresh=list.filter(v=>!owners.has(v))
 const message=['Conta '+$('account').textContent,'Novos valores em reais — '+(fresh.join(', ')||'nenhum'),'Total novo — '+money(sum(fresh)),'Já seus — '+(list.length-fresh.length-conflicts.length),'Em outra conta, ignorados — '+(conflicts.join(', ')||'nenhum')].join('\n')
 if(!fresh.length)return alert(message)
 if(confirm(message+'\nConfirma que todos os novos valores são seus?'))await change(fresh)
 }catch{alert('Backup inválido ou com valores duplicados. Nenhuma importação realizada.')}
 finally{$('file').value=''}
}
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
