const norm=s=>String(s??'').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\s]+/g,'');
const card=r=>`<b>${esc(r.title)}</b><br>${esc(r.description??r.summary)}`;
const media=u=>!u?'':/\.(mp4|webm)$/i.test(u)?`<video controls style="width:100%" src="${esc(u)}"></video>`:/\.(mp3|m4a|ogg)$/i.test(u)?`<audio controls style="width:100%" src="${esc(u)}"></audio>`:`<br><a href="${esc(u)}" target="_blank" rel="noopener">دریافت فایل</a>`;

views.guide=async()=>{const rows=await q(db.from('content_items').select('*').eq('status','published').order('created_at',{ascending:false})),saved=new Set((await q(db.from('bookmarks').select('content_id'))).map(b=>b.content_id));
 const topics=[...new Set(rows.map(r=>r.topic).filter(Boolean))];
 page(`<input id="s" placeholder="جست‌وجو"><select id="age"><option value="">همهٔ سنین</option>${options}</select><select id="top"><option value="">همهٔ موضوع‌ها</option>${topics.map(t=>`<option>${esc(t)}</option>`).join('')}</select>
 ${list(rows.map(r=>`<details class="item" data-age="${esc(r.age_stage||'')}" data-top="${esc(r.topic||'')}"><summary><b>${esc(r.title)}</b><br>${esc(r.summary)}</summary>${esc(r.body)}${media(r.media_url)}<br><small>محتوای عمومی است و جای ارزیابی تخصصی را نمی‌گیرد.</small><button class="light" data-save="${r.id}">${saved.has(r.id)?'حذف از ذخیره‌ها':'ذخیره'}</button></details>`),'هنوز مطلبی منتشر نشده است.')}`);
 const $=i=>main.querySelector(i),filter=()=>main.querySelectorAll('details').forEach(d=>d.hidden=!norm(d.textContent).includes(norm($('#s').value))||($('#age').value&&d.dataset.age!==$('#age').value)||($('#top').value&&d.dataset.top!==$('#top').value));
 $('#s').oninput=$('#age').onchange=$('#top').onchange=filter;
 on('[data-save]',async b=>{const id=b.dataset.save,had=saved.has(id);await q(had?db.from('bookmarks').delete().eq('content_id',id):db.from('bookmarks').insert({content_id:id}));had?saved.delete(id):saved.add(id);b.textContent=had?'ذخیره':'حذف از ذخیره‌ها'})};

views.community=async()=>{const rows=await q(db.from('communities').select('*').order('title'));
 page(list(rows.map(c=>`<div class="item row" data-id="${c.id}"><span class="av">${esc(c.title[0])}</span><span>${card(c)}</span></div>`),'هنوز گروهی ساخته نشده است.'));on('[data-id]',b=>space(b.dataset.id))};

const services0=views.services;
views.services=async()=>{await services0();const ev=await q(db.from('events').select('*').order('starts_at')),mine=new Set((await q(db.from('event_registrations').select('event_id').eq('user_id',user.id))).map(x=>x.event_id)),ex=await q(db.from('experts').select('*')),tk=await q(db.from('tickets').select('*').eq('user_id',user.id));
 main.insertAdjacentHTML('beforeend',`<h3>رویدادها</h3>${list(ev.filter(e=>new Date(e.starts_at)>new Date()).map(e=>`<div class="item">${card(e)}<br>${when(e.starts_at)}<button class="light" data-ev="${e.id}">${mine.has(e.id)?'لغو ثبت‌نام':'ثبت‌نام'}</button></div>`),'رویدادی پیش رو نیست.')}
 <h3>متخصصان</h3>${list(ex.map(x=>`<div class="item"><b>${esc(x.title)}</b>، ${esc(x.field)}<br>${esc(x.description)}</div>`),'هنوز متخصصی معرفی نشده است.')}
 <h3>پشتیبانی</h3>${tk.map(t=>`<div class="item">${esc(t.body)}<br><small>${t.answer?'پاسخ: '+esc(t.answer):'در انتظار پاسخ'}</small></div>`).join('')}<form id="t"><textarea name="body" required maxlength="4000" placeholder="پیام شما"></textarea><button>ارسال</button></form>`);
 on('[data-ev]',async b=>{const id=b.dataset.ev;await q(mine.has(id)?db.from('event_registrations').delete().eq('event_id',id).eq('user_id',user.id):db.from('event_registrations').insert({event_id:id}));await views.services()});
 form('t',async v=>{await q(db.from('tickets').insert(v));await views.services()})};

