import {writeCsv} from './daftra-csv.js?v=1';

const example={product:'نبتة تجريبية',unit:'حبة',qty:'0'};

function downloadExample(){
 const url=URL.createObjectURL(new Blob([writeCsv([example])],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');
 a.download='مثال-جرد-دفترة.csv';
 a.href=url;
 document.body.append(a);
 try{a.click()}finally{
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
}

export function showHelp(modal,logoUrl){
 const box=modal('تبادل الجرد مع دفترة',`
  <div class="df-content" dir="rtl">
   <div class="df-directions" role="group" aria-label="اتجاه نقل الجرد">
    <button type="button" aria-pressed="true">تصدير إلى دفترة</button>
    <button type="button" aria-pressed="false">استيراد من دفترة</button>
   </div>
   <section class="df-steps" aria-label="من النسيم إلى دفترة">
    <ol>
     <li>في جرد النسيم اختر <b>تصدير إلى دفترة</b>، حدد الجرد المعتمد ثم اضغط <b>تنزيل CSV</b>.</li>
     <li>في دفترة افتح <b>المخزون ← إدارة الجرد ← جديد</b>. حدد مستودع الفرع وتاريخ الجرد ثم اضغط <b>قم بالجرد</b>.</li>
     <li>اختر <b>استيراد</b> وارفع الملف. حدد الفاصلة <bdi dir="ltr">Comma Separated</bdi> ثم <b>الخطوة التالية</b>. طابق الأعمدة واضغط <b>استيراد</b>.</li>
     <li>راجع الكميات ثم اضغط <b>تم</b>. اضغط <b>تسوية</b> فقط عندما تريد تعديل أرصدة دفترة بالفروقات.</li>
    </ol>
    <a class="df-source" href="https://docs.daftra.com/tutorial/استيراد-ورقة-الجرد/" target="_blank" rel="noopener noreferrer">دليل دفترة لاستيراد الجرد</a>
   </section>
   <section class="df-steps" aria-label="من دفترة إلى النسيم" hidden>
    <ol>
     <li>في دفترة افتح <b>المخزون ← إدارة الجرد</b> ثم ورقة المستودع المطلوب. تأكد من تسجيل العد الفعلي.</li>
     <li>اضغط <b>تصدير</b>، حدد حقول الجرد أدناه ثم <b>تصدير</b> لتنزيل ملف <bdi>CSV</bdi>. قائمة المنتجات وحدها لا تتضمن نتيجة الجرد.</li>
     <li>في جرد النسيم اختر <b>استيراد من دفترة</b>، حدد الموقع المطابق للمستودع وتاريخ الجرد وارفع الملف.</li>
     <li>راجع الأصناف والوحدات والكميات ثم اختر <b>اعتماد الجرد</b> و<b>تأكيد الاعتماد</b>.</li>
    </ol>
    <a class="df-source" href="https://docs.daftra.com/tutorial/تصدير-ورقة-جرد/" target="_blank" rel="noopener noreferrer">دليل دفترة لتصدير الجرد</a>
   </section>
   <div class="df-format">
    <h3>صيغة الملف <bdi>CSV</bdi> <img alt="دفترة" width="65" height="24"></h3>
    <table aria-label="مثال توضيحي لأعمدة الجرد">
     <thead><tr><th scope="col">المنتجات</th><th scope="col">اسم الوحدة الأكبر</th><th scope="col">العدد بالمخزون</th></tr></thead>
     <tbody><tr><td>${example.product}</td><td>${example.unit}</td><td>${example.qty}</td></tr></tbody>
    </table>
    <p>استخدم اسم المنتج أو كوده في دفترة. إذا تعددت الوحدات، اكتب اسم وحدة العد كما سجلت في دفترة.</p>
    <p>اختر العدد الفعلي وتجنب عمود «العدد بالبرنامج». اكتب <bdi>0</bdi> فقط إذا جردت الصنف ولم تجد منه شيئا.</p>
   </div>
   <div class="df-actions"><button type="button" class="df-primary">تنزيل مثال CSV</button></div>
  </div>`,'df-dialog df-help');
 box.querySelector('.df-format img').src=logoUrl;
 const buttons=box.querySelectorAll('.df-directions button');
 const steps=box.querySelectorAll('.df-steps');
 buttons.forEach((button,index)=>{
  button.onclick=()=>{
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
   steps.forEach((panel,i)=>panel.hidden=i!==index);
  };
 });
 box.querySelector('.df-actions button').onclick=downloadExample;
 return box;
}
