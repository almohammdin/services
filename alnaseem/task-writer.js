'use strict';

// Local suggestions only. The comment selects a question, never text to quote.
window.NaseemTaskWriter=(()=>{
 const line=value=>String(value??'').replace(/[\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim();
 const matchText=value=>line(value).replace(/[\u0640\u064b-\u065f\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه');
 const day=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
 const date=value=>value.split('-').reverse().join('/');
 const late=(task,today)=>Boolean(task&&task.state!=='done'&&day(task.due)&&day(today)&&task.due<today);

 const blocked=/عائق|مشكل|تعطل|عطل|متوقف|ناقص|نقص|معطل|تاخر|تاخير|متاخر|تعذر|خطا|بحاجه|نحتاج|تسرب|تسريب|بانتظار|ننتظر|متعث|مفقود|تالف|فروقات|فرق (في|بين)|غير (متاح|متوفر|مطابق|جاهز)|(?:لم|ما) (يصل|وصل|يتوفر|توفر|تم|يتم|قدرنا|اكتمل|يشتغل|اشتغل|فيه|عندنا)/;
 const cleared=/(?:تم |تمت |جرى )(?:حل|معالجه|اصلاح|صيانه|توفير|استلام|اعتماد)|انحلت|لا (?:يوجد|توجد) (?:اي )?(?:عائق|مشكله|تاخير)|بدون (?:اي )?(?:عائق|مشكله|تاخير)/;
 const prompts={
  decision:[/موافقه|اعتماد|قرار|اذن /,'ما الذي يحتاج إلى اعتماد، وما توصيتك؟','أرسل لي الخيارات المتاحة حتى نحسم القرار.'],
  delivery:[/المورد|توريد|شحن|توصيل|تسليم|ما وصل|لم يصل|سياره|سائق|نقل/,'متى يتوقع وصول الطلب؟ وهل عندنا بديل إذا تأخر؟','فضلا أكد لي موعد التسليم وأقرب بديل متاح.'],
  count:[/جرد|فرق |فروقات|العد |كمي|مخزون|شتلات|رصيد/,'كم الكمية الفعلية بعد المراجعة، وكم الفرق عن المسجل؟','فضلا راجع العدد وأرسل لي نتيجة المطابقة وسبب أي فرق.'],
  crew:[/عامل|عمال|فريق/,'كم شخص نحتاج لإكمال العمل، ومتى يمكنهم البدء؟','فضلا حدد احتياجك من الفريق حتى نرتب التغطية.'],
  papers:[/فاتور|كشف|حساب|مستند|ايصال|مطابقه/,'ما المطلوب لإكمال المراجعة ومن نحتاج نتواصل معه؟','فضلا حدد ما تبقى ومتى تتوقع اكتمال المستندات.'],
  parts:[/وصله|قطعه|قطع غيار|قطع الغيار|محبس|انبوب|ماسوره/,'هل توفرت القطعة المطلوبة؟ وإذا تعذر توفيرها، ما البديل؟','متى تتوفر القطعة، وكم تكلفة البديل إن وجد؟'],
  repair:[/مضخه|موتور|تسرب|تسريب|عطل|صيانه|كهرباء|الري(?:\s|$)|مياه/,'ما سبب العطل، ومتى نتوقع عودة التشغيل؟','ما المطلوب للإصلاح، ومتى يمكن تجربة التشغيل؟']
 };

 // Arabic nearest-neighbour classifier. Only these examples form the index.
 // Match character trigrams to tolerate inflections and colloquial spelling.
 const classify=(()=>{
  const samples={
   decision:['الشغل واقف على توقيع المدير','معلق لين يعطونا الضوء الأخضر','ننتظر الرد على عرض السعر'],
   delivery:['الطلبية عالقة عند الموزع','للحين ما جابوا الطلب','الشحنة واقفة بالطريق','المندوب سحب علينا'],
   repair:['الدينمو خربان','المكينة خربانة','المضخة طفت ولا رجعت تشتغل','المويه مقطوعة عن الحوض'],
   count:['العد ما يطابق السجل','الأرقام مو متطابقة','فيه زيادة بالعدد عن المسجل'],
   crew:['الفريق ما يكفي','ما حضروا العمال','نبي أحد يساعدنا في الشغل'],
   blocker:['الشغل واقف','ما نقدر نكمل','الأمور متعطلة','للحين ما خلصنا الشغل'],
   progress:['الشغل ماشي','شغالين على الموضوع','خلصنا نصف الشغل','باقي شوي ونخلص','بدأنا العمل','المضخة شغالة','وصلت الطلبية','تم تنفيذ جزء من المهمة'],
   finished:['خلصنا الشغل بالكامل','خلصنا الشغل كله','انتهينا من المهمة','خلصنا من المهمة','الشغل خلص','أنجزنا المطلوب','اكتمل العمل','تم التنفيذ']
  };
  function features(text){
   const grams=new Set();
   for(const word of matchText(text).match(/[ء-ي]+/g)||[]){
    const token='^'+word.replace(/^ال(?=...)/,'')+'$';
    for(let i=0;i<token.length-2;i++)grams.add(token.slice(i,i+3));
   }
   return grams;
  }
  const index=Object.entries(samples).map(([kind,lines])=>[kind,lines.map(features)]);
  return text=>{
   if(!/\S\s+\S/.test(text))return '';
   const input=features(text);
   if(input.size<5)return '';
   const scores=index.map(([kind,examples])=>[kind,Math.max(...examples.map(example=>{
    let overlap=0;
    for(const gram of example)if(input.has(gram))overlap++;
    return overlap/Math.sqrt(input.size*example.size);
   }))]).sort((a,b)=>b[1]-a[1]);
   // Reject weak cosine similarity or an ambiguous winner. Fall back to the
   // explicit issue words and saved task state. Never mark a task complete.
   const [[kind,best],[,runnerUp]]=scores;
   return best>=0.56&&best-runnerUp>=0.10?kind:'';
  };
 })();
 function draft(task,today,variant=0){
  const other=Boolean(variant%2),owner=line(task.owner),work=line(task.work);
  const title=work==='تكليف صوتي'?'التكليف الصوتي في منصة النسيم':work==='مهمة بالصور'?'المهمة المرفقة بالصور في منصة النسيم':'«'+(work||'مهمة النسيم')+'»';
  const greeting=(other?'يعطيك العافية':'السلام عليكم')+(owner?' يا '+owner:'')+'،\n';
  const due=day(task.due)?task.due:'',when=due===today?'اليوم':due?'بتاريخ '+date(due):'';
  const overdue=late(task,today);
  const comments=Array.isArray(task.messages)?task.messages:[];
  let last='';
  for(let i=comments.length-1;i>=0&&!last;i--)last=matchText(comments[i]?.text);
  const subject=matchText(work),context=last||subject;
  const signal=last?classify(last):'';
  const resolved=cleared.test(context)&&!/(?:لم |ما )ي?تم|ما انحلت|لكن/.test(context);
  const issue=!resolved&&(blocked.test(context)||signal==='blocker'||Boolean(prompts[signal]));
  const finished=signal==='finished'&&!/(?:ما |لم |لسه|باقي|لكن|مو |ليس |غير |لا |جز[ءئ]|نصف|نص |بعض|متى|هل |[؟?٪%])/.test(last);
  const intent=task.state==='done'?'شكر':issue||task.state==='blocked'&&!resolved&&!finished?'حل عائق':finished?'متابعة':overdue?'تذكير':task.state==='open'&&!last?'تكليف':'متابعة';
  let body;
  if(intent==='شكر'){
   body=other?'أقدر متابعتك وإنجازك لمهمة '+title+'.':'شكرا على إنجاز '+title+'، يعطيك العافية.';
  }else if(intent==='تكليف'){
   const target=when?'المطلوب إنجازها '+when+'.':'متى تتوقع إنجازها؟';
   body=(other?'أحتاج مساعدتك في ':'فضلا تابع ')+title+'. '+target;
  }else{
   const dateHint=overdue?'كان الموعد '+date(due)+'. ':when?'موعد الإنجاز '+when+'. ':'';
   let request;
   if(intent==='حل عائق'){
    const topics=Object.values(prompts);
    const rule=prompts[signal]||topics.find(([pattern])=>pattern.test(context))||topics.find(([pattern])=>pattern.test(subject));
    request=rule?.[other?2:1]||(other?'ما الحل المقترح ومتى يمكن إكمال العمل؟':'ما الذي تحتاجه مني حتى نكمل العمل؟');
   }else if(finished){
    request=other?'هل بقي شيء يحتاج متابعة؟':'هل نغلق المهمة في المنصة؟';
   }else if(intent==='تذكير'){
    request=other?'هل فيه عائق؟ فضلا حدد الموعد المتوقع للإنجاز.':'أرسل لي آخر تحديث والموعد المتوقع للإنجاز.';
   }else if(signal==='progress'){
    request=other?'هل فيه شيء أقدر أساعدك فيه؟':'يعطيك العافية على التحديث، متى تتوقع اكتمال العمل؟';
   }else{
    request=other?'هل تحتاج دعما لإكمال المهمة؟':'فضلا أرسل لي آخر تحديث وما تبقى لإنجازها.';
   }
   body='بخصوص '+title+'، '+dateHint+request;
  }
  return {intent,text:greeting+body};
 }

 function digest(tasks,today){
  const rows=tasks.filter(t=>late(t,today)).sort((a,b)=>a.due.localeCompare(b.due));
  if(!rows.length)return 'لا توجد مهام متأخرة اليوم.';
  return ['متابعة مهام النسيم المتأخرة · '+date(today),'',
   ...rows.map((t,i)=>(i+1)+'. '+line(t.work)+' — '+(line(t.owner)||'دون إسناد')+' · '+date(t.due)),
   '','يعطيكم العافية، نحتاج آخر تحديث وموعد الإنجاز المتوقع لكل مهمة.'].join('\n');
 }

 function links(text){
  const message=String(text??'').trim();
  // An imported title truncated mid-emoji must not break the share action.
  const encoded=encodeURIComponent(Array.from(message,c=>/^[\ud800-\udfff]$/.test(c)?'\ufffd':c).join(''));
  const native='whatsapp://send?text='+encoded,universal='https://wa.me/?text='+encoded;
  const {userAgent='',maxTouchPoints=0}=window.navigator||{};
  const desktop=/Windows NT|Macintosh/i.test(userAgent)&&!/iPad|iPhone|Android|Mobile/i.test(userAgent)&&!(/Macintosh/i.test(userAgent)&&maxTouchPoints>1);
  return {native,universal,preferred:desktop?native:universal};
 }
 return {draft,digest,links,late};
})();
