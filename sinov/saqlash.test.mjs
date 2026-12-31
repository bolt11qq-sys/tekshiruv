import { sl, c, ev, load, reset, P, T, ok, end } from './lib.mjs';
const fake=(remote,extra='')=>T+`;window.__db=JSON.parse(sessionStorage.db||${JSON.stringify(JSON.stringify(remote))});const sv=()=>sessionStorage.db=JSON.stringify(__db);${extra};window.claude={use:async n=>n=='user'?{id:async()=>'u'}:{doc:p=>({set:async v=>{__db[p.split('/').pop()]=v;sv()},delete:async()=>{delete __db[p.split('/').pop()];sv()}}),collection:()=>({get:async()=>{const c=JSON.parse(JSON.stringify(__db));await new Promise(r=>setTimeout(r,500));return {metadata:{},docs:Object.entries(c).map(([k,v])=>({id:k,data:()=>v}))}}})}}`;
const day='d-2027-01-04',rem={profile:{...P,xSeen:['no'],lv:{look:{i:3,up:0,hist:[{d:'2027-01-04',p:1,i:2}]}}},pend:{list:[{id:'r1',kind:'words',items:['b'],label:'r',st:0,stages:[24],due:9e15,made:2}]},[day]:{c:{m:true},res:[],ts:5}};
const loc={profile:{...P,xSeen:['pause'],lv:{deep:{i:5,up:0,hist:[]},look:{i:1,up:0,hist:[{d:'2027-01-02',p:1,i:1}]}}},days:{},tests:{},srs:{cards:[{id:'k',f:'x',box:1,due:'2027-02-01',n:1}]},pend:[{id:'p1',kind:'words',items:['a'],label:'x',st:0,stages:[24],due:9e15,made:1}]};
await load(T);await reset();await load(fake(rem),loc);await sl(1000);
ok('4 merge',await ev(`const s=Z.S(),p=s.profile;return Z.mode=='account'&&s.pend.length==2&&p.lv.deep.i==5&&p.lv.look.i==3&&p.xSeen.length==2&&s.srs.cards.length==1&&!!s.days['2027-01-04'].c.m&&__db.pend.list.length==2&&__db.profile.lv.deep.i==5&&__db.srs.cards.length==1||[s,__db]`));
ok('4b finished recall stays finished',await ev(`Z.dropPend(['r1']);await new Promise(r=>setTimeout(r,500));return __db.pend.done.includes('r1')&&__db.pend.list.length==1`));
ok('5 restore removes remote days',await ev(`Z.replaceAll({profile:JSON.parse(JSON.stringify(Z.S().profile)),days:{'2027-01-01':{c:{},res:[],ts:1}},tests:{},pend:[]});await new Promise(r=>setTimeout(r,700));return Object.keys(__db).filter(k=>k.startsWith('d-')).join()=='d-2027-01-01'||Object.keys(__db)`));
await c('Page.reload');await sl(2300);
ok('5b after reload',await ev(`return Object.keys(Z.S().days).join()=='2027-01-01'||Object.keys(Z.S().days)`));
// restore made while offline: account still old
await reset();await load(fake(rem),{...loc,profile:{...P,resetAt:100},days:{'2027-01-02':{c:{m:true},res:[],ts:3}}});await sl(1000);
ok('5c offline restore wins',await ev(`return Object.keys(Z.S().days).join()=='2027-01-02'&&!__db['${day}']&&!!__db['d-2027-01-02']&&Z.S().pend.length==1||[Z.S().days,Object.keys(__db)]`));
// other device was restored: this one drops older days
await reset();await load(fake({...rem,profile:{...P,resetAt:100}}),{...loc,days:{'2027-01-02':{c:{m:true},res:[],ts:3},'2027-01-03':{c:{m:true},res:[],ts:Date.now()}}});await sl(1000);
ok('5d remote restore wins',await ev(`return Object.keys(Z.S().days).sort().join()=='2027-01-03,2027-01-04'||Object.keys(Z.S().days)`));
// fresh device must not overwrite account
await reset();await load(fake({...rem,profile:{...rem.profile,start:'2027-01-11',name:'A',palaces:[{id:'p1',name:'U',loci:['x']}]}}));await sl(1000);
ok('4c fresh device',await ev(`const p=__db.profile;return p.start=='2027-01-11'&&p.name=='A'&&p.palaces[0].loci.length==1&&p.lv.look.i==3||p`));
ok('wipe',await ev(`await Z.wipe();await new Promise(r=>setTimeout(r,500));return Object.keys(__db).join()=='profile'&&!Z.S().profile.name||Object.keys(__db)`));
// sheet typed in before connect
await reset();await load(fake({...rem,'d-2027-01-05':{c:{b:true},res:[],ts:5,note:'uzoqdagi'}},`addEventListener('load',()=>setTimeout(()=>{document.querySelector('[data-act=yozuv]').click();const t=document.querySelector('[data-j=a]');t.value='yangi';t.dispatchEvent(new Event('input',{bubbles:true}))},150))`));await sl(900);
ok('1b typed text survives connect',await ev(`const o=!!document.querySelector('#sv');document.querySelector('#sv')?.click();const d=Z.S().days['2027-01-05'];return o&&d.jr.a=='yangi'&&d.note=='uzoqdagi'&&d.c.b===true||[o,d]`));
// mic
await reset();await load(T+`;window.__NOMIC=0;window.__rec=0;window.__stop=0;const MR=window.MediaRecorder;window.MediaRecorder=class extends MR{constructor(s){super(s);__rec++}};navigator.mediaDevices||0`);
const mic=`navigator.mediaDevices.getUserMedia=async()=>{await new Promise(r=>setTimeout(r,400));const a=new AudioContext(),d=a.createMediaStreamDestination();const t=d.stream.getTracks()[0],st=t.stop.bind(t);t.stop=()=>{__stop++;st()};return d.stream};const w=ms=>new Promise(r=>setTimeout(r,ms));`;
ok('6 pause does not record',await ev(mic+`Z.start('xPause',{mode:'free'});await w(200);document.querySelector('#go').click();await w(900);const r=__rec,q=!!document.querySelector('#sp');Z.home();await w(200);return q&&r==0&&__stop==1||[q,r,__stop]`));
ok('7 leaving while mic opens',await ev(`const w=ms=>new Promise(r=>setTimeout(r,ms));__stop=0;__rec=0;for(const id of ['xPause','xVoice']){Z.start(id,{mode:'free'});await w(200);document.querySelector('#view .scr:last-child #go').click();await w(100);Z.home();await w(900)}return __stop==2||[__stop,__rec]`));
ok('6b voice still records',await ev(`const w=ms=>new Promise(r=>setTimeout(r,ms));__rec=0;Z.start('xVoice',{mode:'free'});await w(200);document.querySelector('#view .scr:last-child #go').click();await w(1200);document.querySelector('#dn').click();await w(600);return __rec==1&&!!document.querySelector('audio')||[__rec]`));
await end();
