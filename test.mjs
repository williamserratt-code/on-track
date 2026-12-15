import {initializeTestEnvironment,assertFails,assertSucceeds} from '@firebase/rules-unit-testing'
import {getDoc,doc,setDoc,deleteDoc,onSnapshot,collection,runTransaction} from 'firebase/firestore'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const env=await initializeTestEnvironment({projectId:'demo-on-track',firestore:{rules:fs.readFileSync('firestore.rules','utf8').replace('__SILVER__','a@example.com').replace('__PINK__','b@example.com')}})
const user=(id,verified=true,provider='google.com')=>env.authenticatedContext(id,{email:id+'@example.com',email_verified:verified,firebase:{sign_in_provider:provider,identities:{}}}).firestore()
const a=user('a'),b=user('b')
const ref=(db,v=10)=>doc(db,'deposits',String(v))
const silver={owner:'silver'},pink={owner:'pink'}
try{
 await env.clearFirestore()
 for(const db of [env.unauthenticatedContext().firestore(),user('c'),user('a',false),user('a',true,'password')]){
 await assertFails(getDoc(ref(db)))
 await assertFails(setDoc(ref(db),silver))
 }
 await assertSucceeds(getDoc(doc(a,'access','silver')))
 await assertFails(getDoc(doc(a,'access','pink')))
 for(const v of [0,11,610,'010'])await assertFails(setDoc(ref(a,v),silver))
 await assertFails(setDoc(ref(a),pink))
 await assertFails(setDoc(ref(a),{...silver,extra:true}))
 const seen=new Promise((resolve,reject)=>{
 const timer=setTimeout(()=>reject(Error('sync timeout')),15000)
 const stop=onSnapshot(collection(b,'deposits'),s=>{
 if(s.docs.some(d=>d.id==='600'&&d.data().owner==='silver')){clearTimeout(timer);stop();resolve()}
 },reject)
 })
 await assertSucceeds(setDoc(ref(a,600),silver));await seen
 await assertFails(deleteDoc(ref(b,600)))
 await assertFails(setDoc(ref(b,600),pink))
 await assertSucceeds(deleteDoc(ref(a,600)))
 const claim=(db,data)=>runTransaction(db,async tx=>{
 const d=ref(db)
 if((await tx.get(d)).exists())throw Error('taken')
 tx.set(d,data)
 })
 const results=await Promise.allSettled([claim(a,silver),claim(b,pink)])
 assert.equal(results.filter(r=>r.status==='fulfilled').length,1)
 assert.equal((await getDoc(ref(a))).data().owner,(await getDoc(ref(b))).data().owner)
 console.log('PASS access, ownership, valid slots, real-time sync and concurrent claims')
}finally{await env.cleanup()}