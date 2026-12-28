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
    
states['sensor.z0'].attributes.insights={comfort:'Humidex 33',presence:'Presenza 3/3'};
card.key=null;card.render();
const root=card.shadowRoot;
root.all('button').find(x=>x.textContent.includes('Comfort e abitudini')).onclick();
assert(root.all('strong').some(x=>x.textContent==='Humidex 33'));
assert(root.all('div').some(x=>x.textContent==='Presenza 3/3'));
assert.equal(calls.length,0);
})();
