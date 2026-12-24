// Links the phone and the computer. The computer makes up a random name and shows it as a QR code; the phone that opens
// that code connects to it directly (WebRTC). The free PeerJS service only introduces the two devices to each other.
// Messages carry whole current state, never history, so a lost one does no harm.
{const hash=location.hash.slice(1),phone=/^[a-z0-9]{16}$/.test(hash);
window.__role=phone||matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<900?'phone':'scr';
let code=hash;
if(!phone){try{code=sessionStorage.getItem('drone.room')}catch{}if(!code)fresh()}
function fresh(){code=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>(b%36).toString(36)).join('');try{sessionStorage.setItem('drone.room',code)}catch{}}
const PRE='mini-drone-field-',opts=window.__peerOptions||{};
let me=null,mine={},fns=[],others=new Map(),conns=new Set(),timer=0,lastSent=0,heard=0,tries=0;
const tell=()=>fns.forEach(f=>f()),peer=(p,d,s)=>({peer:p,isMe:true,sameTab:s,kind:'viewer',presence:d,updatedAt:Date.now()});
function wire(c){
 c.on('open',()=>{conns.add(c);heard=Date.now();flush()});
 c.on('data',d=>{if(d&&typeof d==='object'){heard=Date.now();others.set(c.peer,peer(c.peer,d,false));tell()}});
 const end=()=>{if(conns.delete(c)|others.delete(c.peer))tell()};c.on('close',end);c.on('error',end)}
function start(){
 me=phone?new Peer(opts):new Peer(PRE+code,opts);const self=me;
 me.on('open',()=>{tries=0;if(phone)dial()});
 me.on('connection',c=>{if(!phone)wire(c)});
 me.on('disconnected',()=>setTimeout(()=>{if(self===me&&!self.destroyed&&self.disconnected)self.reconnect()},1000));
 me.on('error',e=>{if(e.type==='peer-unavailable')return;                       // the phone's watch below dials again
  if(e.type==='unavailable-id'&&++tries>2){fresh();showCode()}                    // an old copy still holds the name
  if(self===me&&(self.destroyed||!self.open))setTimeout(()=>{if(self===me){self.destroy();start()}},2000)})}
let dialled=0;
function dial(){dialled=Date.now();for(const c of conns)c.close();wire(me.connect(PRE+code,{serialization:'json',reliable:false}))}
if(phone)setInterval(()=>{const now=Date.now();if(me?.open&&now-dialled>6000&&now-heard>6000)dial()},1000);
function flush(){timer=0;if(!mine.role)return;lastSent=Date.now();for(const c of conns)if(c.open&&(c.dataChannel?.bufferedAmount||0)<4000)c.send(mine)}
const room={peers(){const now=Date.now();for(const[p,o]of others)if(now-o.updatedAt>6000)others.delete(p);return[peer('me',mine,true),...others.values()]},
 onPeers(f){fns.push(f);if(!me)start()},async presence(d){Object.assign(mine,d);if(!timer)timer=setTimeout(flush,Math.max(0,30-(Date.now()-lastSent)))}};
window.claude={use:async x=>x==='room'&&(phone||window.__role==='scr')?room:null};
function showCode(){const c=qrcode(0,'M');c.addData(location.href.split('#')[0]+'#'+code);c.make();document.getElementById('qr').innerHTML=c.createSvgTag({scalable:true,margin:2})}
if(!phone)addEventListener('DOMContentLoaded',showCode);
}
