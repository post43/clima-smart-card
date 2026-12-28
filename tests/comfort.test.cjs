const assert=require("node:assert/strict");
class Element {
 constructor(tag){this.tag=tag;this.children=[];this.style={}}
 attachShadow(){return this.shadowRoot=new Element("shadow")}
 append(x){this.children.push(x)}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this[k]=v}
 querySelector(tag){return this.all(tag)[0]}
 all(tag){return this.children.flatMap(c=>[...(c.tag===tag?[c]:[]),...c.all(tag)])}
}
global.HTMLElement=Element;global.window=global;
const registry=new Map();
global.customElements={get:k=>registry.get(k),define:(k,c)=>{assert(!registry.has(k));registry.set(k,c)}};
global.document={createElement:t=>new Element(t),querySelector:k=>new (registry.get(k))()};
require("../dist/clima-smart-card.js");
assert(registry.has('clima-smart-card'));
assert(new (registry.get('clima-smart'))() instanceof registry.get('clima-smart-card'));
(async()=>{

    window.calls=[];window.confirm=()=>true;
    const states={}, add=(entity_id,state,attributes={})=>states[entity_id]={entity_id,state,attributes};
    for(let i=0;i<6;i++){
      add('climate.s'+i,i===5?'unavailable':'heat',{hvac_modes:['off','heat','cool']});
      add('select.p'+i,'Automatica',{options:['Automatica','Eco','Caldo','Freddo','Spento']});
      add('number.t'+i,'21',{step:1,min:16,max:30});
      add('sensor.z'+i,'Regolazione',{clima_smart:true,split:'climate.s'+i,room:['Ambulatorio','Reception','Ufficio','Sala riunioni','Segreteria','Studio'][i],temperature:19+i/2,humidity:51,owner:i?'Clima Smart':'VMC Smart',priority:i+1,enabled:i!==4,target_entity:'number.t'+i,profile_entity:'select.p'+i,group:i<4?'Dual '+Math.floor(1+i/2):'',vmc:i?{}:{changes:15,ac_period:'Comfort'}});
    }
    add('climate.altro','off');
    window.card=document.querySelector('clima-smart-card');
    card.setConfig({});card.hass={states,callService:async(...a)=>calls.push(a)};
    
const root=card.shadowRoot;
const ids={regulation:'select.reg'};
add(ids.regulation,'Standard',{options:['Standard','Termostato stagionale','Auto caldo/freddo']});
const c={heat_min:21,cool_max:26,night_heat:19,night_cool:29,band:0.5};
for(const [k,val] of Object.entries(c)){ids[k]='number.'+k;add(ids[k],String(val))}
c.regulation='Standard';
for(const i of [0,1])Object.assign(states['sensor.z'+i].attributes,{comfort:c,comfort_entities:ids});
card.hass=card.h;
const toggles=root.all('button').filter(b=>b.textContent?.includes('Termostato ·'));
assert.equal(toggles.length,1);
toggles[0].onclick();
const pick=root.all('select').find(s=>s['aria-label']==='Regolazione Reception');
pick.value='Auto caldo/freddo';await pick.onchange();
assert.deepEqual(calls[0],['select','select_option',{entity_id:['select.reg'],option:'Auto caldo/freddo'}]);
card.more=id=>calls.push(id);
root.all("button").find(b=>b["aria-label"]==="Ridotta fuori orario freddo Reception").onclick();
assert.equal(calls[1],'number.night_cool');
console.log("OK • card termostato locale e priorità VMC");
})()
