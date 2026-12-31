import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../task-owner.js',import.meta.url),'utf8');
function picker({people,other,me}={}){
 const element=()=>Object.assign(new EventTarget(),{
  children:[],attrs:{},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},
  append(child){this.children.push(child)},replaceChildren(...rows){this.children=rows},
  remove(){this.removed=true},click(){this.onclick()},scrollIntoView(){this.scrolled=true}
 });
 const document={createElement:element},window={};
 runInNewContext(source,{document,window,Event});
 const input=Object.assign(element(),{
  id:'ntOwner',value:'المسؤول الحالي',select(){this.selected=this.value},
  after(help,menu){this.help=help;this.menu=menu},
  fire(type,key){return this.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),{key}))},
  type(text){this.value=text;this.fire('input')}
 });
 const dispose=window.NaseemTaskOwner.mount({input,people,other,me});
 const names=()=>input.menu.children.map(row=>row.children[0].textContent);
 return {input,menu:input.menu,names,dispose};
}
const people=[{site:'المزرعة الرئيسية',rows:[
 {named:true,display:'أحمد',role:'مشرف',get pay(){throw Error('private')}},
 {named:false,display:'دون اسم'},{named:true,display:'  '},
 {named:true,display:'باسم',role:'محاسب',site:'المكتب'}
]},{site:'الهيج',rows:[{named:true,display:'أحمد',role:'مدير'}]}];

test('focus on a prefilled field offers named team members first and merges sites and previous assignees',()=>{
 const {input,menu,names}=picker({people,other:['باسم','احمد','مورد خارجي',null,'مورد خارجي'],me:'أنا الحالي'});
 input.fire('focus');
 assert.equal(input.selected,input.value);
 assert.equal(input.attrs['aria-expanded'],'true');
 assert.equal(input.attrs['aria-controls'],menu.id);
 assert.deepEqual(names(),['أحمد','باسم','أنا الحالي','مورد خارجي']);
 assert.equal(menu.children[0].children[1].textContent,'المزرعة الرئيسية · مشرف، الهيج · مدير');
 assert.equal(menu.children[1].children[1].textContent,'المكتب · محاسب');
 input.type('احْمَد الهيج');assert.deepEqual(names(),['أحمد']);
 input.type('محاس');assert.deepEqual(names(),['باسم']);
});

test('click and keyboard choices emit plain display names and the list can reopen',()=>{
 const {input,menu,dispose}=picker({people});
 const events=[];
 input.addEventListener('input',e=>events.push([e.bubbles,input.value]));
 input.fire('click');menu.children[0].click();
 assert.deepEqual(events,[[true,'أحمد']]);assert.equal(menu.hidden,true);
 input.fire('click');assert.equal(input.selected,'أحمد');
 input.fire('keydown','ArrowDown');
 assert.equal(input.attrs['aria-activedescendant'],menu.children[0].id);
 input.fire('keydown','ArrowUp');assert.equal(menu.children[1].scrolled,true);
 assert.equal(input.fire('keydown','Enter'),false);
 assert.deepEqual(events.at(-1),[true,'باسم']);assert.equal(menu.hidden,true);
 input.fire('focus');assert.equal(input.fire('keydown','Escape'),false);
 assert.equal(menu.hidden,true);
 input.fire('click');input.fire('blur');assert.equal(menu.hidden,true);
 dispose();input.fire('focus');
 assert.equal(menu.removed,true);assert.equal(input.help.removed,true);
 assert.equal(input.attrs['aria-expanded'],undefined);
});

test('typed names stay valid without a roster, account, or forced choice of a similar name',()=>{
 for(const data of [{},{people}]){
  const {input,menu}=picker(data);
  input.fire('focus');input.type('أحمد المزود الخارجي');
  assert.equal(menu.hidden,true);input.fire('blur');
  assert.equal(input.value,'أحمد المزود الخارجي');
  input.type('باس');input.fire('keydown','Enter');
  assert.equal(input.value,'باس');
 }
});
