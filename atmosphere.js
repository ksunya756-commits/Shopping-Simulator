/* Local supermarket scenery and short, procedural sound effects. */
const storeDepartments={
 produce:{name:'Fresh produce',file:'assets/department-produce.png'},
 bakery:{name:'Bakery',file:'assets/department-bakery.png'},
 dairy:{name:'Dairy & chilled food',file:'assets/department-dairy.png'},
 checkout:{name:'Checkout',file:'assets/department-checkout.png'}
};
const storeRoute=['produce','bakery','dairy','checkout'];
const storeAtmosphere={scene:'',layer:0,request:0,audio:null,master:null,lastSound:0,ready:false};
function setStoreScene(key){
 const department=storeDepartments[key]||storeDepartments.produce;
 const layers=[document.getElementById('store-scene-a'),document.getElementById('store-scene-b')];
 if(!layers[0]||!layers[1])return;
 const label=document.getElementById('store-department');
 if(key===storeAtmosphere.scene){++storeAtmosphere.request;if(label)label.textContent=department.name;return}
 const request=++storeAtmosphere.request;
 function reveal(){
  if(request!==storeAtmosphere.request)return;
  const next=storeAtmosphere.ready?1-storeAtmosphere.layer:0;
  layers[next].style.backgroundImage='url("'+department.file+'")';
  layers.forEach((layer,i)=>layer.classList.toggle('is-visible',i===next));
  storeAtmosphere.scene=key;storeAtmosphere.layer=next;storeAtmosphere.ready=true;
  if(label)label.textContent=department.name;
 }
 if(typeof Image==='function'){const preload=new Image();preload.onload=reveal;preload.onerror=()=>{if(!storeAtmosphere.ready)reveal()};preload.src=department.file}else reveal();
}
function initStoreAudio(){
 if(typeof muted!=='undefined'&&muted)return null;
 try{
  if(!storeAtmosphere.audio){
   const AudioClass=window.AudioContext||window.webkitAudioContext;
   if(!AudioClass)return null;
   storeAtmosphere.audio=new AudioClass();
   storeAtmosphere.master=storeAtmosphere.audio.createGain();
   storeAtmosphere.master.gain.value=.28;
   storeAtmosphere.master.connect(storeAtmosphere.audio.destination);
  }
  if(storeAtmosphere.audio.state==='suspended')storeAtmosphere.audio.resume().catch(()=>{});
  return storeAtmosphere.audio;
 }catch{return null}
}
function syncStoreAudio(){
 if(storeAtmosphere.master&&storeAtmosphere.audio){
  storeAtmosphere.master.gain.setTargetAtTime(muted?0:.28,storeAtmosphere.audio.currentTime,.015);
 }
}
function playStoreSound(kind='button'){
 if(typeof muted!=='undefined'&&muted)return;
 if('speechSynthesis' in window&&(speechSynthesis.speaking||speechSynthesis.pending))return;
 const context=initStoreAudio();if(!context)return;
 storeAtmosphere.lastSound=Date.now();
 const now=context.currentTime;
 function tone(frequency,offset,duration,volume=.13,type='sine',endFrequency=null){
  const oscillator=context.createOscillator(),gain=context.createGain();
  oscillator.type=type;oscillator.frequency.setValueAtTime(frequency,now+offset);
  if(endFrequency)oscillator.frequency.exponentialRampToValueAtTime(endFrequency,now+offset+duration);
  gain.gain.setValueAtTime(.0001,now+offset);gain.gain.exponentialRampToValueAtTime(volume,now+offset+.006);gain.gain.exponentialRampToValueAtTime(.0001,now+offset+duration);
  oscillator.connect(gain);gain.connect(storeAtmosphere.master);oscillator.start(now+offset);oscillator.stop(now+offset+duration+.01);
 }
 function noise(offset,duration,volume,frequency=1000){
  const buffer=context.createBuffer(1,Math.ceil(context.sampleRate*duration),context.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);
  const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
  source.buffer=buffer;filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=.7;
  gain.gain.setValueAtTime(volume,now+offset);gain.gain.exponentialRampToValueAtTime(.0001,now+offset+duration);
  source.connect(filter);filter.connect(gain);gain.connect(storeAtmosphere.master);source.start(now+offset);source.stop(now+offset+duration);
 }
 switch(kind){
  case 'scan':tone(1850,0,.065,.13);tone(2150,.075,.045,.08);noise(.1,.05,.06,1100);break;
  case 'basket':noise(0,.1,.16,700);tone(300,.01,.04,.05,'triangle',160);break;
  case 'success':tone(740,0,.1,.12);tone(988,.11,.14,.12);break;
  case 'retry':tone(230,0,.09,.1,'triangle');tone(190,.11,.1,.08,'triangle');break;
  case 'payment':tone(1046,0,.065,.12);tone(1318,.09,.065,.12);tone(1568,.18,.13,.1);break;
  case 'receipt':for(let i=0;i<5;i++)noise(i*.055,.045,.12,1800+i*160);tone(360,.3,.04,.04,'triangle');break;
  case 'coins':tone(2450,0,.08,.08,'triangle');tone(3200,.06,.09,.065);tone(2750,.12,.1,.06);break;
  case 'steps':noise(0,.13,.12,260);noise(.19,.12,.1,330);break;
  default:tone(520,0,.035,.065,'triangle',380);
 }
}
document.addEventListener('pointerdown',()=>initStoreAudio(),{passive:true});
document.addEventListener('click',event=>{
 const button=event.target?.closest?.('button,a.brand');
 if(!button||button.disabled||button.id==='sound')return;
 if((button.getAttribute('onclick')||'').includes('listenCurrent'))return;
 if(Date.now()-storeAtmosphere.lastSound>160)playStoreSound('button');
});
if(typeof Image==='function')Object.values(storeDepartments).forEach(department=>{const preload=new Image();preload.src=department.file});
