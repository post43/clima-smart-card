(() => {
function splitOptions(hass, cfg, name) {
  const add=(parent,tag,text)=>{
    const node=document.createElement(tag);
    if(text!=null)node.textContent=text;
    parent.append(node);
    return node;
  };
  const host=add(document.body,"div"), root=host.attachShadow({mode:"open"});
  add(root,"style",`
    dialog{width:min(440px,82vw);max-height:80dvh;overflow:auto;background:var(--card-background-color,#162634);color:var(--primary-text-color,#eff7ff);border:1px solid #879aad66;border-radius:20px;padding:20px;font:14px/1.45 system-ui}
    dialog::backdrop{background:#03132199}
    h2{margin:0 0 6px;font-size:19px}small{display:block;opacity:.82;margin:6px 0 12px}
    label{display:block;font-weight:550;margin-top:8px}select,button{box-sizing:border-box;font:inherit;color:inherit;background:#8395a51a;border:1px solid #8395a566;border-radius:10px;padding:9px;min-height:42px}
    select{width:100%;margin-top:4px}option{background:Canvas;color:CanvasText}
    footer,section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(158px,100%),1fr));gap:4px 10px}
    footer{margin-top:16px}button{cursor:pointer}button:last-child{background:#5de1c7;color:#07252d;font-weight:600}
    p{overflow-wrap:anywhere}button:disabled{opacity:.55}
  `);
  const dlg=add(root,"dialog"), vmc=cfg.domain==="vmc_smart";
  dlg.setAttribute("aria-label","Opzioni split");
  dlg.onclose=()=>host.remove();
  add(dlg,"h2","Opzioni split · "+name);
  add(dlg,"small","Solo in caldo o freddo, quando "+(vmc?"VMC Smart":"Clima Smart")+" controlla lo split. Il salvataggio non accende il dispositivo e non attiva il profilo.");
  const pick=add(add(dlg,"label","Profilo"),"select");
  for(const [key,label] of Object.entries(cfg.profiles)){
    const o=add(pick,"option",label+(key===cfg.active?" · attivo":""));o.value=key;o.selected=key===cfg.active;
  }
  const fields=add(dlg,"div"), note=add(dlg,"p",cfg.note);
  note.setAttribute("role","status");
  const actions=add(dlg,"footer"), close=add(actions,"button","Annulla"), save=add(actions,"button","Salva opzioni");
  close.onclick=()=>dlg.close();
  let inherit, inputs, dirty=false;
  function draw(){
    dirty=false;
    fields.replaceChildren();inputs=new Map();inherit=null;
    const profile=pick.value, saved=cfg.values[profile]||{};
    if(vmc && profile!=="*"){
      const line=add(fields,"label");
      inherit=add(line,"input");inherit.type="checkbox";inherit.checked=!(profile in cfg.values);
      line.append(" Usa il predefinito VMC");
    }
    const grid=add(fields,"section");
    const labels={on:"Attivo",off:"Disattivato",auto:"Automatico",low:"Bassa",medium:"Media",high:"Alta"};
    for(const [key,f] of Object.entries(cfg.fields)){
      const select=add(add(grid,"label",f.label),"select");
      select.title=key;
      add(select,"option","Non modificare").value="";
      for(const value of f.choices){
        const o=add(select,"option",Object.hasOwn(labels,value)?labels[value]:value);
        o.value=value;o.selected=value===saved[key];
      }
      inputs.set(key,select);
    }
    const sync=()=>{grid.hidden=!!inherit?.checked;grid.style.display=grid.hidden?"none":"grid"};
    if(inherit)inherit.onchange=sync;
    sync();
    const missing=Object.entries(saved).filter(([k,v])=>!cfg.fields[k]?.choices.includes(v));
    if(missing.length)add(fields,"small","Non disponibili, verranno rimossi al salvataggio · "+missing.map(([k])=>k).join(", "));
    if(!inputs.size)add(fields,"small","Nessuna opzione esposta. Controlla la disponibilità dello split e le entità abilitate.");
    save.disabled=!inputs.size;
    add(fields,"small","Health compare solo se esposto dal dispositivo. Le modifiche vengono inviate una alla volta nei cicli di regolazione.");
  }
  fields.onchange=()=>{dirty=true};
  let prev=pick.value;
  pick.onchange=()=>{
    if(dirty&&!window.confirm("Scartare le modifiche a questo profilo?")){pick.value=prev;return}
    prev=pick.value;draw();
  };
  save.onclick=async()=>{
    const options={};
    if(!inherit?.checked)for(const [k,s] of inputs)if(s.value)options[k]=s.value;
    save.disabled=pick.disabled=true;
    try{
      await hass.callService(cfg.domain,"split_options",{entry_id:cfg.entry_id,split:cfg.split,revision:cfg.revision,
        profile:pick.value,options,inherit:!!inherit?.checked});
      dlg.close();
    }catch(e){note.textContent=e.message||"Salvataggio non riuscito";save.disabled=pick.disabled=false}
  };
  draw();dlg.showModal();
}
const label={heat:'Caldo',cool:'Freddo',off:'Spento',dry:'Deumidifica',fan_only:'Ventola',auto:'Auto',heat_cool:'Auto',unavailable:'Non disponibile',unknown:'Dato assente'};
const valid=s=>s && !['unknown','unavailable'].includes(s.state);
const fmt=v=>v==null?'—':Number(v).toLocaleString('it-IT',{maximumFractionDigits:1});
const css=`
:host{display:block;container-type:inline-size;--ink:#f2f7ff;--dim:#a1b6ca;--mint:#4fe4cd;--sky:#74c6ff;--amber:#ffb77c;--line:#ffffff1a}
*{box-sizing:border-box}
ha-card{display:block;background:radial-gradient(ellipse at 12% 9%,#193345,transparent 58%),linear-gradient(145deg,#111e30,#0b1421);color:var(--ink);border:1px solid #33475b;border-radius:22px;overflow:hidden;font:14px/1.35 var(--primary-font-family,system-ui);font-variant-numeric:tabular-nums;box-shadow:0 12px 30px #04132721}
main,header{padding:clamp(12px,4cqw,25px)}
.trace{margin:10px 0;display:grid;gap:8px}.trace-log{max-height:300px;overflow:auto;overscroll-behavior:contain}
.trace-log div{padding:9px 3px;border-top:1px solid var(--line);font-size:13px;overflow-wrap:anywhere}
.trace-log strong{color:var(--mint)}.trace-log .alert strong{color:var(--amber)}
header{padding-bottom:0}header p{margin:8px 0 0;color:var(--dim)}header strong{color:var(--mint)}
h2,h3,p{margin:0}h2{font-size:clamp(18px,4cqw,24px);font-weight:600;letter-spacing:-.4px}h3{font-size:17px;font-weight:600;overflow-wrap:anywhere;max-width:100%}
.row,nav,.adjust{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.row{justify-content:space-between}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(274px,100%),1fr));gap:13px}
article{--tone:var(--mint);border:1px solid var(--line);border-radius:19px;padding:15px;min-width:0;background:linear-gradient(150deg,#ffffff06,#030d1a42);display:flex;flex-direction:column;gap:10px}
article.hot{--tone:var(--amber)}article.cold{--tone:var(--sky)}
button,select,a{font:inherit;min-width:0;cursor:pointer;border:1px solid var(--line);background:#ffffff06;color:var(--ink);border-radius:11px;padding:9px 11px;min-height:42px}
button:disabled,select:disabled{opacity:.42;cursor:default}button:enabled:hover,select:hover,a:hover{background:#ffffff14}button:focus-visible,select:focus-visible,a:focus-visible{outline:2px solid var(--sky)}select{max-width:100%;flex:1}option{background:#112335;color:white}
small,footer,summary{font-size:12px;color:var(--dim);overflow-wrap:anywhere}footer{margin-top:auto;line-height:1.55}
.tag{border-radius:20px;padding:5px 9px;font-size:12px;background:#ffffff0b}
.heat{background:#ffad6414;color:var(--amber)}.cool{background:#74c6ff14;color:var(--sky)}.vmc,.eco{background:#50e5cb10;color:var(--mint)}
.twin{border:1px solid var(--line);border-radius:16px;padding:12px;display:grid;gap:9px}
.twin-days{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center}
.twin-days div{display:grid;gap:4px;padding:9px 0;background:#74c6ff12;border-radius:10px}
.twin-days strong{font-size:clamp(13px,4cqw,17px)}
.twin-days div:last-child{color:var(--mint)}
.twin small{line-height:1.45;overflow-wrap:anywhere}
.energy-box{display:grid;gap:8px;margin:10px 0;padding:12px;border:1px solid var(--line);border-radius:16px}
.energy-box .row{font-size:13px}.energy-box small{line-height:1.45;overflow-wrap:anywhere}
.energy-bar{height:7px;border-radius:6px;overflow:hidden;background:#899bab30}
.energy-bar span{display:block;height:100%;background:var(--mint);transition:width .5s}
.comfort-panel{border:1px solid var(--line);border-radius:15px;padding:10px;display:grid;gap:8px;margin:9px 0}
.comfort-panel select,.comfort-open{width:100%;max-width:100%;white-space:normal}
.comfort-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.comfort-pair button{display:grid;gap:4px;padding:9px 3px;white-space:normal}
.comfort-pair strong{font-size:17px;font-weight:550}
.comfort-pair button:first-child strong{color:var(--amber)}
.comfort-pair button:last-child strong{color:var(--sky)}
.adjust button{font-size:21px;min-width:42px;padding:5px}.adjust strong{font-size:16px}
nav{margin:8px 0 17px}nav button{flex:1}nav button:nth-child(2){color:var(--mint)}nav button:last-child{color:#ffa69c}details{margin-top:16px}summary{cursor:pointer;font-size:14px}a{display:inline-block;text-decoration:none}
.msg{font-size:13px;overflow-wrap:anywhere;margin-bottom:8px;color:var(--mint)}.missing{margin:12px 0;overflow-wrap:anywhere}
.dial{width:192px;max-width:100%;aspect-ratio:1;margin:0 auto -2px;position:relative;display:grid;place-items:center;isolation:isolate;border-radius:50%;background:radial-gradient(circle,#172e42 0%,#0b1929 61%,transparent 62%)}
.dial:before,.dial:after{content:"";position:absolute;inset:0;border-radius:50%;z-index:-1;background:conic-gradient(from 220deg,var(--tone) var(--arc),#ffffff1c var(--arc) 280deg,transparent 280deg);mask:radial-gradient(transparent 65%,black 66% 70%,transparent 71%);-webkit-mask:radial-gradient(transparent 65%,black 66% 70%,transparent 71%)}
.dial:after{inset:10px;background:repeating-conic-gradient(from 220deg,#aacce067 0deg 1deg,transparent 1deg 5deg);clip-path:polygon(0 0,100% 0,100% 100%,92% 100%,50% 50%,8% 100%,0 100%)}
.needle{position:absolute;inset:0;transform:rotate(var(--target));pointer-events:none}
.needle:after{content:"";display:block;width:9px;height:9px;border-radius:50%;background:white;box-shadow:0 0 9px var(--tone);margin:auto}
.core{display:grid;justify-items:center;gap:3px}.core b{font-size:33px;font-weight:500;letter-spacing:-1.3px}.cap{letter-spacing:1.5px;text-transform:uppercase;font-size:10px;color:var(--dim)}
.breeze{display:flex;align-items:center;gap:7px;height:29px;color:var(--tone)}
.breeze .rotor{color:inherit;margin:0;width:25px;height:25px}
.trails{display:grid;gap:4px;width:34px;overflow:hidden}
.trails i{height:2px;border-radius:4px;background:currentColor;opacity:.24}
.live .trails i,.inferred .trails i,.powered .trails i{opacity:1;background:linear-gradient(90deg,transparent,currentColor 54%,transparent);animation:stream var(--flow,1.15s) linear infinite}
.trails i:nth-child(2){animation-delay:-.51s}.trails i:last-child{animation-delay:-.22s}
.live .dial:before{animation:pulse 3s ease-in-out infinite}
.live .dial{box-shadow:inset 0 0 20px -10px var(--tone)}
.inferred .breeze .rotor,.slow{animation-duration:var(--spin,6s)!important}
.inferred .trails i{animation-duration:var(--flow,2.5s);opacity:.64}
.powered .trails i{opacity:.42;animation-duration:2.8s}
.powered .breeze .rotor{animation-duration:5.5s}
@keyframes stream{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
 .rotor{width:26px;height:26px;display:inline-block;position:relative;vertical-align:middle;margin-right:9px;color:var(--mint);border-radius:50%;background:radial-gradient(circle,currentColor 0 11%,transparent 12%)}
.rotor i{position:absolute;background:currentColor;width:44%;height:34%;top:12%;left:49%;border-radius:80% 45% 88% 14%;transform-origin:2% 112%}
.rotor i:nth-child(2){transform:rotate(90deg)}.rotor i:nth-child(3){transform:rotate(180deg)}.rotor i:nth-child(4){transform:rotate(270deg)}
.spinning{animation:rotate var(--spin,3.2s) linear infinite}
@keyframes rotate{to{transform:rotate(360deg)}}
.insight{color:var(--tone);font-size:12px;text-align:center;min-height:17px}
@keyframes pulse{50%{opacity:.62}}@keyframes flow{0%,100%{transform:translateY(-3px) skewX(-19deg);opacity:.2}50%{transform:translateY(3px) skewX(-19deg);opacity:1}}
ha-card.light{--ink:#132e42;--dim:#456076;--mint:#006f61;--sky:#08639f;--amber:#9a4500;--line:#173d5429;background:radial-gradient(ellipse at 12% 9%,#dff4f4,transparent 58%),linear-gradient(145deg,#f5fafc,#e9f1f8);border-color:#c5d8e2;color-scheme:light}
ha-card.dark{color-scheme:dark}
.light article{background:#ffffffcc;box-shadow:0 3px 12px #1946630b}
.light .dial{background:radial-gradient(circle,#fff 0%,#edf6fa 61%,transparent 62%)}
.light .dial:before{background:conic-gradient(from 220deg,var(--tone) var(--arc),#d6e3ec var(--arc) 280deg,transparent 280deg)}
.light .dial:after{background:repeating-conic-gradient(from 220deg,#55728985 0deg 1deg,transparent 1deg 5deg)}
.light .needle:after{background:#16334b;outline:1px solid white}
.light button,.light select,.light a,.light option{background:#fff;color:var(--ink)}
.light button:enabled:hover,.light a:hover{background:#e2f1f7}
.light nav button:nth-child(2){color:var(--mint)}.light nav button:last-child{color:#ac322b}
.light .tag{background:#eaf1f6}.light .heat{background:#ffead6}.light .cool{background:#ddf0ff}.light .vmc{background:#d6f5ee}
.still *,.still *::before,.still *::after{animation:none!important}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important}}
@container(max-width:325px){article{padding:11px}.row{gap:5px}.adjust{gap:5px}.core b{font-size:28px}}
`;
class ClimaSmartEditor extends HTMLElement {
 constructor(){
  super();
  const root=this.attachShadow({mode:'open'});
  const el=(parent,tag,text)=>{const x=document.createElement(tag);if(text)x.textContent=text;parent.append(x);return x};
  el(root,'style',`:host{display:grid;gap:16px;padding:12px 0;color:var(--primary-text-color)}label{display:grid;gap:6px}input,select{font:inherit;color:inherit;background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:8px;padding:11px}label:has(input[type=checkbox]){display:flex;align-items:center}input[type=checkbox]{width:20px;height:20px;accent-color:var(--primary-color)}small{color:var(--secondary-text-color)}`);
  this.nameInput=el(el(root,'label','Titolo'),'input');
  this.nameInput.placeholder='Clima sede';
  this.themeInput=el(el(root,'label','Tema'),'select');
  for(const [key,name] of [['auto','Automatico'],['dark','Scuro'],['light','Chiaro']])el(this.themeInput,'option',name).value=key;
  const toggle=el(root,'label');
  this.motionInput=el(toggle,'input');this.motionInput.type='checkbox';
  el(toggle,'span','Anima ventole e flussi');
  const estimate=el(root,'label');
  this.estimateInput=el(estimate,'input');this.estimateInput.type='checkbox';
  el(estimate,'span','Mostra attività stimata quando manca il dato dello split');
  el(root,'small','Automatico segue il tema di Home Assistant. Le animazioni rispettano la preferenza di movimento ridotto del dispositivo.');
  this.nameInput.onchange=this.themeInput.onchange=this.motionInput.onchange=this.estimateInput.onchange=()=>{
   this.cfg={...this.cfg,theme:this.themeInput.value,animate:this.motionInput.checked,title:this.nameInput.value.trim()};
   if(!this.estimateInput.checked)this.cfg.show_estimate=false;else delete this.cfg.show_estimate;
   if(!this.cfg.title)delete this.cfg.title;
   this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:this.cfg},bubbles:true,composed:true}));
  };
 }
 setConfig(config){
  this.cfg={...config};
  this.nameInput.value=config.title||'';
  this.themeInput.value=['dark','light'].includes(config.theme)?config.theme:'auto';
  this.motionInput.checked=config.animate!==false;
  this.estimateInput.checked=config.show_estimate!==false;
 }
}
if(!customElements.get('clima-smart-card-editor'))customElements.define('clima-smart-card-editor',ClimaSmartEditor);
class ClimaSmart extends HTMLElement {
 static getConfigElement(){return document.createElement('clima-smart-card-editor')}
 static getStubConfig(){return {theme:'auto',animate:true}}
 connectedCallback(){
  this.scheme=window.matchMedia?.('(prefers-color-scheme: dark)');
  this.themeChange=()=>{if(this.h)this.render()};
  this.scheme?.addEventListener?.('change',this.themeChange);
  this.themeChange();
 }
 closeTrace(){
  this.traceId=null;this.traceData=null;this.traceError=null;this.tracePending=false;
  this.unsubscribe?.();this.unsubscribe=null;this.key=null;
 }
 async openTrace(){
  const id=this.traceId={};this.drawTrace();
  try{
   const unsub=await this.h.connection.subscribeMessage(data=>{
    if(this.traceId===id){this.traceData=data;this.drawTrace()}
   },{type:'clima_smart/trace'});
   if(this.traceId===id)this.unsubscribe=unsub;else unsub();
  }catch(e){if(this.traceId===id){this.traceError='Verifica Clima Smart 0.8.0 e i permessi amministratore.';this.drawTrace()}}
 }
 async toggleTrace(){
  const id=this.traceId;
  if(!id||!this.traceData||this.tracePending)return;
  const enabled=!this.traceData.enabled;
  if(!enabled&&!window.confirm('Disattivare la diagnostica e cancellare lo storico di tutte le zone?'))return;
  this.tracePending=true;this.traceError=null;this.drawTrace();
  try{
   const data=await this.h.callWS({type:'clima_smart/trace_set',enabled});
   if(id===this.traceId)this.traceData=data;
  }catch(e){if(id===this.traceId)this.traceError='Operazione non riuscita. Riprova.'}
  finally{if(id===this.traceId){this.tracePending=false;this.drawTrace()}}
 }
 drawTrace(){
  const panel=this.tracePanel;if(!panel)return;
  const offset=this.traceList?.scrollTop||0;
  panel.replaceChildren();this.traceList=null;
  const add=(parent,tag,text)=>{const x=document.createElement(tag);if(text!=null)x.textContent=text;parent.append(x);return x};
  const b=add(panel,'button',this.traceId?'Chiudi diagnostica':'Diagnostica');
  b.setAttribute('aria-expanded',String(!!this.traceId));
  b.onclick=()=>{if(this.traceId){this.closeTrace();this.drawTrace()}else return this.openTrace()};
  if(!this.traceId)return;
  if(this.traceError)add(panel,'small',this.traceError);
  const data=this.traceData;
  if(!data){if(!this.traceError)add(panel,'small','Caricamento…');return}
  const sw=add(panel,'button',data.enabled?'Diagnostica sede · ON':'Diagnostica sede · OFF');
  sw.setAttribute('aria-pressed',String(data.enabled));sw.disabled=this.tracePending;
  sw.onclick=()=>this.toggleTrace();
  add(panel,'small',data.enabled?'Ultimi '+data.events.length+' eventi su 200 · in RAM. Chiudendo il pannello la raccolta continua.':'Raccolta ferma. Attiva per monitorare tutte le zone fino al riavvio.');
  if(!data.enabled)return;
  const list=this.traceList=add(panel,'div');list.className='trace-log';
  for(const [stamp,room,source,detail] of data.events){
   const line=add(list,'div');if(source==='Anomalia')line.className='alert';
   add(line,'strong',new Date(stamp*1000).toLocaleTimeString('it-IT')+' · '+room+' · '+source);
   add(line,'div',detail);
  }
  list.scrollTop=offset;
 }
 disconnectedCallback(){this.closeTrace();this.scheme?.removeEventListener?.('change',this.themeChange)}
 constructor(){super();this.attachShadow({mode:'open'})}
 setConfig(config){this.conf=config;this.key=null;if(this.h)this.render()}
 getCardSize(){return 3+4*(this.count||1)}
 set hass(h){this.h=h;this.render()}
 more(id){this.dispatchEvent(new CustomEvent('hass-more-info',{detail:{entityId:id},bubbles:true,composed:true}))}
 async send(domain,ids,value){
  if(this.busy||!ids.length)return;
  this.busy=true;this.msg='Invio in corso…';this.key=null;this.render();
  try{
   if(domain==='select')await this.h.callService('select','select_option',{entity_id:ids,option:value});
   else await this.h.callService('number','set_value',{entity_id:ids,value});
   this.msg=(domain==='select'?'Richiesta · '+value:'Obiettivo richiesto · '+value+' °C')+' · '+ids.length+' '+(ids.length===1?'zona':'zone');
  }catch(e){this.msg='Comando non completato · '+(e.message||String(e))}
  finally{this.busy=false;this.key=null;this.render()}
 }
 render(){
  const states=this.h.states, all=Object.values(states);
  const zones=all.filter(s=>s.entity_id.startsWith('sensor.')&&s.attributes.clima_smart&&s.attributes.split)
   .sort((a,b)=>a.attributes.priority-b.attributes.priority||a.attributes.room.localeCompare(b.attributes.room));
  const linked=new Set(zones.map(z=>z.attributes.split));
  const extra=all.filter(s=>s.entity_id.startsWith('climate.')&&!linked.has(s.entity_id)&&!(this.conf?.exclude||[]).includes(s.entity_id));
  const theme=this.conf?.theme;
  const dark=theme==='dark'||(theme!=='light'&&(this.h.themes?.darkMode??this.scheme?.matches??true));
  const motion=this.conf?.animate!==false;
  const speed=z=>{
   const name=states[z.attributes.split]?.attributes.fan_mode??z.attributes.fan_mode;
   const rank={mute:1,quiet:1,silent:1,low:2,midlow:3,mediumlow:3,medium:4,middle:4,midhigh:5,mediumhigh:5,high:6,strong:7,turbo:7};
   return {name,level:rank[String(name).toLowerCase().replace(/[^a-z]/g,'')]||0};
  };
  const actions={heating:'Riscaldamento',cooling:'Raffrescamento',drying:'Deumidificazione',fan:'Ventilazione',fan_only:'Ventilazione',defrosting:'Sbrinamento',preheating:'Preriscaldamento',idle:'In attesa',holding:'Mantenimento',reached:'Temperatura raggiunta',off:'Spento',unknown:'In attesa di dati'};
  const moving=['heating','cooling','drying','fan','fan_only','defrosting','preheating'];
  const describe=z=>{
   const a=z.attributes,d=states[a.split];
   if(!valid(z)||!valid(d))return ['unknown','unknown'];
   if(d.state==='off')return ['off','device'];
   const action=d.attributes.hvac_action??a.hvac_action;
   if(action&&action!=='unknown'&&Object.hasOwn(actions,action))return [action,'device'];
   if(this.conf?.show_estimate===false)return ['powered','mode'];
   if(a.activity&&a.current===d.state)return [a.activity,a.activity_source];
   if(d.state==='fan_only'||d.state==='dry')return [d.state==='dry'?'drying':'fan','estimate'];
   const target=d.attributes.temperature??a.goal;
   if(a.temperature==null||target==null||!['heat','cool','auto'].includes(d.state))return ['unknown','unknown'];
   const gap=target-a.temperature;
   if(Math.abs(gap)<=.3)return ['reached','estimate'];
   if(a.compressor==='off')return ['idle','estimate'];
   if(gap>=.8&&d.state!=='cool')return ['heating','estimate'];
   if(gap<=-.8&&d.state!=='heat')return ['cooling','estimate'];
   return ['idle','estimate'];
  };
  const activity=z=>{
   const [action,source]=describe(z);
   return moving.includes(action)?(source==='device'?'live':'inferred'):'idle';
  };
  const standby=z=>activity(z)==='idle'&&valid(z)&&valid(states[z.attributes.split])&&states[z.attributes.split].state!=='off'&&
    !['idle','off'].includes(states[z.attributes.split].attributes.hvac_action??z.attributes.hvac_action);
  const key=JSON.stringify([dark,motion,this.h.user?.is_admin,zones.map(z=>{const a=z.attributes;return [a,z.state,describe(z),standby(z),speed(z),states[a.split]?.state,states[a.split]?.attributes.temperature,states[a.profile_entity]?.state,states[a.target_entity]?.state]}),extra.map(s=>[s.entity_id,s.state,s.attributes.friendly_name])]);
  if(key===this.key)return;
  this.key=key;this.count=zones.length;
  const root=this.shadowRoot,open=root.querySelector('details')?.open;
  root.replaceChildren();
  const el=(parent,tag,text,cls)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!=null)x.textContent=text;parent.append(x);return x};
  const button=(p,title,fn,disabled=false)=>{const b=el(p,'button',title);b.disabled=disabled||!!this.busy;b.onclick=fn;return b};
  const row=p=>el(p,'div',null,'row');
  el(root,'style',css);const card=el(root,'ha-card'),top=el(card,'header'),title=row(top);
  card.className=(dark?'dark':'light')+(motion?'':' still');
  const heading=el(title,'h2');
  const confirmed=zones.some(z=>activity(z)==='live');
  const spinning=motion&&(confirmed||zones.some(z=>activity(z)==='inferred'||standby(z)));
  const rotor=el(heading,'span',null,'rotor'+(spinning?' spinning':'')+(spinning&&!confirmed?' slow':''));
  for(let i=0;i<4;i++)el(rotor,'i');
  el(heading,'span',this.conf?.title||'Clima sede');
  const power=zones.find(z=>z.attributes.power!=null)?.attributes.power;
  if(power!=null)el(title,'strong',fmt(power)+' W · sede');
  const online=z=>valid(z)&&valid(states[z.attributes.split]);
  const local=z=>online(z)&&z.attributes.owner==='Clima Smart'&&z.attributes.enabled&&valid(states[z.attributes.profile_entity]);
  const active=zones.filter(z=>online(z)&&states[z.attributes.split].state!=='off').length;
  el(top,'p',zones.length+' zone · '+active+' accese · '+zones.filter(z=>!online(z)).length+' non disponibili');
  if(zones.some(z=>z.attributes.energy_manager!==undefined)){
   const managed=zones.map(z=>z.attributes).filter(a=>a.manager);
   const energyButton=button(top,'Energy Manager · '+managed.length+'/'+zones.length+' zone',()=>{
    this.showEnergy=!this.showEnergy;this.key=null;this.render();
   });
   energyButton.setAttribute('aria-expanded',String(!!this.showEnergy));
   if(this.showEnergy){
    const panel=el(top,'div',null,'energy-box'),seen=new Set();
    if(!managed.length)el(panel,'small','Attiva Energy Manager in Configura per ogni zona da includere.');
    else el(panel,'small','Intervallo fra avvii · '+managed[0].manager.gap+' s');
    for(const a of managed){
     const m=a.manager;
     if(!m.limit||seen.has(m.meter))continue;
     seen.add(m.meter);
     const title=row(panel);
     el(title,'strong',m.meter);el(title,'span',a.power==null?'Misuratore assente':m.available==null?'Misura non aggiornata':fmt(a.power)+' / '+fmt(m.limit)+' W');
     if(m.available!=null){
      const fill=el(el(panel,'div',null,'energy-bar'),'span');
      fill.style.width=Math.max(0,Math.min(100,100*(1-m.available/m.limit)))+'%';
      if(m.available<=0)fill.style.background='var(--amber)';
      el(panel,'small','Disponibili '+fmt(Math.max(0,m.available))+' W · margine '+fmt(m.reserve)+' W · prenotati '+fmt(m.held)+' W');
     }
    }
    if(managed.length&&!seen.size)el(panel,'small','Solo scaglionamento · nessun limite in watt configurato');
    for(const a of managed.sort((a,b)=>(a.manager.queue??999)-(b.manager.queue??999)||a.priority-b.priority)){
     const line=row(panel);el(line,'strong',a.room+' · '+(a.owner==='VMC Smart'?'VMC':'P'+a.priority));
     el(line,'span',a.manager.reason);
     if(seen.size&&!a.manager.limit)el(panel,'small','Solo scaglionamento per '+a.room);
    }
   }
  }
  if(this.h.user?.is_admin){
   if(!this.tracePanel)this.tracePanel=el(top,'div',null,'trace');else top.append(this.tracePanel);
   if(!this.traceId)this.drawTrace();
  }else if(this.traceId){this.closeTrace();this.drawTrace()}
  const main=el(card,'main'),eligible=zones.filter(local);
  el(main,'small','Comandi collettivi · '+eligible.length+(eligible.length===1?' zona locale abilitata su ':' zone locali abilitate su ')+zones.length);
  const nav=el(main,'nav');
  for(const [name,opt] of [['Auto','Automatica'],['Eco','Eco'],['Spegni','Spento']]){
   button(nav,name,()=>{
    const targets=eligible.filter(z=>opt!=='Spento'||states[z.attributes.split].attributes.hvac_modes?.includes('off'));
    if(!targets.length){this.msg='Nessuna zona compatibile';this.key=null;this.render();return}
    if(window.confirm(opt+' per '+targets.map(z=>z.attributes.room).join(', ')+'? I profili locali verranno sostituiti.'))
      this.send('select',targets.map(z=>z.attributes.profile_entity),opt);
   },!eligible.length);
  }
  if(this.msg)el(main,'p',this.msg,'msg').setAttribute('role','status');
  const grid=el(main,'div',null,'grid');
  for(const z of zones){
   const a=z.attributes,device=states[a.split],mode=device?.state||'unavailable',vmc=a.owner==='VMC Smart';
   const box=el(grid,'article'),head=row(box);
   el(head,'h3',a.room);el(head,'span',label[mode]||mode,'tag '+(mode==='heat'||mode==='cool'?mode:''));
   const meta=row(box);el(meta,'span',a.enabled?a.owner:(a.owner||'')+' · Monitor','tag'+(vmc?' vmc':''));
   el(meta,'small',a.group||'Senza gruppo');
   const status=activity(z),live=status==='live';
   const [operation,source]=describe(z);
   const tone=operation==='heating'?'hot':operation==='cooling'?'cold':mode==='heat'?'hot':mode==='cool'?'cold':'';
   const powered=standby(z);
   box.className=tone+' '+status+(powered?' powered':'');
   const {name,level}=speed(z);
   if(level){
    const sec=(5.4-level*.6)*(live?1:1.55);
    box.style.setProperty?.('--spin',sec.toFixed(2)+'s');
    box.style.setProperty?.('--flow',(sec*.43).toFixed(2)+'s');
   }
   const dial=el(box,'div',null,'dial');
   const angle=n=>Math.max(0,Math.min(280,(Number(n)-16)*20));
   if(dial.style.setProperty){
    dial.style.setProperty('--arc',angle(a.temperature)+'deg');
    dial.style.setProperty('--target',(220+angle(a.goal))+'deg');
   }
   if(a.goal!=null)el(dial,'span',null,'needle');
   const core=el(dial,'div',null,'core');
   const breeze=el(core,'div',null,'breeze');
   breeze.setAttribute('aria-hidden','true');
   const fan=el(breeze,'span',null,'rotor'+(motion&&(live||status==='inferred'||powered)?' spinning':''));
   for(let i=0;i<4;i++)el(fan,'i');
   const air=el(breeze,'div',null,'trails');
   for(let i=0;i<3;i++)el(air,'i');
   el(core,'span','Ambiente','cap');
   el(core,'b',fmt(a.temperature)+' °C');
   el(core,'small','UR '+fmt(a.humidity)+' %');
   const equipment=row(box);
   el(equipment,'small','Ventola · '+(online(z)&&name?name:'—'));
   el(equipment,'small','Compressore · '+(!online(z)?'—':a.compressor==='on'?'in marcia':a.compressor==='off'?'fermo':'n.d.'));
   const facts=[];
   if(online(z)&&mode!=='off'&&source!=='device')facts.push('Acceso');
   if(!online(z))facts.push('In attesa di dati');
   else{
    const suffix=source==='estimate'?(['fan','fan_only','drying'].includes(operation)?' stimata':operation==='reached'?'':operation==='idle'?' · stima':' stimato'):'';
    if(source!=='mode')facts.push((actions[operation]||actions.unknown)+suffix);
    if(a.away_eco||a.profile==='Eco'&&!vmc)facts.push('Eco'+(a.away_eco?' · assenza':''));
    if(a.early)facts.push('Anticipo attivo');
    if(a.starts_in!=null)facts.push('Fascia tra '+a.starts_in+' min');
    if(a.eta>0&&!vmc&&['heating','cooling'].includes(operation))facts.push('Obiettivo in circa '+a.eta+' min');
    else if(mode!=='off'&&a.samples<3&&a.samples!=null)facts.push('Apprendimento '+a.samples+'/3');
    else if(!facts.length)facts.push(a.hvac_action==='idle'?'In attesa':live?'In funzione':a.samples>=3?'Modello termico pronto':'Monitoraggio');
   }
   const insight=el(box,'div',facts.join(' · '),'insight');
   if(online(z)&&a.activity_reason&&a.activity===operation&&a.current===mode){
    const reason=[a.activity_reason];
    if(a.split_target!=null)reason.push('Setpoint split '+fmt(a.split_target)+' °C');
    if(a.trend_c_per_hour!=null)reason.push('Tendenza '+fmt(a.trend_c_per_hour)+' °C/h');
    if(a.split_power!=null)reason.push('Split '+fmt(a.split_power)+' W');
    insight.title=reason.join(' · ');
    insight.tabIndex=0;
    insight.setAttribute('role','button');
    insight.setAttribute('aria-label',facts.join(' · ')+'. '+insight.title);
    const explanation=el(box,'small',insight.title);
    explanation.hidden=true;
    insight.style.cursor='pointer';
    insight.onclick=()=>{explanation.hidden=!explanation.hidden};
    insight.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();insight.onclick()}};
   }
   if(a.outdoor!=null||a.forecast!=null||a.drift_per_hour!=null){
    const weather=[];
    if(a.outdoor!=null)weather.push('Esterno '+fmt(a.outdoor)+' °C');
    if(a.forecast!=null)weather.push('Previsti '+fmt(a.forecast)+' °C');
    if(a.drift_per_hour!=null)weather.push('A riposo '+(a.drift_per_hour>0?'+':'')+fmt(a.drift_per_hour)+' °C/h');
    el(box,'small',weather.join(' · '));
   }
   const num=states[a.target_entity],profile=states[a.profile_entity],value=Number(num?.state);
   if(online(z)&&mode!=='off'&&device.attributes.temperature!=null)el(box,'small','Setpoint split · '+fmt(device.attributes.temperature)+' °C');
   const adjust=row(box);el(adjust,'small',vmc?'Obiettivo VMC':a.virtual?(a.reduced?'Ridotta':'Comfort')+(a.season==='heat'?' · caldo':' · freddo'):'Obiettivo');
   const group=el(adjust,'div',null,'adjust');
   const can=!(a.virtual&&profile?.state==="Eco")&&!a.away_eco&&online(z)&&a.enabled&&valid(num)&&Number.isFinite(value)&&(vmc||(local(z)&&profile.state!=='Spento'&&!['fan_only','dry','heat_cool'].includes(mode)));
   const step=Number(num?.attributes.step)||1;
   const shift=sign=>{const next=value+step*sign;const b=button(group,sign>0?'+':'−',()=>this.send('number',[a.target_entity],next),!can||next<(num?.attributes.min??16)||next>(num?.attributes.max??30));b.setAttribute('aria-label',(sign>0?'Aumenta ':'Riduci ')+a.room)};
   shift(-1);el(group,'strong',fmt(valid(num)?value:a.goal)+' °C');shift(1);
   if(can&&a.suggestion!=null&&!vmc&&profile.state!=="Eco"){
    button(box,'Applica abitudine · '+fmt(a.suggestion)+' °C',()=>this.send('number',[a.target_entity],a.suggestion));
   }
   if(a.split_options && this.h.user?.is_admin){
    button(box,"Opzioni split per profilo",()=>splitOptions(this.h,a.split_options,a.room));
    if(a.split_options.note)el(box,"small",a.split_options.note);
   }
   if(local(z)){
    el(box,'small','Profilo o comando split');
    const controls=row(box),select=el(controls,'select');select.setAttribute('aria-label','Profilo '+a.room);select.disabled=!!this.busy;
    for(const opt of profile.attributes.options||[]){
     const o=el(select,'option',opt);o.selected=profile.state===opt;
     const req={Caldo:'heat',Freddo:'cool',Spento:'off','Auto split':'auto',Ventilazione:'fan_only',Deumidifica:'dry'}[opt];o.disabled=!!req&&!device.attributes.hvac_modes?.includes(req);
    }
    select.onchange=()=>this.send('select',[a.profile_entity],select.value);
    if(device.attributes.hvac_modes?.includes('off'))button(controls,profile.state==='Spento'&&mode!=='off'?(z.state.startsWith('Attesa conferma spegnimento')?'Arresto…':'Riprova stop'):'Spegni',()=>this.send('select',[a.profile_entity],'Spento'),profile.state==='Spento'&&(mode==='off'||z.state.startsWith('Attesa conferma spegnimento')));
   }
   if(local(z)&&a.comfort_entities?.regulation&&a.comfort){
    const ids=a.comfort_entities,c=a.comfort,reg=states[ids.regulation];
    this.panels??=new Set();
    const expanded=this.panels.has(a.split);
    const toggle=button(box,(expanded?'− ':'+ ')+'Termostato · '+c.regulation,()=>{
     if(expanded)this.panels.delete(a.split);else this.panels.add(a.split);
     this.key=null;this.render();
    });
    toggle.className='comfort-open';toggle.setAttribute('aria-expanded',String(expanded));
    if(a.virtual&&a.comfort_range&&c.regulation==='Auto caldo/freddo')
      el(box,'small',(a.reduced?'Ridotta':'Comfort')+' · '+a.comfort_range.map(fmt).join(' – ')+' °C');
    if(expanded){
     const panel=el(box,'div',null,'comfort-panel'),pick=el(panel,'select');
     pick.setAttribute('aria-label','Regolazione '+a.room);pick.disabled=!!this.busy||!valid(reg);
     for(const opt of reg?.attributes?.options||[]){
      const option=el(pick,'option',opt);option.selected=c.regulation===opt;
     }
     pick.onchange=()=>{
      if(pick.value!=='Standard'&&!window.confirm('Attivare '+pick.value+' in '+a.room+'? Con un orario configurato la zona può avviarsi anche fuori fascia ai limiti ridotti.')){
       pick.value=c.regulation;return;
      }
      return this.send('select',[ids.regulation],pick.value);
     };
     for(const [caption,k1,k2] of [['Comfort','heat_min','cool_max'],['Ridotta fuori orario','night_heat','night_cool']]){
      el(panel,'small',caption);
      const pair=el(panel,'div',null,'comfort-pair');
      for(const k of [k1,k2]){
       const edit=button(pair,'',()=>this.more(ids[k]),!valid(states[ids[k]]));
       el(edit,'small',k===k1?'Caldo':'Freddo');el(edit,'strong',fmt(c[k])+' °C');
       edit.setAttribute('aria-label',caption+' '+(k===k1?'caldo ':'freddo ')+a.room);
      }
     }
     button(panel,'Isteresi · '+fmt(c.band)+' °C',()=>this.more(ids.band),!valid(states[ids.band]));
     el(panel,'small',c.regulation==='Standard'?'Regolazione precedente. I limiti qui sopra si applicano ai termostati.':
       !a.virtual?'Seleziona un profilo automatico per usare il termostato.':
       c.regulation==='Auto caldo/freddo'?'Arresto al rientro nel comfort. Inversione dopo almeno 10 min.':'La stagione stabilisce se usare caldo o freddo.');
    }
   }
   if(local(z)&&mode==='off'&&profile.state!=='Spento')el(box,'small','Split spento · temperatura per la prossima richiesta');
   if(local(z)&&profile.state==='Manuale')el(box,'small','Comandi manuali · regolazione locale sospesa');
   if(a.vmc?.changes!=null)el(box,'small',fmt(a.vmc.changes)+' ACH · '+(a.vmc.ac_period||'VMC')+(a.vmc.ac_goal!=null?' · Effettivo '+fmt(a.vmc.ac_goal)+' °C':''));
   if(a.insights){
    this.insights??=new Set();
    const open=this.insights.has(a.split);
    const toggle=button(box,(open?'− ':'+ ')+'Comfort e abitudini',()=>{
     if(open)this.insights.delete(a.split);else this.insights.add(a.split);
     this.key=null;this.render();
    });
    toggle.setAttribute('aria-expanded',String(open));toggle.className='comfort-open';
    if(open){
     const panel=el(box,'div',null,'twin');
     const data=a.insights;
     el(panel,'strong',data.comfort||'Humidex disattivato');
     el(panel,'div',data.presence);
     el(panel,'div',data.preferences?'Apprendimento temperature attivo':'Apprendimento temperature disattivato');
     el(panel,'small',vmc?'Controllo VMC Smart · solo informazioni':'Le stime non modificano i comandi.');
    }
   }
   if(a.twin){
    const t=a.twin;
    this.twins??=new Set();
    const expanded=this.twins.has(a.split);
    const tb=button(box,(expanded?'− ':'+ ')+'Gemello termico',()=>{
     if(expanded)this.twins.delete(a.split);else this.twins.add(a.split);
     this.key=null;this.render();
    });
    tb.setAttribute('aria-expanded',String(expanded));tb.className='comfort-open';
    if(expanded){
     const panel=el(box,'div',null,'twin');
     const time=ts=>new Date(ts*1000).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});
     el(panel,'strong','Se lo split resta spento');
     const days=el(panel,'div',null,'twin-days');
     for(const [title,v] of [['Ora',a.temperature],['+30 min',t.off30],['+60 min',t.off60]]){
      const slot=el(days,'div');el(slot,'small',title);el(slot,'strong',v==null?'—':fmt(v)+' °C');
     }
     if(t.note)el(panel,'small',t.note);
     if(t.method)el(panel,'small','Stima da '+t.method.replace('+',' e ')+(t.adjacent?' · con sonda adiacente':''));
     if(t.idle_count!=null)el(panel,'small',t.idle_count+' intervalli a riposo · '+(t.mae!=null?
      'Errore medio assoluto a 30 min: '+Number(t.mae).toLocaleString('it-IT',{maximumFractionDigits:2})+' °C su '+t.checks+' verifiche':
      'Verifiche a 30 min: '+t.checks+'/3'));
     for(const [key,name] of [['heat','Caldo'],['cool','Freddo']]){
      if(t[key+'_count']==null)continue;
      const line=row(panel);el(line,'small',name);
      el(line,'strong',t[key]==null?'Apprendimento '+t[key+'_count']+'/3':fmt(t[key])+' °C/h',key);
      if(t[key+'_per_kwh']!=null)el(panel,'small',name+' · variazione osservata '+fmt(t[key+'_per_kwh'])+' °C/kWh');
     }
     if(t.minutes!=null)el(panel,'small',(t.direction==='heat'?'Riscaldando':'Raffrescando')+' da ora · circa '+t.minutes+' min per '+fmt(t.target)+' °C');
     if(t.start_at)el(panel,'small','Avvio teorico alle '+time(t.start_at)+' per '+fmt(t.next_goal)+' °C entro le '+time(t.by)+'. Stima, senza comandi.');
     if(t.short_lead)el(panel,'small','Anticipo disponibile probabilmente insufficiente.');
    }
   }
   let feedback=online(z)?z.state:'Dati non disponibili';
   if(local(z)){
    if(profile.state==='Spento'){
     feedback=mode==='off'?'Spegnimento confermato':'Split ancora acceso · '+(z.state==='Spento'?'attesa aggiornamento':z.state);
    }else if(['Caldo','Freddo'].includes(profile.state)){
     if(z.state==='In fascia')feedback='Obiettivo già in fascia · split in attesa';
     else if(z.state==='Cambio stagione')feedback='Cambio modalità · attesa arresto e riavvio';
     else if(z.state==='Vincolo unità esterna')feedback='Cambio sospeso · verifica l’altro split '+(a.group||'');
    }
   }
   const foot=el(box,'footer',feedback);
   foot.setAttribute('role','status');
   if(local(z)&&((profile.state==='Spento'&&mode!=='off')||a.wait_seconds))foot.style.color='var(--amber)';
   button(box,'Dettagli zona',()=>this.more(z.entity_id));
  }
  if(!zones.length)el(main,'p','Aggiungi una zona per ciascuno split nelle impostazioni di Clima Smart.');
  if(extra.length){
   const d=el(main,'details');d.open=open||!zones.length;el(d,'summary','Entità climate da verificare ('+extra.length+')');
   for(const s of extra)el(d,'p',(s.attributes.friendly_name||s.entity_id)+' · '+s.entity_id+' · '+(label[s.state]||s.state),'missing');
  }
  const link=el(main,'a','Configura ambienti');link.href='/config/integrations/integration/clima_smart';link.style.marginTop='16px';
 }
}
if(!customElements.get('clima-smart-card'))customElements.define('clima-smart-card',ClimaSmart);
if(!customElements.get('clima-smart'))customElements.define('clima-smart',class extends ClimaSmart {});
window.customCards=window.customCards||[];
if(!window.customCards.some(c=>c.type==='clima-smart-card'))window.customCards.push({type:'clima-smart-card',name:'Clima Smart Card',description:'Tutti gli ambienti, comandi di zona e priorità VMC.'});
})();
