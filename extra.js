const when=d=>new Date(d).toLocaleString('fa-IR',{dateStyle:'medium',timeStyle:'short'});
const states={requested:'در انتظار تأیید',confirmed:'تأییدشده',done:'انجام‌شده',cancelled:'لغوشده'};

views.services=async()=>{const sv=await q(db.from('services').select('*')),open=await q(db.rpc('open_slots')),mine=await q(db.from('appointments').select('*, slots(starts_at, services(title))').eq('user_id',user.id));
 page(`<h3>خدمات خانواده</h3>${list(sv.map(s=>`<div class="item"><b>${esc(s.title)}</b><br>${esc(s.description)}${open.filter(o=>o.service_id===s.id).map(o=>`<button class="light" data-book="${o.id}">${when(o.starts_at)}</button>`).join('')||'<br><small>فعلاً زمان خالی ندارد.</small>'}</div>`),'هنوز خدمتی ثبت نشده است.')}
 <h3>درخواست‌های من</h3>${list(mine.map(a=>`<div class="item">${esc(a.slots.services.title)}، ${when(a.slots.starts_at)}<br><small>${states[a.status]}</small>${a.status==='requested'?`<button class="light" data-cancel="${a.id}">لغو</button>`:''}</div>`),'درخواستی ندارید.')}`);
 on('[data-book]',async b=>{if(!confirm('این زمان رزرو شود؟'))return;await q(db.from('appointments').insert({slot_id:b.dataset.book}));await views.services()});
 on('[data-cancel]',async b=>{await q(db.from('appointments').update({status:'cancelled'}).eq('id',b.dataset.cancel));await views.services()})};

const baseHome=views.home;
views.home=async()=>{await baseHome();const n=await q(db.from('notices').select('*').order('created_at',{ascending:false}).limit(5)),saved=await q(db.from('bookmarks').select('content_items(title,body)')),p=await q(db.from('profiles').select('display_name').eq('id',user.id).single());
 main.insertAdjacentHTML('afterbegin',n.map(x=>`<div class="item">🔔 <b>${esc(x.title)}</b><br>${esc(x.body)}</div>`).join(''));
 main.insertAdjacentHTML('beforeend',`<h3>ذخیره‌شده‌ها</h3>${list(saved.filter(s=>s.content_items).map(s=>`<details class="item"><summary>${esc(s.content_items.title)}</summary>${esc(s.content_items.body)}</details>`),'موردی ذخیره نشده است.')}
 <h3>حساب من</h3><form id="p"><input name="display_name" value="${esc(p.display_name)}" placeholder="نام شما"><button>ذخیرهٔ نام</button></form><button class="light" id="del">درخواست حذف حساب و اطلاعات</button>`);
 form('p',async v=>{await q(db.from('profiles').update(v).eq('id',user.id));say('ذخیره شد.')});
 on('#del',async()=>{if(!confirm('درخواست حذف ثبت شود؟'))return;const{error}=await db.from('deletion_requests').insert({});say(error&&error.code!=='23505'?'ثبت نشد.':'درخواست ثبت شده است.')})};

const baseGuide=views.guide;
views.guide=async()=>{await baseGuide();const rows=await q(db.from('content_items').select('id').eq('status','published').order('created_at',{ascending:false})),saved=new Set((await q(db.from('bookmarks').select('content_id'))).map(b=>b.content_id));
 main.querySelectorAll('details').forEach((d,i)=>{const id=rows[i].id,b=document.createElement('button');b.className='light';const label=()=>b.textContent=saved.has(id)?'حذف از ذخیره‌ها':'ذخیره';label();
  b.onclick=async()=>{await q(saved.has(id)?db.from('bookmarks').delete().eq('content_id',id):db.from('bookmarks').insert({content_id:id}));saved.has(id)?saved.delete(id):saved.add(id);label()};d.append(b)})};

const baseLearn=views.learn;
views.learn=async()=>{await baseLearn();const lessons=(await q(db.from('courses').select('*, lessons(*)').eq('published',true))).flatMap(c=>c.lessons.sort((a,b)=>a.position-b.position)),done=new Set((await q(db.from('lesson_progress').select('lesson_id'))).map(x=>x.lesson_id));
 main.querySelectorAll('details').forEach((d,i)=>{const id=lessons[i].id,b=document.createElement('button');b.className='light';const label=()=>b.textContent=done.has(id)?'✓ خوانده شد':'علامت‌زدن به‌عنوان خوانده‌شده';label();
  b.onclick=async()=>{if(done.has(id))return;await q(db.from('lesson_progress').insert({lesson_id:id}));done.add(id);label()};d.append(b)})};

const baseAdmin=views.admin;
views.admin=async()=>{await baseAdmin();const sv=await q(db.from('services').select('*')),ap=await q(db.from('appointments').select('*, slots(starts_at, services(title))').eq('status','requested'));
 main.insertAdjacentHTML('beforeend',`<h3>درخواست‌های رزرو</h3>${list(ap.map(a=>`<div class="item">${esc(a.slots.services.title)}، ${when(a.slots.starts_at)}<button data-yes="${a.id}">تأیید</button></div>`),'موردی نیست.')}
 <h3>خدمت جدید</h3><form id="sv"><input name="title" required placeholder="عنوان"><input name="description" placeholder="توضیح"><button>ثبت خدمت</button></form>
 <h3>زمان خالی</h3><form id="sl"><select name="service_id" required>${sv.map(s=>`<option value="${s.id}">${esc(s.title)}</option>`).join('')}</select><input name="starts_at" type="datetime-local" required><button>ثبت زمان</button></form>
 <h3>اعلان جدید</h3><form id="nt"><input name="title" required placeholder="عنوان"><input name="body" placeholder="متن"><button>ارسال</button></form>`);
 const add=(id,table)=>form(id,async v=>{if(v.starts_at)v.starts_at=new Date(v.starts_at).toISOString();await q(db.from(table).insert(v));say('ثبت شد.');await views.admin()});
 add('sv','services');add('sl','slots');add('nt','notices');
 on('[data-yes]',async b=>{await q(db.from('appointments').update({status:'confirmed'}).eq('id',b.dataset.yes));await views.admin()})};
