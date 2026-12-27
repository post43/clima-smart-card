const assert=require('node:assert/strict');
class Element {
 constructor(tag){this.tag=tag;this.children=[];this.style={setProperty(k,v){this[k]=v}}}
 attachShadow(){return this.shadowRoot=new Element("shadow")}
 append(x){this.children.push(x)}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this[k]=v}
 querySelector(tag){return this.all(tag)[0]}
 all(tag){return this.children.flatMap(c=>[...(c.tag===tag?[c]:[]),...c.all(tag)])}
 dispatchEvent(e){this.event=e}
}
global.HTMLElement=Element;global.window=global;
const registry=new Map();
global.customElements={get:k=>registry.get(k),define:(k,c)=>registry.set(k,c)};
global.document={createElement:t=>registry.has(t)?new (registry.get(t))():new Element(t)};
require('../dist/clima-smart-card.js');
for(const tag of ['clima-smart-card','clima-smart']){
 const Card=registry.get(tag),card=new Card(),edit=Card.getConfigElement();
 edit.setConfig({type:'custom:'+tag,exclude:['climate.x']});
 assert.equal(edit.themeInput.value,'auto');assert(edit.motionInput.checked);
 edit.themeInput.value='light';edit.motionInput.checked=false;edit.motionInput.onchange();
 assert.equal(edit.event.type,'config-changed');
 assert.deepEqual(edit.event.detail.config,{type:'custom:'+tag,exclude:['climate.x'],animate:false,theme:'light'});
 const states={'sensor.z':{entity_id:'sensor.z',attributes:{clima_smart:true,split:'climate.x',room:'A',temperature:18,goal:21,owner:'Clima Smart'},state:'ok'},'climate.x':{entity_id:'climate.x',attributes:{},state:'heat'}};
 const hass={themes:{darkMode:true},states};
 card.setConfig(edit.cfg);card.hass=hass;
 const css=t=>card.shadowRoot.querySelector(t).className;
 const fans=()=>card.shadowRoot.all('span').filter(x=>x.className?.includes('spinning')).length;
 assert.equal(css('ha-card'),'light still');assert.equal(fans(),0);
 card.setConfig(Card.getStubConfig());assert.equal(css('ha-card'),'dark');
 assert.equal(fans(),2);assert.match(css('article'),/inferred/);
 hass.themes.darkMode=false;card.hass=hass;assert.equal(css('ha-card'),'light');
 card.setConfig({theme:'dark'});assert.equal(css('ha-card'),'dark');
 for(const [action,n] of [['idle',0],['heating',2],['off',0],['cooling',2],['fan',2]]){
  states['climate.x'].attributes.hvac_action=action;card.hass=hass;assert.equal(fans(),n);
 }
 const durations=[];
 for(const fan of ['Mute','Low','Mid-low','Medium','Mid-high','High','Strong']){
  states['climate.x'].attributes.fan_mode=fan;card.hass=hass;
  durations.push(parseFloat(card.shadowRoot.querySelector('article').style['--spin']));
 }
 assert(durations.every((v,i)=>!i||v<durations[i-1]));
 assert(card.shadowRoot.all('small').some(e=>e.textContent==='Compressore · n.d.'));
 states['sensor.z'].attributes.compressor='on';card.hass=hass;
 assert(card.shadowRoot.all('small').some(e=>e.textContent==='Compressore · in marcia'));
 delete states['climate.x'].attributes.hvac_action;
 const a=states['sensor.z'].attributes;
 Object.assign(a,{current:'heat',activity_source:'estimate',activity_reason:'Andamento termico',compressor:null});
 for(const [code,label,n] of [['heating','Riscaldamento stimato',2],['holding','Mantenimento stimato',2],['reached','Temperatura raggiunta',2],['idle','In attesa',2],['fan','Ventilazione stimata',2]]){
  a.activity=code;card.hass=hass;
  assert.equal(fans(),n);
  assert(card.shadowRoot.all('div').some(e=>e.textContent?.includes(label)));
 }
 card.setConfig({theme:'dark',show_estimate:false});
 assert.equal(fans(),2);
 assert(!card.shadowRoot.all('div').some(e=>e.textContent?.includes('stimata')));
 assert(card.shadowRoot.all('div').some(e=>e.textContent==='Acceso'));
 states['climate.x'].attributes.hvac_action='idle';a.activity='heating';card.hass=hass;assert.equal(fans(),0);
 for(const state of ['off','unavailable']){states['climate.x'].state=state;card.hass=hass;assert.equal(fans(),0)}
}
console.log("OK: editor, tre temi, animazioni, fallback e alias");
