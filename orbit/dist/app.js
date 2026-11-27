'use strict';
const $ = (selector, scope = document) => scope.querySelector(selector);
const shapes = {
 calendar:'<rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M7.5 3v5m9-5v5M4 11h16m-12 4h2"/>',
 wallet:'<path d="M20 8V6a2 2 0 0 0-2-2L5 6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h15V8H5"/><path d="M21 12h-5a2 2 0 0 0 0 4h5z"/>',
 book:'<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>',
 settings:'<path d="m10 3-.6 2.1-2 .9-2-.7-2 3.4L5 10v3l-1.6 1.5 2 3.5 2-.6 2 .9.6 2.2h4l.6-2.2 2-.9 2 .6 2-3.5L19 13v-3l1.6-1.3-2-3.4-2 .7-2-.9L14 3z"/><circle cx="12" cy="11.7" r="3"/>',
 sparkle:'<path d="m12 2 2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3z"/>',
 bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>', flame:'<path d="M13 3c1 5-3 6-2 10 2-1 3-3 4-5 4 4 5 7 3 10-3 5-11 4-13-1-2-6 4-9 5-12 0 3 1 4 1 4s2-2 2-6z"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>', trend:'<path d="M3 17l6-6 4 4 8-9m-6 0h6v6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>', left:'<path d="m14.5 5-7 7 7 7"/>',right:'<path d="m9.5 5 7 7-7 7"/>',
 check:'<path d="m5 12 4 4 10-10"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>', edit:'<path d="m4 16 11-11 4 4L8 20l-5 1zM13 7l4 4"/>',
 water:'<path d="M12 2c-2 4-7 9-7 13a7 7 0 0 0 14 0c0-4-5-9-7-13zM9 16c.4 1.2 1 2 3 2"/>',
 body:'<path d="m4 12 8 8m0-16 8 8M7 9l8 8m-6-3 5-5M2 14l8 8M14 2l8 8"/>',
 trophy:'<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v2c0 3 2 4 5 4m9-6h4v2c0 3-2 4-5 4M12 14v5m-5 2h10"/>',
 chart:'<path d="M4 20h17M7 16v-4m5 4V7m5 9V4"/>',repeat:'<path d="M4 11a7 7 0 0 1 12-5l3 2m0-5v5h-5m6 5a7 7 0 0 1-12 5l-3-2m0 5v-5h5"/>', pen:'<path d="m4 20 1-5L17 3l4 4L9 19zM14 6l4 4"/>', coin:'<circle cx="12" cy="12" r="9"/><path d="M8 8h8m-8 3h8m-7-3c5 0 6 6 0 6l5 4"/>', heart:'<path d="M12 20 4 12C-1 5 8 1 12 7c4-6 13-2 8 5z"/>'
};
const icon = k => '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">'+(shapes[k] || shapes.sparkle)+'</svg>';
function esc(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function key(date=new Date()){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');}
const dateOf=s=>new Date(s+'T12:00:00');
const fmt=(d,opt)=>dateOf(d).toLocaleDateString('en-US',opt);
function shift(d,n){let v=dateOf(d);v.setDate(v.getDate()+n);return key(v);}
function monthMove(d,n){let v=dateOf(d.slice(0,7)+'-01');v.setMonth(v.getMonth()+n);return key(v).slice(0,7);}
const nice=d=>fmt(d,{month:'short',day:'numeric',year:'numeric'});
const monthName=m=>fmt(m+'-01',{month:'long',year:'numeric'});
const uid=()=>crypto.randomUUID?.() || Date.now().toString(36)+Math.random().toString(36).slice(2);
const STORE='orbit-personal-planner-v1';
const formerDefaults = [
 { id: 'starter0', name: 'Read a little', desc: '10 pages', symbol: 'book' },
 { id: 'starter1', name: 'Stay hydrated', desc: 'Drink a glass of water', symbol: 'water' },
 { id: 'starter2', name: 'Move your body', desc: 'Take a walk or stretch', symbol: 'body' }
];
function loadState() {
 const raw = localStorage.getItem(STORE);
 const state = raw ? JSON.parse(raw) : {habits: [], logs: {}, tx: [], journal: [], currency: 'INR'};
 if (!Array.isArray(state.habits) || !state.logs || !Array.isArray(state.tx) || !Array.isArray(state.journal)) throw Error('Invalid planner data');
 if (!state.userDefinedHabits) {
   const used = new Set(Object.values(state.logs).flat());
   state.habits = state.habits.filter(h => {
     const former = formerDefaults.find(item => item.id === h.id);
     return !former || used.has(h.id) || !h.daily || Object.keys(former).some(k => h[k] !== former[k]);
   });
   state.userDefinedHabits = true;
   localStorage.setItem(STORE, JSON.stringify(state));
 }
 return state;
}
let db;try{db=loadState()}catch(err){document.querySelector('main').textContent=(err instanceof SyntaxError||err?.message==='Invalid planner data')?'Orbit couldn’t read your saved planner data. It has been left untouched in this browser’s storage.':'Orbit needs access to browser storage to open your planner. Check your browser’s site data settings and reload.';throw Error('Planner storage unavailable');}
function save(){try{localStorage.setItem(STORE,JSON.stringify(db));return true;}catch{try{db=loadState();}catch{}toast('Could not save. Your browser storage may be full.');render();return false;}}
const pages={habits:['Habit Tracker','calendar'],budget:['Budget Tracker','wallet'],journal:['Journal','book']};
let tab=pages[location.hash.slice(1)]?location.hash.slice(1):'habits',month=key().slice(0,7),day=null,period=key().slice(0,7);
let txQuery='',txType='all',txMonth='all',txOrder='new',journalQuery='',journalMonth='all',promptIndex=0,opening=false;
const prompts=['What made you happy today?','What are you grateful for today?','What did you accomplish today?','What would you like to improve tomorrow?','What could you have done differently?'];
function notifyText(s){$('#toast').textContent=s;}
let toastTimer;function toast(s){clearTimeout(toastTimer);notifyText(s);$('#toast').classList.add('show');toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2400);}
function forDay(d){return db.habits.filter(h=>h.daily?h.start<=d:h.start===d);}
function daily(d){const habits=forDay(d),n=habits.filter(h=>db.logs[d]?.includes(h.id)).length,total=habits.length;return {n,total,pct:total?Math.round(100*n/total):0,points:10*n+(n&&n===total?25:0)};}
function dayCount(a,b){return Math.round((Date.parse(b+'T12:00Z')-Date.parse(a+'T12:00Z'))/86400000)+1;}
function stats(){
 const now=key(),active=Object.keys(db.logs).filter(d=>d<=now&&daily(d).n).sort();
 let points=0,run=0,best=0,prev='',current=0,bonuses={};
 for(const d of active){run=prev&&shift(prev,1)===d?run+1:1;best=Math.max(best,run);const bonus=run%7===0?50:0;bonuses[d]=bonus;points+=daily(d).points+bonus;prev=d;}
 if(prev===now||prev===shift(now,-1))current=run;
 function rate(from,to){if(from>to)return 0;let slots=0,done=0;for(const h of db.habits){if(h.start>to)continue;if(h.daily)slots+=dayCount(h.start>from?h.start:from,to);else if(h.start>=from)slots++;}for(const d of active){if(d>=from&&d<=to)done+=daily(d).n;}return slots?Math.round(done*100/slots):0;}
 return {points,best,current,bonuses,overall:rate('0001-01-01',now),week:rate(shift(now,-((dateOf(now).getDay()+6)%7)),now),monthly:rate(now.slice(0,7)+'-01',now)};
}
function btn(action,label,ic='',cls='ghost',val=''){return '<button class="btn '+cls+'" data-act="'+action+'" data-val="'+esc(val)+'">'+(ic?icon(ic):'')+esc(label)+'</button>';}
function ib(action,label,ic,val=''){return '<button class="iconbtn" data-act="'+action+'" data-val="'+esc(val)+'" aria-label="'+esc(label)+'" title="'+esc(label)+'">'+icon(ic)+'</button>';}
function metric(label, value, unit, ic, id = '') {
 return '<div class="metric"><small>'+label+'</small><strong><b '+(id?'id="'+id+'"':'')+'>'+esc(value)+'</b><span>'+esc(unit)+'</span></strong></div>';
}
const masthead = {
 habits: {title:'Habit tracker', action:'newHabit', words:['Add','habit'], jump:'View calendar'},
 budget: {title:'Budget tracker', action:'newTx', words:['Add','transaction'], jump:'View ledger'},
 journal:{title:'Digital journal', action:'newEntry', words:['New','entry'], jump:'View entries'}
};
function hero() {
 const page = masthead[tab];
 const today = key();
 return `<section class="hero" aria-label="Orbit personal planner">
   <div class="hero-art" aria-hidden="true"></div>
   <div class="hero-grid" aria-hidden="true"></div>
   <div class="issue-date"><span>${fmt(today,{weekday:'long'})}</span><time datetime="${today}">${fmt(today,{day:'numeric',month:'long',year:'numeric'})}</time></div>
   <img class="wordmark" src="wordmark.svg" alt="Orbit">
   <button class="disc${page.words.some(w=>w.length>7)?' long':''}" data-act="${page.action}"><span>${page.words[0]}<br>${page.words[1]}</span><span class="disc-plus" aria-hidden="true">+</span></button>
   <div class="hero-foot"><h1>${page.title}</h1><button class="jump" data-act="workspace"><span class="jump-mark" aria-hidden="true">↓</span>${page.jump}</button></div>
 </section>`;
}
function empty(ic,title,copy){return '<div class="empty">'+icon(ic)+'<strong>'+esc(title)+'</strong><p>'+esc(copy)+'</p></div>';}
function calendar(){const first=month+'-01',offset=(dateOf(first).getDay()+6)%7,start=shift(first,-offset),next=monthMove(first,1)+'-01',cells=Math.ceil((dayCount(first,shift(next,-1))+offset)/7)*7;
 let html=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(w=>'<div class="weekday">'+w+'</div>').join('');
 for(let i=0;i<cells;i++){const d=shift(start,i),v=daily(d),adj=d.slice(0,7)!==month,today=d===key();html+='<button class="datecell '+(adj?'adj ':'')+(today?'today':'')+'" data-act="date" data-val="'+d+'" aria-label="'+nice(d)+(today?', today':'')+', '+v.pct+' percent complete" title="'+v.n+' of '+v.total+' completed"><span>'+Number(d.slice(-2))+'</span>'+(v.n?'<span class="pct">'+v.pct+'%</span>':'')+(v.total?'<span class="daytrack"><i style="width:'+v.pct+'%"></i></span>':'')+'</button>';}
 return '<section class="panel" id="monthPanel"'+(day?' inert aria-hidden="true"':'')+'><div class="head"><div><p class="folio">Monthly calendar</p><h2>'+monthName(month)+'</h2></div><div class="monthbar">'+ib('prev','Previous month','left')+btn('today','Today','','ghost small')+ib('next','Next month','right')+'</div></div><div class="calendar">'+html+'</div><div class="calfoot"><span><i class="dot"></i>Today</span><span><i class="dot line"></i>Daily progress</span></div></section>';}
function showSymbol(h){return Object.hasOwn(shapes,h.symbol)?icon(h.symbol):esc(h.symbol);}
function taskRow(h,d,edit=false){const done=!!db.logs[d]?.includes(h.id),index=db.habits.indexOf(h)%3;return '<div class="task '+(done?'done':'')+'"><span class="habiticon pastel'+index+'">'+showSymbol(h)+'</span><div class="taskbody"><div class="taskname">'+esc(h.name)+'</div><p class="sub">'+esc(h.desc||(h.daily?'Daily habit':'One-time habit'))+'</p></div>'+(edit?ib('editHabit','Edit '+h.name,'edit',h.id):'')+'<button class="check '+(done?'on':'')+'" data-act="toggle" data-val="'+esc(h.id)+'" data-date="'+d+'" aria-label="'+(done?'Uncheck ':'Complete ')+esc(h.name)+'" aria-pressed="'+done+'" '+(d>key()?'disabled title="Available on this date"':'')+'>'+(done?icon('check'):'')+'</button></div>';}
function progress(v){return '<div class="progress" role="progressbar" aria-label="Daily habit completion" aria-valuenow="'+v+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+v+'%"></i></div>';}
function dailyPanel(s){const v=daily(day);return '<section class="panel" id="dayPanel"><div class="between daytop">'+btn('back','Calendar','left','')+btn('newHabit','Add habit','plus','ghost small')+'</div><div class="kicker">'+fmt(day,{weekday:'long',year:'numeric'})+'</div><h2 class="daytitle">'+fmt(day,{month:'long'})+' <span class="day-number">'+Number(day.slice(-2))+'</span></h2><p class="sub">'+v.n+' of '+v.total+' habits complete · '+(v.points+(s.bonuses[day]||0))+' points earned</p><div class="dayprogress"><div class="between"><span class="muted">Daily progress</span><b class="ringpct">'+v.pct+'%</b></div>'+progress(v.pct)+'</div>'+forDay(day).map(h=>taskRow(h,day,true)).join('')+(v.total?'':empty('calendar','No habits for this day','Use Add habit to plan one.'))+'</section>';}
function statline(label,val,ic){return '<div class="statsline"><span class="row">'+(ic?icon(ic):'')+esc(label)+'</span><b>'+esc(val)+'</b></div>';}
function habits() {
 const s=stats(), v=daily(key());
 const list = forDay(key()).slice(0,4).map(h=>taskRow(h,key())).join('');
 const todayContent=v.total
   ? list+'<button class="footlink" data-act="openToday">Open today’s plan</button>'
   : '<p class="empty-note">No habits planned for today.</p>'+btn('addToday',db.habits.length?'Add a habit':'Add your first habit','plus','paper');
 return `<div class="layout habit-layout">
   <div class="calendar-stage${day?' day-open':''}">${calendar()}${day?dailyPanel(s):''}</div>
   <aside class="stack">
     <section class="panel agenda"><div class="head compact"><div><p class="folio">${fmt(key(),{weekday:'long',month:'short',day:'numeric'})}</p><h2>Today’s habits</h2></div></div>${todayContent}</section>
     <section class="panel summary"><h2>Progress</h2>${statline('This week',s.week+'%')}${statline('This month',s.monthly+'%')}${statline('Best streak',s.best+' days')}</section>
   </aside>
 </div><section class="metrics" aria-label="Habit statistics">
   ${metric('Total points',s.points,'pts','bolt','points')}${metric('Current streak',s.current,s.current===1?'day':'days')}${metric('Completed today',v.n,'/ '+v.total)}${metric('Completion rate',s.overall,'%')}
 </section>`;
}
const cash=c=>new Intl.NumberFormat(db.currency==='INR'?'en-IN':'en-US',{style:'currency',currency:db.currency,minimumFractionDigits:c%100?2:0}).format(c/100);
function totals(tx){return tx.reduce((sum,t)=>{sum[t.type]+=t.cents;return sum;},{income:0,expense:0});}
function opts(values,selected){return values.map(([v,l])=>'<option value="'+esc(v)+'" '+(selected===v?'selected':'')+'>'+esc(l)+'</option>').join('');}
function monthOptions(records,selected){const months=[...new Set([...records.map(r=>r.date.slice(0,7)),key().slice(0,7),...(selected!=='all'?[selected]:[])])].sort().reverse();return opts([['all','All months'],...months.map(m=>[m,monthName(m)])],selected);}
function historyRows(){const list=db.tx.filter(t=>(txMonth==='all'||t.date.startsWith(txMonth))&&(txType==='all'||t.type===txType)&&[t.note,t.cat,t.date,cash(t.cents)].join(' ').toLowerCase().includes(txQuery.toLowerCase())).sort((a,b)=>(txOrder==='new'?-1:1)*a.date.localeCompare(b.date));return list.length?list.map(t=>'<div class="task"><span class="habiticon '+(t.type==='income'?'':'pastel2')+'">'+icon(t.type==='income'?'wallet':'coin')+'</span><div class="taskbody"><div class="taskname">'+esc(t.note||t.cat||'Transaction')+'</div><p class="sub">'+(t.type==='income'?'Received':'Sent')+' · '+esc(t.cat||'Uncategorized')+' · '+nice(t.date)+'</p></div><b class="txamt '+t.type+'">'+(t.type==='income'?'+':'−')+esc(cash(t.cents))+'</b>'+ib('editTx','Edit transaction','edit',t.id)+'</div>').join(''):empty('wallet',db.tx.length?'No matching transactions':'No transactions yet',db.tx.length?'Try a different search or filter.':'Add money received or spent to see your history.');}
function chartLine(label,value,max,pink=false){return '<div class="between sub"><span>'+esc(label)+'</span><b>'+esc(cash(value))+'</b></div><div class="chartbar '+(pink?'pink':'')+'"><i style="width:'+(max?100*value/max:0)+'%"></i></div>';}
function insights(){const chosen=db.tx.filter(t=>t.date.startsWith(period)),sum=totals(chosen),cats=new Map;chosen.filter(t=>t.type==='expense').forEach(t=>cats.set(t.cat||'Uncategorized',(cats.get(t.cat||'Uncategorized')||0)+t.cents));const max=Math.max(sum.income,sum.expense);return '<div class="head"><h2>Monthly insights</h2></div><label class="muted">Month<input aria-label="Insights month" id="period" type="month" value="'+esc(period)+'" style="margin:6px 0 16px"></label>'+chartLine('Income',sum.income,max)+chartLine('Expenses',sum.expense,max,true)+statline('Net savings',cash(sum.income-sum.expense),'wallet')+'<h3 style="margin:20px 0 9px">Spending by category</h3>'+([...cats].sort((a,b)=>b[1]-a[1]).map(([l,v])=>chartLine(l,v,sum.expense,true)).join('')||'<p class="sub">No expenses recorded this month.</p>');}
function budget(){const sum=totals(db.tx);return '<div class="metrics three">'+metric('Money received',cash(sum.income),'','wallet')+metric('Money spent',cash(sum.expense),'','coin')+metric('Current balance',cash(sum.income-sum.expense),'','chart')+'</div><div class="layout"><section class="panel"><div class="head"><h2>Transaction history</h2></div><div class="filters"><input aria-label="Search transactions" id="txQuery" type="search" placeholder="Search transactions" value="'+esc(txQuery)+'"><select aria-label="Transaction type" id="txType">'+opts([['all','All types'],['income','Income'],['expense','Expense']],txType)+'</select></div><div class="filters"><select aria-label="Transaction month" id="txMonth">'+monthOptions(db.tx,txMonth)+'</select><select aria-label="Sort transactions" id="txOrder">'+opts([['new','Newest first'],['old','Oldest first']],txOrder)+'</select></div><div id="txRows">'+historyRows()+'</div></section><aside class="panel" id="insights">'+insights()+'</aside></div>';}
function entryCards(){const list=db.journal.filter(e=>(journalMonth==='all'||e.date.startsWith(journalMonth))&&[e.title,e.body,e.tags,e.mood,e.date].join(' ').toLowerCase().includes(journalQuery.toLowerCase())).sort((a,b)=>b.date.localeCompare(a.date)||b.created-a.created);return list.length?list.map(e=>'<button class="entry" data-act="editEntry" data-val="'+esc(e.id)+'"><div class="between"><span class="muted">'+nice(e.date)+'</span><span>'+esc(e.mood)+'</span></div><h3>'+esc(e.title)+'</h3><p class="muted">'+esc(e.body)+'</p>'+(e.tags.length?'<div class="tags">'+e.tags.map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div>':'')+'</button>').join(''):empty('book',db.journal.length?'No matching entries':'No entries yet',db.journal.length?'Try another month or search term.':'Write your first entry and revisit it here.');}
function journal(){const dates=[...new Set(db.journal.map(e=>e.date.slice(0,7)))].sort().reverse();return '<div class="layout journal-layout"><section class="panel"><div class="head"><div><h2>Journal entries</h2><p class="sub">'+fmt(key(),{weekday:'long',month:'long',day:'numeric',year:'numeric'})+'</p></div><span class="badge">'+db.journal.length+' '+(db.journal.length===1?'entry':'entries')+'</span></div><div class="filters"><input type="search" id="journalQuery" aria-label="Search journal entries" placeholder="Search entries or tags" value="'+esc(journalQuery)+'"><select id="journalMonth" aria-label="Journal month">'+monthOptions(db.journal,journalMonth)+'</select></div><div class="entries" id="entries">'+entryCards()+'</div></section><aside class="stack"><section class="panel"><div class="between"><h2 class="section-title">Writing prompt</h2>'+ib('nextPrompt','Another writing prompt','repeat')+'</div><p class="prompt">'+prompts[promptIndex]+'</p>'+btn('promptEntry','Write a reflection','pen','ghost small')+'</section><section class="panel"><h2 class="section-title">Timeline</h2><div class="timeline">'+(dates.length?dates.map(m=>'<button data-act="timeline" data-val="'+m+'">'+monthName(m)+'</button>').join(''):'<p class="sub">Your writing months will appear here.</p>')+'</div></section></aside></div>';}
let renderedTab = null;
function render() {
 const sectionChanged = renderedTab !== tab;
 if (sectionChanged) {
   const firstVisit = renderedTab === null;
   const names = {habits:'Habits', budget:'Budget', journal:'Journal'};
   $('#nav').innerHTML = Object.keys(pages).map(k => `<a href="#${k}" class="tab ${k===tab?'active':''}" ${k===tab?'aria-current="page"':''}>${names[k]}</a>`).join('');
   $('#main').innerHTML = hero()+'<div id="workspace" class="workspace"></div>';
   if (!reduce()) $('#main').className = firstVisit ? 'intro' : 'section-change';
   renderedTab = tab;
 }
 const area = $('#workspace');
 area.innerHTML = tab==='habits' ? habits() : tab==='budget' ? budget() : journal();
 if (sectionChanged && !reduce()) {
   area.animate?.([{opacity:.3,transform:'translateY(12px)'},{opacity:1,transform:'none'}],
     {duration:360,easing:'cubic-bezier(.18,.78,.25,1)'});
 }
}
function changeMonth(nextMonth) {
 if (nextMonth === month) return;
 const direction = nextMonth > month ? 1 : -1;
 month = nextMonth;
 render();
 if (!reduce()) $('.calendar')?.animate?.([
   {opacity:.25, transform:`translateX(${direction*16}px) scale(.985)`},
   {opacity:1, transform:'none'}
 ], {duration:290, easing:'cubic-bezier(.2,.8,.2,1)'});
}
function reduce(){return matchMedia('(prefers-reduced-motion: reduce)').matches;}
function celebrate(big){if(reduce())return;const wrap=$('#confetti');for(let i=0;i<(big?42:9);i++){let n=document.createElement('i');n.style.left=(big?20+Math.random()*60:47+Math.random()*6)+'%';n.style.background=['#d5aff9','#e2dce9','#b7baf4','#efa1d1'][i%4];n.style.setProperty('--drift',(Math.random()*230-115)+'px');n.style.animationDelay=Math.random()*.15+'s';wrap.append(n);setTimeout(()=>n.remove(),1400);}}
let countAnimation;
function countUp(from,to){cancelAnimationFrame(countAnimation);const el=$('#points');if(!el||reduce()||from===to)return;const start=performance.now();function tick(t){const p=Math.min(1,(t-start)/370);el.textContent=Math.round(from+(to-from)*(1-(1-p)**3));if(p<1)countAnimation=requestAnimationFrame(tick);}countAnimation=requestAnimationFrame(tick);}
function toggle(id,d){if(d>key()||!forDay(d).some(h=>h.id===id))return;const old=stats().points;const set=new Set(db.logs[d]||[]),adding=!set.has(id);adding?set.add(id):set.delete(id);if(set.size)db.logs[d]=[...set];else delete db.logs[d];if(!save())return;const s=stats(),v=daily(d);render();countUp(old,s.points);if(adding){celebrate(v.n===v.total);toast((v.n===v.total?'Day complete! ':'Habit complete. ')+'+'+(s.points-old)+' points'+(s.bonuses[d]?' · Streak reward':''));}else toast('Completion updated');}
function focusPlanControl(control) {
 if (!control?.isConnected) return;
 control.focus({preventScroll:true});
 const bounds = control.getBoundingClientRect();
 if (bounds.bottom < 0 || bounds.top > innerHeight) {
   control.scrollIntoView({block:'nearest',behavior:reduce()?'instant':'smooth'});
 }
}

async function zoom(selected, back=false) {
 const stage = $('.calendar-stage');
 const grid = $('#monthPanel',stage || document);
 if (!stage || !grid || opening || !selected) return;
 const selector = `[data-act="date"][data-val="${selected}"]`;
 const cell = grid.querySelector(selector);
 let detail = $('#dayPanel',stage);
 if (!back && day === selected) {
   focusPlanControl(detail?.querySelector('[data-act="back"]'));
   return;
 }
 // Sidebar navigation can open a day that isn't on the displayed calendar.
 if (!back && (day || !cell)) {
   month = selected.slice(0,7);
   day = selected;
   render();
   focusPlanControl($('#dayPanel [data-act="back"]'));
   return;
 }
 if (back && !detail) return;
 opening = true;
 const animations = [];
 try {
   if (!back) {
     day = selected;
     stage.insertAdjacentHTML('beforeend',dailyPanel(stats()));
     detail = $('#dayPanel',stage);
   }
   grid.inert = true;
   detail.inert = true;
   grid.removeAttribute('aria-hidden');
   stage.classList.add('in-motion');
   if (!reduce() && cell && typeof detail.animate === 'function') {
     const surface = detail.getBoundingClientRect();
     const tile = cell.getBoundingClientRect();
     const x = tile.left - surface.left;
     const y = tile.top - surface.top;
     const crop = `inset(${y}px ${Math.max(0,surface.width-x-tile.width)}px ${Math.max(0,surface.height-y-tile.height)}px ${x}px round 4px)`;
     const timing = {duration:back?300:370, easing:'cubic-bezier(.32,0,.2,1)', direction:back?'reverse':'normal', fill:'both'};
     grid.style.transformOrigin = `${x+tile.width/2}px ${y+tile.height/2}px`;
     // Both layers share a clock. The calendar stays visible behind the expanding day.
     animations.push(grid.animate([
       {transform:'scale(1)',opacity:1},
       {transform:'scale(1.09)',opacity:.42}
     ],timing));
     animations.push(detail.animate([
       {clipPath:crop,backgroundColor:'#362a39'},
       {clipPath:'inset(0px 0px 0px 0px round 0px)',backgroundColor:'#151316'}
     ],timing));
     await Promise.allSettled(animations.map(animation=>animation.finished));
   }
 } finally {
   if (back) day = null;
   stage.classList.toggle('day-open',!back);
   stage.classList.remove('in-motion');
   grid.inert = !back;
   if (!back) grid.setAttribute('aria-hidden','true');
   if (back) detail?.remove();
   else if (detail) detail.inert = false;
   animations.forEach(animation=>animation.cancel());
   grid.style.transformOrigin = '';
   opening = false;
   if (stage.isConnected) focusPlanControl(back?cell:detail?.querySelector('[data-act="back"]'));
   else if (tab === 'habits') render();
 }
}
const modal=$('#modal');let closeTimer;
function popup(title,body){clearTimeout(closeTimer);modal.classList.remove('closing');modal.innerHTML='<div class="head"><h2 id="dialogTitle">'+esc(title)+'</h2>'+ib('close','Close dialog','x')+'</div>'+body;modal.setAttribute('aria-labelledby','dialogTitle');if(!modal.open)modal.showModal();(modal.querySelector('[autofocus]')||modal.querySelector('input,textarea,select'))?.focus();}
function closeModal(){if(!modal.open)return;modal.classList.add('closing');clearTimeout(closeTimer);closeTimer=setTimeout(()=>{modal.close();modal.classList.remove('closing');},reduce()?0:140);}
function foot(id,del,label='Save'){return '<div class="formfooter">'+(id?btn(del,'Delete','','danger',id):'')+btn('close','Cancel','','ghost')+'<button type="submit" class="btn primary">'+esc(label)+'</button></div>';}
function habitForm(id,dateOverride){const h=db.habits.find(h=>h.id===id),d=dateOverride||day||key();popup(h?'Edit habit':'New habit','<form class="form" id="habitForm" data-id="'+esc(id||'')+'"><label>Habit name<input name="name" required maxlength="90" autofocus placeholder="Name your habit" value="'+esc(h?.name)+'"></label><label>Description (optional)<textarea rows="2" name="desc" maxlength="500" placeholder="Add a small detail">'+esc(h?.desc)+'</textarea></label><label>Icon or emoji<input name="symbol" value="'+esc(h?.symbol||'○')+'" required maxlength="20"></label><div class="chips">'+['✨','📖','💧','🌱','🏃','🧘','🎯','🌙'].map(e=>'<button type="button" data-act="pickSymbol" data-val="'+e+'">'+e+'</button>').join('')+'</div><label>Start date<input type="date" name="start" required value="'+esc(h?.start||d)+'"></label><label class="inline"><input type="checkbox" name="daily" '+(!h||h.daily?'checked':'')+'>Repeat every day</label>'+foot(id,'deleteHabit',h?'Save changes':'Create habit')+'</form>');}
const categories=['Food','Shopping','Transport','Salary','Entertainment','Savings','Education','Health','Other'];
function txForm(id){const t=db.tx.find(t=>t.id===id);popup(t?'Edit transaction':'Add transaction','<form class="form" id="txForm" data-id="'+esc(id||'')+'"><div class="pair"><label>Amount ('+esc(db.currency)+')<input type="number" name="amount" step=".01" min=".01" max="9999999999.99" inputmode="decimal" required autofocus placeholder="0.00" value="'+(t?t.cents/100:'')+'"></label><label>Type<select name="type">'+opts([['expense','Sent (expense)'],['income','Received (income)']],t?.type||'expense')+'</select></label></div><label>Note or reason<input name="note" maxlength="160" placeholder="e.g. Weekly groceries" value="'+esc(t?.note)+'"></label><div class="pair"><label>Date<input name="date" type="date" value="'+esc(t?.date||key())+'" required></label><label>Category<select name="cat">'+opts([['','Uncategorized'],...categories.map(c=>[c,c])],t?.cat||'')+'</select></label></div>'+foot(id,'deleteTx',t?'Save changes':'Add transaction')+'</form>');}
function entryForm(id,usePrompt=false){const e=db.journal.find(e=>e.id===id);popup(e?'Journal entry':'New journal entry','<form class="form" id="entryForm" data-id="'+esc(id||'')+'"><label>Title<input name="title" maxlength="150" required autofocus placeholder="Give this day a title" value="'+esc(e?.title||(usePrompt?prompts[promptIndex]:''))+'"></label><div class="pair"><label>Date<input name="date" type="date" required value="'+esc(e?.date||key())+'"></label><label>Mood<select name="mood">'+opts([['','Choose mood'],['😊','😊 Happy'],['😌','😌 Calm'],['😐','😐 Neutral'],['😔','😔 Low'],['😍','😍 Inspired']],e?.mood||'')+'</select></label></div><label>Your entry<textarea name="body" class="journal-text" required placeholder="Start writing here…">'+esc(e?.body)+'</textarea></label><label>Tags (optional)<input name="tags" maxlength="200" placeholder="Gratitude, goals, ideas" value="'+esc(e?.tags?.join(', '))+'"></label>'+foot(id,'deleteEntry',e?'Save changes':'Save entry')+'</form>');}
function settings(){popup('Planner settings','<form id="settingsForm" class="form"><label>Display currency<select name="currency">'+opts([['INR','INR · Indian rupee'],['USD','USD · US dollar'],['EUR','EUR · Euro'],['GBP','GBP · British pound']],db.currency)+'</select></label><p class="storage">Changes the currency label across your ledger. Amounts stay the same.</p><p class="storage">Your planner is saved in this browser on this device.</p>'+foot('','','Save settings')+'</form>');}
function confirmDelete(kind,id){const text={habit:'This removes the habit and its completion records from every date. Points and streaks will update.',tx:'This transaction will be removed from your balance and spending history.',entry:'This entry will be permanently removed from your journal.'};const name={habit:'habit',tx:'transaction',entry:'entry'}[kind];popup('Delete '+name+'?','<p class="storage">'+text[kind]+'</p><div class="formfooter" style="margin-top:22px">'+btn('cancelDelete','Keep '+name,'','ghost',kind+'|'+id)+btn('confirmDelete','Delete '+name,'','primary',kind+'|'+id)+'</div>');}
function removeRecord(kind,id){if(kind==='habit'){db.habits=db.habits.filter(h=>h.id!==id);for(const [d,ids] of Object.entries(db.logs)){db.logs[d]=ids.filter(k=>k!==id);if(!db.logs[d].length)delete db.logs[d];}}else if(kind==='tx')db.tx=db.tx.filter(t=>t.id!==id);else db.journal=db.journal.filter(e=>e.id!==id);if(save()){closeModal();render();toast('Deleted');}}
const actions={prev:()=>changeMonth(monthMove(month,-1)),next:()=>changeMonth(monthMove(month,1)),today:()=>changeMonth(key().slice(0,7)),date:v=>zoom(v),openToday:()=>zoom(key()),back:()=>zoom(day,true),newHabit:()=>habitForm(),editHabit:id=>habitForm(id),addToday:()=>habitForm(null,key()),workspace:()=>document.getElementById("workspace").scrollIntoView({behavior:reduce()?"instant":"smooth",block:"start"}),newTx:()=>txForm(),editTx:txForm,newEntry:()=>entryForm(),editEntry:entryForm,promptEntry:()=>entryForm('',true),toggle:(v,b)=>toggle(v,b.dataset.date),nextPrompt(){promptIndex=(promptIndex+1)%prompts.length;render();},timeline:v=>{journalMonth=v;render();},close:closeModal,pickSymbol:v=>{modal.querySelector('[name=symbol]').value=v;},deleteHabit:v=>confirmDelete('habit',v),deleteTx:v=>confirmDelete('tx',v),deleteEntry:v=>confirmDelete('entry',v),confirmDelete:v=>removeRecord(...v.split('|')),cancelDelete:v=>{const [k,id]=v.split('|');({habit:habitForm,tx:txForm,entry:entryForm})[k](id);}};
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(b){ev.preventDefault();actions[b.dataset.act]?.(b.dataset.val,b);}});
function upsert(list,row){const i=list.findIndex(x=>x.id===row.id);if(i<0)list.unshift(row);else list[i]=row;}
modal.addEventListener('submit',ev=>{ev.preventDefault();const f=ev.target,data=new FormData(f),get=k=>String(data.get(k)||'').trim(),id=f.dataset.id||uid();for(const el of f.querySelectorAll('input[required],textarea[required]')){if(!el.value.trim()){el.setCustomValidity('Enter a value.');el.reportValidity();return;}}
 if(f.id==='habitForm'){upsert(db.habits,{id,name:get('name'),desc:get('desc'),symbol:get('symbol'),start:get('start'),daily:data.has('daily')});}
 else if(f.id==='txForm'){const cents=Math.round(Number(get('amount'))*100);if(!Number.isSafeInteger(cents)||cents<=0)return;upsert(db.tx,{id,cents,note:get('note'),cat:get('cat'),type:get('type'),date:get('date')});if(!f.dataset.id){txMonth='all';txType='all';txQuery='';period=get('date').slice(0,7);}}
 else if(f.id==='entryForm'){const created=db.journal.find(e=>e.id===id)?.created||Date.now();upsert(db.journal,{id,created,title:get('title'),body:get('body'),mood:get('mood'),date:get('date'),tags:[...new Set(get('tags').split(',').map(t=>t.trim()).filter(Boolean))]});if(!f.dataset.id){journalQuery='';journalMonth='all';}}
 else if(f.id==='settingsForm')db.currency=get('currency');
 if(save()){closeModal();render();toast('Saved');}});
modal.addEventListener('input',e=>e.target.setCustomValidity?.(''));
modal.addEventListener('cancel',e=>{e.preventDefault();closeModal();});
modal.addEventListener('click',e=>{if(e.target!==modal)return;const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal();});
document.addEventListener('input',e=>{if(e.target.id==='txQuery'){txQuery=e.target.value;$('#txRows').innerHTML=historyRows();}if(e.target.id==='journalQuery'){journalQuery=e.target.value;$('#entries').innerHTML=entryCards();}});
document.addEventListener('change',e=>{const val=e.target.value;switch(e.target.id){case 'txMonth':txMonth=val;break;case 'txType':txType=val;break;case 'txOrder':txOrder=val;break;case 'journalMonth':journalMonth=val;$('#entries').innerHTML=entryCards();return;case 'period':if(val){period=val;$('#insights').innerHTML=insights();}return;default:return;}$('#txRows').innerHTML=historyRows();});
window.addEventListener('hashchange',()=>{const next=pages[location.hash.slice(1)]?location.hash.slice(1):'habits';if(next!==tab)day=null;tab=next;render();});window.addEventListener('storage',e=>{if(e.key===STORE){try{db=loadState();}catch{return;}render();}});
$('#settings').innerHTML='<span>Settings</span>'+icon('settings');$('#settings').onclick=settings;render();