const home0=views.home;
views.home=async()=>{await home0();main.insertAdjacentHTML('afterbegin','<input id="all" placeholder="جست‌وجوی سراسری"><div id="res"></div>');
 let data;main.querySelector('#all').oninput=async e=>{const v=norm(e.target.value),res=main.querySelector('#res');if(!v){res.innerHTML='';return}
  data??=Promise.all([['content_items','راهنما','guide'],['courses','یادگیری','learn'],['communities','اجتماع','community'],['services','خدمات','services'],['events','رویداد','services'],['experts','متخصص','services']].map(async([t,l,g])=>(await q(db.from(t).select('*'))).map(r=>({...r,l,g}))));
  const hit=(await data).flat().filter(r=>norm(r.title+(r.summary??r.description??'')).includes(v));
  res.innerHTML=list(hit.map(r=>`<div class="item" data-go="${r.g}">${esc(r.title)} <small>(${r.l})</small></div>`),'نتیجه‌ای پیدا نشد.');on('#res [data-go]',async d=>go(d.dataset.go))}};

// تاریخ شمسی به میلادی
function fromJalali(y,m,d,h,min){const f=new Intl.DateTimeFormat('en-US-u-ca-persian',{year:'numeric',month:'numeric',day:'numeric'});const t=new Date(y+621,2,15,h,min);
 for(let i=0;i<400;i++,t.setDate(t.getDate()+1)){const p=Object.fromEntries(f.formatToParts(t).map(x=>[x.type,x.value]));if(+p.year===y&&+p.month===m&&+p.day===d)return t.toISOString()}
 say('تاریخ نادرست است.');throw new Error('date')}
const jalali='<input name="y" type="number" required placeholder="سال، مثل ۱۴۰۵"><input name="m" type="number" min="1" max="12" required placeholder="ماه"><input name="d" type="number" min="1" max="31" required placeholder="روز"><input name="time" type="time" required>';
const dated=({y,m,d,time,...v})=>({...v,starts_at:fromJalali(+y,+m,+d,...time.split(':').map(Number))});

const manage={content_items:['مطالب',['title','summary','body','topic','media_url','status']],courses:['دوره‌ها',['title','summary']],lessons:['درس‌ها',['title','body','position']],communities:['گروه‌ها',['title','description']],services:['خدمات',['title','description']],events:['رویدادها',['title','description']],experts:['متخصصان',['title','field','description']],notices:['اعلان‌ها',['title','body']]};
const names={title:'عنوان',summary:'خلاصه',body:'متن',topic:'موضوع',media_url:'نشانی فایل',status:'وضعیت: draft / published / archived',description:'توضیح',position:'ترتیب',field:'تخصص'};

async function edit(table){const rows=await q(db.from(table).select('*'));
 page(`<button class="light" id="back">بازگشت</button><h3>${manage[table][0]}</h3>${list(rows.map(r=>`<div class="item">${esc(r.title)}<button class="light" data-e="${r.id}">ویرایش</button><button class="light" data-x="${r.id}">حذف</button></div>`),'موردی نیست.')}<div id="ed"></div>`);
 on('#back',()=>views.admin());
 on('[data-x]',async b=>{if(!confirm('حذف شود؟'))return;await q(db.from(table).delete().eq('id',b.dataset.x));await edit(table)});
 on('[data-e]',async b=>{const r=rows.find(x=>x.id===b.dataset.e);main.querySelector('#ed').innerHTML=`<form id="ef">${manage[table][1].map(k=>`<label>${names[k]}<textarea name="${k}">${esc(r[k])}</textarea></label>`).join('')}<button>ذخیرهٔ تغییرات</button></form>`;
  form('ef',async v=>{await q(db.from(table).update(v).eq('id',r.id));say('ذخیره شد.');await edit(table)});main.querySelector('#ed').scrollIntoView()})}

