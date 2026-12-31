import {previewFile} from './count/format.js?v=4.2.4';
// Compose the caption locally. Only the displayed headings are public.
const tidy=value=>String(value??'').normalize('NFC').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069\u2028\u2029]/g,' ').replace(/\s+/g,' ').trim();
const englishNames=new Map([
 ['المزرعة الرئيسية','Al Rayyan Main Farm'],['المزرعة أ','Al Rayyan A'],['المزرعة ب','Al Rayyan B'],
 ['مزرعة النورية','Al Nawariyah A'],['مزرعة الهيج','Al Nawariyah B (Al Hayj)'],
 ['الخيف','Al Khayf'],['الشرائع','Al Sharai'],['الراشدية','Al Rashidiyah'],['الريان','Al Rayyan'],
 ['النوارية','Al Nawariyah'],['الهيج','Al Hayj'],['مكة','Makkah'],['جدة','Jeddah']
]);
const englishName=name=>englishNames.get(name)||name;
const branchName=name=>name.replace(/^(?:فرع|مشتل)\s+/,'');
function withoutPrefix(text,prefix){
 if(!prefix||!text.startsWith(prefix))return text;
 const rest=text.slice(prefix.length);
 return !rest||/^[\s/·–،-]/.test(rest)?rest.replace(/^[\s/·–،-]+/,''):text;
}
// Local suggestions for common count assignments. An arbitrary caption
// remains verbatim in Arabic and can be given its own English wording.
function suggestion(text,branch){
 if(!text||!/\p{Script=Arabic}/u.test(text))return text;
 let s=text.replace(/[\u064b-\u065f\u0670ـ]/g,'').replace(/[.،!]+$/,'').trim();
 if(branch)s=withoutPrefix(s,'مشتل '+branch);
 const full=/^(?:المشتل\s+)?(?:كاملا?|بالكامل)(?:\s|$)/.test(s);
 if(full)s=s.replace(/^(?:المشتل\s+)?(?:كاملا?|بالكامل)\s*/,'');
 const part=s.replace(/^جرد\s*/,'').replace(/^(?:في |ل)(?=بداية|نهاية)/,'').replace(/العام/g,'السنة');
 const phrase=new Map([['بداية السنة','Start-of-year inventory'],['نهاية السنة','Year-end inventory'],
  ['بداية الشهر','Start-of-month inventory'],['نهاية الشهر','Month-end inventory'],
  ['شهري','Monthly inventory'],['أسبوعي','Weekly inventory'],['يومي','Daily inventory'],
  ['شامل','Full inventory'],['سنوي','Annual inventory'],['','Inventory']]).get(part);
 return phrase?phrase+(full&&branch?' for the entire nursery':''):'';
}
export function inviteHeading(item,siteTitle=item.site,sectionTitle=item.bed){
 const {retail,review}=item,site=tidy(item.site),bed=tidy(item.bed),branch=retail?branchName(site):'';
 const place=retail?'فرع '+branch:tidy(siteTitle);
 const section=tidy(sectionTitle);
 const area=/^(?:حوض\s*)?[0-9٠-٩]+$/.test(bed)&&!retail?'Bed '+bed.replace(/^حوض\s*/,''):bed;
 const where=[place,section].filter(Boolean).join(' / ');
 const whereEn=[retail?englishName(branch)+' Branch':englishName(site),area].filter(Boolean).join(' / ');
 if(review)return {ar:['مراجعة الجرد',where].filter(Boolean).join(' / '),
  en:['Review inventory',whereEn].filter(Boolean).join(' / '),bn:'যাচাই করুন'};
 const caption=withoutPrefix(withoutPrefix(tidy(item.shareTitle),where),place);
 const general=!retail&&!bed;
 const ar=[general?'جرد عام':'',where,caption||(!general?'جرد المخزون':'')].filter(Boolean).join(' / ');
 const suggested=suggestion(caption,branch);
 const scopeEn=general?['General inventory',whereEn].filter(Boolean).join(' / '):whereEn;
 const en=tidy(item.shareEnglish)||[scopeEn,suggested||(!general?'Inventory':'')].filter(Boolean).join(' / ');
 return {ar,en,bn:'গাছ গুনুন',suggested,custom:!!tidy(item.shareTitle)};
}
export function inviteText(heading,url){
 return [heading.ar,heading.en,heading.bn,url].join('\n');
}
export function inviteUrl(base,id,secret,task){
 return new URL('count/'+previewFile(task)+'#'+id+'.'+secret,base).href;
}

// The form keeps its direct URL. Only explicitly described invitations need
// a unique server-rendered card. Never send the fragment to the preview server.
export function shareUrl(direct,heading){
 if(!heading.custom)return direct;
 const {hash}=new URL(direct);
 if(!/^#[a-f0-9]{64}\.[a-f0-9]{64}$/.test(hash))return direct;
 const bytes=new TextEncoder().encode(JSON.stringify([heading.ar,heading.en]));
 if(bytes.length>1800||heading.ar.length>480||heading.en.length>480)return direct;
 const slug=btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 return 'https://alnaseem-count.almohammdin.chatgpt.site/i/'+slug+hash;
}
