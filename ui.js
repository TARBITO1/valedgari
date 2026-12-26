document.head.insertAdjacentHTML('beforeend',`<style>
body{padding:0 0 100px}header{position:sticky;top:0;background:#fff;z-index:5;padding:10px 16px;justify-content:space-between}header h3{margin:0;font-size:22px}header button{width:auto;background:none;color:#1c2526;font-size:22px;padding:0 8px;margin:0}
#msg{margin:0 16px}main{padding:0 12px}main:has(.chat){padding:0}
.search{border-radius:30px}.chips{display:flex;gap:4px;overflow-x:auto;border-radius:30px;box-shadow:0 1px 8px #0002;padding:4px;margin:4px 0 8px}
.chips button{width:auto;flex:none;background:none;color:#6b7778;padding:6px 16px;margin:0}.chips .on{background:#E3F2F0;color:#338D84}
.chat-row{display:flex;gap:12px;align-items:center;padding:8px 0;cursor:pointer}.chat-row .av{width:56px;height:56px}.chat-row div{flex:1;min-width:0;border-bottom:1px solid #edf0f0;padding-bottom:8px}
.chat-row b,.chat-row span.last{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.last{color:#6b7778;font-size:14px}.time{float:left;font-size:12px;color:#8a9596}
.fab{position:fixed;bottom:96px;left:max(16px,calc(50% - 284px));width:58px;height:58px;border-radius:50%;font-size:28px;box-shadow:0 3px 10px #0003}
nav button{display:flex;flex-direction:column;align-items:center;border-radius:24px;margin:0}nav[hidden]{display:none}nav svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.8}
.apps{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;text-align:center}.apps div,.set{cursor:pointer}.apps .av{margin:auto;border-radius:20px;width:64px;height:64px;font-size:28px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:2px}.tile{aspect-ratio:1;background:#E3F2F0;padding:8px;overflow:hidden;font-size:13px;cursor:pointer}
.set{display:flex;gap:12px;align-items:center;padding:12px;border-bottom:1px solid #edf0f0}
.chat{background:linear-gradient(160deg,#dcefe9,#f7efdc);min-height:calc(100vh - 130px);padding:12px;display:flex;flex-direction:column;justify-content:flex-end;gap:6px}
.bubble{background:#fff;border-radius:16px 16px 4px 16px;padding:8px 12px;max-width:85%;align-self:flex-end;white-space:pre-wrap}.bubble.me{align-self:flex-start;background:#d9f3ee;border-radius:16px 16px 16px 4px}
.bubble small{display:block;color:#8a9596}.bubble blockquote{margin:0;border-inline-start:3px solid #338D84;padding-inline-start:8px;font-size:13px;color:#338D84}
.composer{position:fixed;bottom:0;inset-inline:0;max-width:600px;margin:auto;background:#fff;padding:8px;display:flex;gap:8px;align-items:center}.composer textarea{margin:0;height:48px}.composer button{margin:0;width:auto;flex:none}
</style>`);
const head=document.querySelector('header');
const setHead=(title,back)=>{head.innerHTML=`<h3>${esc(title)}</h3>${back?'<button aria-label="بازگشت">←</button>':'<img src="logo.png" alt="">'}`;if(back)head.querySelector('button').onclick=()=>go(back)};
const icon=d=>`<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const tabs=[['chats','گفتگوها','M4 5h16v11H9l-5 4z'],['apps','برنامک‌ها','M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],['window','پنجره','M5 7h14v10H5zM7 3h10M7 21h10'],['settings','تنظیمات','M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2']];
const titles={chats:['والدگری'],apps:['برنامک‌ها'],window:['پنجره'],settings:['تنظیمات'],guide:['راهنمای تربیت','chats'],learn:['دوره‌ها','chats'],services:['خدمات خانواده','apps'],home:['خانواده و حساب من','settings'],admin:['پنل مدیریت','settings']};

go=function(name){tab=name;say('');setHead(...titles[name]);const top=titles[name][1]??name;nav.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t===top));page('<p>در حال دریافت…</p>');scrollTo(0,0);
 views[name]().catch(e=>{console.error(e);page('<button id="r">تلاش دوباره</button>');on('#r',async()=>go(tab))})};
nav.innerHTML=tabs.map(([t,l,d])=>`<button data-t="${t}">${icon(d)}${l}</button>`).join('');
nav.querySelectorAll('button').forEach(b=>b.onclick=()=>go(b.dataset.t));
// صفحهٔ آغاز برنامه
const firstGo=go;go=n=>firstGo(n==='home'&&!window.entered?(window.entered=true,'chats'):n);

const clock=d=>{if(!d)return'';const x=new Date(d);return x.toDateString()===new Date().toDateString()?x.toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'}):x.toLocaleDateString('fa-IR',{month:'short',day:'numeric'})};
const chatRow=r=>`<div class="chat-row" data-k="${r.kind}" data-id="${r.id??''}" data-title="${esc(r.title)}"><span class="av" style="background:${r.color||'#338D84'}">${esc(r.icon||r.title.replace('محتوای نمونه: ','')[0])}</span><div><small class="time">${clock(r.at)}</small><b>${esc(r.title)}</b><span class="last">${esc(r.last)}</span></div></div>`;
const last=async(t,filter)=>{let r=db.from(t).select('*');if(filter)r=r.eq(...filter);return(await q(r.order('created_at',{ascending:false}).limit(1)))[0]};

views.chats=async()=>{const groups=await q(db.from('communities').select('*')),posts=await q(db.from('posts').select('*').order('created_at',{ascending:false}).limit(100)),c=await last('content_items',['status','published']),n=await last('notices');
 const rows=[{kind:'channel',go:1,id:'guide',title:'راهنمای تربیت',icon:'📘',color:'#D9A64D',last:c?.title??'مطالب تربیتی برای هر سن',at:c?.created_at},
  {kind:'channel',id:'learn',title:'دوره‌های والدین',icon:'🎓',color:'#5b8def',last:'آموزش گام‌به‌گام'},
  {kind:'notice',id:'home',title:'اعلان‌ها',icon:'🔔',color:'#e0676b',last:n?.title??'اعلان تازه‌ای نیست',at:n?.created_at},
  ...groups.map(g=>{const p=posts.find(x=>x.community_id===g.id);return{kind:'group',id:g.id,title:g.title,last:p?.body??g.description,at:p?.created_at}})];
 page(`<input class="search" id="s" placeholder="🔍 جستجوی گفتگوها"><div class="chips">${[['','همه'],['group','گروه‌ها'],['channel','کانال‌ها'],['notice','اعلان‌ها']].map(([v,l],i)=>`<button class="${i?'':'on'}" data-f="${v}">${l}</button>`).join('')}</div>${rows.map(chatRow).join('')}<button class="fab" aria-label="پیام به پشتیبانی">+</button>`);
 let kind='';const filter=()=>main.querySelectorAll('.chat-row').forEach(r=>r.style.display=(!kind||r.dataset.k===kind)&&norm(r.textContent).includes(norm(main.querySelector('#s').value))?'':'none');
 main.querySelector('#s').oninput=filter;on('[data-f]',async b=>{kind=b.dataset.f;main.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('on',x===b));filter()});
 on('.chat-row',async r=>r.dataset.k==='group'?space(r.dataset.id,r.dataset.title):go(r.dataset.id));on('.fab',async()=>go('services'))};

views.apps=async()=>{page(`<div class="apps">${[['guide','📘','راهنما'],['learn','🎓','دوره‌ها'],['services','🗓️','مشاوره و رویداد'],['home','👨‍👩‍👧','خانواده']].map(([g,i,l])=>`<div data-go="${g}"><span class="av">${i}</span>${l}</div>`).join('')}</div>`);on('[data-go]',async d=>go(d.dataset.go))};
views.window=async()=>{const r=await q(db.from('content_items').select('*').eq('status','published').order('created_at',{ascending:false}));
 page(r.length?`<div class="grid">${r.map(x=>`<div class="tile">${/\.(jpg|jpeg|png|webp)$/i.test(x.media_url||'')?`<img src="${esc(x.media_url)}" alt="" style="width:100%">`:''}${esc(x.title)}</div>`).join('')}</div>`:'<p>هنوز مطلبی منتشر نشده است.</p>');on('.tile',async()=>go('guide'))};
views.settings=async()=>{const p=await q(db.from('profiles').select('*').eq('id',user.id).single());
 page(`<div style="text-align:center"><span class="av" style="margin:auto;width:90px;height:90px">${esc((p.display_name||'و')[0])}</span><h3>${esc(p.display_name||'کاربر والدگری')}</h3></div>${[['home','👨‍👩‍👧','خانواده، ذخیره‌ها و حساب من'],['services','💬','پشتیبانی و رزرو'],...(isAdmin?[['admin','🛠️','پنل مدیریت']]:[])].map(([g,i,l])=>`<div class="set" data-go="${g}"><span>${i}</span>${l}</div>`).join('')}<button class="light" id="out">خروج از حساب</button>`);
 on('[data-go]',async d=>go(d.dataset.go));on('#out',async()=>{await db.auth.signOut();location.reload()})};

space=async function(id,title='گروه'){tab='chats';say('');setHead(title,'chats');
 const mine=await q(db.from('community_memberships').select('role').eq('community_id',id).eq('user_id',user.id)),posts=await q(db.from('posts').select('*').eq('community_id',id).order('created_at'));
 page(`<div class="chat">${posts.map(p=>{const to=posts.find(x=>x.id===p.parent_id);return`<div class="bubble ${p.author_id===user.id?'me':''}">${to?`<blockquote>${esc(to.body.slice(0,60))}</blockquote>`:''}${esc(p.body)}<small>${clock(p.created_at)}${p.status==='pending'?' 🕓 در انتظار تأیید':''} · ${mine.length?`<a href="#" data-re="${p.id}">پاسخ</a> · `:''}<a href="#" data-rep="${p.id}">گزارش</a></small></div>`}).join('')||'<p style="text-align:center">هنوز پیامی نیست. اطلاعات شخصی فرزندتان را ننویسید.</p>'}</div>
 ${mine.length?'<form class="composer" id="f"><textarea name="body" required maxlength="4000" placeholder="پیام…"></textarea><button>ارسال</button></form>':'<div class="composer"><button id="join" style="flex:1">عضویت در گروه</button></div>'}`);
 nav.hidden=true;head.querySelector('button').onclick=()=>{nav.hidden=false;go('chats')};scrollTo(0,document.body.scrollHeight);let parent=null;
 if(mine.length)form('f',async v=>{await q(db.from('posts').insert({body:v.body,parent_id:parent,community_id:id,author_id:user.id}));await space(id,title);say('پیام پس از تأیید مدیر برای دیگران نمایش داده می‌شود.')});
 on('[data-re]',async a=>{parent=a.dataset.re;const t=main.querySelector('textarea');t.placeholder='پاسخ شما…';t.focus()});
 on('[data-rep]',async a=>{if(!confirm('گزارش شود؟'))return;await q(db.from('reports').insert({post_id:a.dataset.rep,reporter_id:user.id}));say('گزارش ثبت شد.')});
 on('#join',async()=>{await q(db.from('community_memberships').insert({community_id:id,user_id:user.id}));await space(id,title)})};