const admin0=views.admin;
views.admin=async()=>{await admin0();const rep=await q(db.from('reports').select('*, posts(id,body,status)')),tk=(await q(db.from('tickets').select('*'))).filter(t=>!t.answer),us=await q(db.from('profiles').select('*')),del=await q(db.from('deletion_requests').select('*'));
 const old=main.querySelector('#sl');old.previousElementSibling.remove();old.remove();
 main.insertAdjacentHTML('afterbegin',`<h3>مدیریت</h3>${Object.entries(manage).map(([t,[l]])=>`<button class="light" data-m="${t}">${l}</button>`).join('')}`);
 main.insertAdjacentHTML('beforeend',`<h3>زمان خالی خدمت</h3><form id="slj"><select name="service_id" required>${(await q(db.from('services').select('*'))).map(s=>`<option value="${s.id}">${esc(s.title)}</option>`).join('')}</select>${jalali}<button>ثبت زمان</button></form>
 <h3>رویداد جدید</h3><form id="ev"><input name="title" required placeholder="عنوان"><input name="description" placeholder="توضیح">${jalali}<button>ثبت رویداد</button></form>
 <h3>متخصص جدید</h3><form id="ex"><input name="title" required placeholder="نام"><input name="field" placeholder="تخصص"><textarea name="description" placeholder="معرفی"></textarea><button>ثبت</button></form>
 <h3>آپلود ویدئو، صوت یا فایل</h3><input type="file" id="up" accept="video/*,audio/*,application/pdf,image/*"><p id="url" style="word-break:break-all"></p>
 <h3>گزارش‌ها</h3>${list(rep.filter(r=>r.posts&&r.posts.status!=='hidden').map(r=>`<div class="item">${esc(r.posts.body)}<button class="light" data-hide="${r.posts.id}">پنهان کردن</button></div>`),'گزارشی نیست.')}
 <h3>تیکت‌ها</h3>${list(tk.map(t=>`<form class="item" id="t${t.id}">${esc(t.body)}<textarea name="answer" required placeholder="پاسخ"></textarea><button>ثبت پاسخ</button></form>`),'تیکت بازی نیست.')}
 <h3>کاربران (${us.length.toLocaleString('fa-IR')})</h3>${us.map(u=>`<div class="item">${esc(u.display_name||'بدون نام')}${del.some(d=>d.user_id===u.id)?' <b>(درخواست حذف دارد)</b>':''}<br><small>${u.id}</small></div>`).join('')}`);
 on('[data-m]',b=>edit(b.dataset.m));
 on('[data-hide]',async b=>{await q(db.from('posts').update({status:'hidden'}).eq('id',b.dataset.hide));await views.admin()});
 const add=(id,table,fn=v=>v)=>form(id,async v=>{await q(db.from(table).insert(fn(v)));say('ثبت شد.');await views.admin()});
 add('slj','slots',dated);add('ev','events',dated);add('ex','experts');
 tk.forEach(t=>form('t'+t.id,async v=>{await q(db.from('tickets').update(v).eq('id',t.id));await views.admin()}));
 main.querySelector('#up').onchange=async e=>{const f=e.target.files[0];if(!f)return;say('در حال آپلود…');const path=Date.now()+'.'+f.name.split('.').pop().replace(/\W/g,'');
  const{error}=await db.storage.from('media').upload(path,f);if(error)return say('آپلود ناموفق: '+error.message);say('آپلود شد. نشانی را در ویرایش مطلب بگذارید.');main.querySelector('#url').textContent=db.storage.from('media').getPublicUrl(path).data.publicUrl}};
