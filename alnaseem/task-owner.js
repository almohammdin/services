'use strict';

window.NaseemTaskOwner=(()=>{
 const text=s=>typeof s==='string'?s.trim():'';
 const fold=s=>text(s).normalize('NFKC').toLowerCase().replace(/[ـً-ْ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/\s+/g,' ');

 // Keep only the visible roster fields. Saved assignees remain plain names.
 function directory(people,other,me){
  const names=new Map();
  function add(value,site,role){
   const name=text(value),key=fold(name);
   if(!key)return;
   if(!names.has(key))names.set(key,{name,details:new Set()});
   const detail=[site,role].filter(Boolean).join(' · ');
   if(detail)names.get(key).details.add(detail);
  }
  for(const group of people||[])for(const row of group?.rows||[]){
   if(row?.named)add(row.display,text(row.site)||text(group.site),text(row.role));
  }
  add(me,'أنا');
  for(const name of other||[])add(name);
  return Array.from(names.values(),({name,details})=>{
   const info=[...details].join('، ');
   return {name,info,search:fold(name+' '+info)};
  });
 }

 function mount({input,people,other,me}){
  const names=directory(people,other,me);
  const menu=document.createElement('div'),help=document.createElement('small');
  menu.id=input.id+'-list';menu.className='nt-owner-list';menu.hidden=true;
  menu.setAttribute('role','listbox');menu.setAttribute('aria-label','فريق العمل والأسماء السابقة');
  help.id=input.id+'-help';help.textContent='أو اكتب اسما من خارج الفريق';
  input.after(help,menu);
  const attrs={role:'combobox','aria-expanded':'false','aria-controls':menu.id,'aria-autocomplete':'list','aria-describedby':help.id};
  for(const [k,v] of Object.entries(attrs))input.setAttribute(k,v);
  let active=-1,choosing=false;
  function close(){
   active=-1;menu.hidden=true;
   input.setAttribute('aria-expanded','false');
   input.removeAttribute('aria-activedescendant');
  }
  function show(query=''){
   close();
   const terms=fold(query).split(' '),current=fold(input.value);
   const matches=names.filter(n=>terms.every(term=>n.search.includes(term)));
   menu.replaceChildren(...matches.map(({name,info},i)=>{
    const row=document.createElement('div'),label=document.createElement('bdi');
    row.id=menu.id+'-'+i;row.setAttribute('role','option');
    row.setAttribute('aria-selected',String(fold(name)===current));
    label.textContent=name;row.append(label);
    if(info){
     const meta=document.createElement('small');
     meta.textContent=info;row.append(meta);
    }
    row.onclick=()=>{
     if(input.disabled||input.readOnly)return;
     input.value=name;close();choosing=true;
     input.dispatchEvent(new Event('input',{bubbles:true}));
     choosing=false;
    };
    return row;
   }));
   if(!matches.length)return; // Free text stays valid even without a match.
   menu.hidden=false;menu.scrollTop=0;
   input.setAttribute('aria-expanded','true');
  }
  function focus(){show();input.select()}
  function click(){if(menu.hidden)focus()}
  function filter(){if(!choosing)show(input.value)}
  function keys(e){
   if(e.isComposing)return;
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();
    if(menu.hidden)show();
    const rows=menu.children,n=rows.length;
    if(!n)return;
    const step=e.key==='ArrowDown'?1:-1;
    active=active<0?(step>0?0:n-1):(active+step+n)%n;
    for(let i=0;i<n;i++)rows[i].setAttribute('aria-selected',String(i===active));
    input.setAttribute('aria-activedescendant',rows[active].id);
    rows[active].scrollIntoView({block:'nearest'});
   }else if(!menu.hidden&&e.key==='Escape'){
    e.preventDefault();e.stopPropagation();close();
   }else if(!menu.hidden&&e.key==='Enter'){
    e.preventDefault();
    if(active>=0)menu.children[active].click();
    else close();
   }
  }
  // Keep focus on the combobox while choosing, including on a touch tap.
  menu.onmousedown=e=>e.preventDefault();
  const listeners={focus,click,input:filter,blur:close,keydown:keys};
  for(const [type,handler] of Object.entries(listeners))input.addEventListener(type,handler);
  return ()=>{
   close();
   for(const [type,handler] of Object.entries(listeners))input.removeEventListener(type,handler);
   for(const k of Object.keys(attrs))input.removeAttribute(k);
   menu.remove();help.remove();
  };
 }
 return {mount};
})();
