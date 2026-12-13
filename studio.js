const sections = {
  home:['house','Home'],clients:['users-round','Clients'],calendar:['calendar-days','Calendar'],tasks:['list-todo','Tasks'],
  forms:['file-question-mark','Forms'],process:['workflow','Process'],finance:['wallet-cards','Finance'],
  documents:['files','Documents'],library:['library-big','Library'],artifacts:['app-window','Artifacts'],
  boards:['layout-grid','Boards'],canvas:['panels-top-left','Canvas'],settings:['settings','Settings']
};
const workLinks = ['documents','library','artifacts','boards','canvas'];
const primaryLinks = ['home','clients','calendar','tasks','forms','process','finance'];
const collectionInfo = {
  documents:['New document','Save a document title and a PDF, Figma or other web link.'],
  library:['Add reference','Keep studio files and reference links together.'],
  artifacts:['New artifact','Collect links to prototypes, sites and reusable tools.'],
  boards:['New board','Collect notes and a reference link for a visual direction.'],
  canvas:['New canvas','Create a private direction with notes and a reference link.']
};
const workshop = ['What should this project achieve?','Who are you designing for?','What must the first deliverable include?'];
const limits = {free:1,team:10,white:40};
const currency = new Intl.NumberFormat('en-ZA',{style:'currency',currency:'ZAR'});
const today = () => new Date();
const dayFormatter = new Intl.DateTimeFormat('en-ZA',{weekday:'short',day:'numeric',month:'short'});
const monthFormatter = new Intl.DateTimeFormat('en-ZA',{month:'long',year:'numeric'});
const dateKey = date=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
const shiftDay = (date, days)=>new Date(date.getFullYear(),date.getMonth(),date.getDate()+days);
const uid = () => crypto.randomUUID?.() ?? String(Date.now())+Math.random().toString(36).slice(2);
const sampleClientIds = new Set(['bloom','ramp']);

export function normalizeStudio(state){
  state.plan=Object.hasOwn(limits,state.plan)?state.plan:'free';
  state.clients=Array.isArray(state.clients)?state.clients:[];
  for(const client of state.clients){
    if(sampleClientIds.has(client.id)) client.sample=true;
  }
  state.records ??={};
  for(const key of ['tasks','calendar','forms','process','finance',...workLinks]) state.records[key] ??=[];
  state.activity ??=[];
  return state;
}
export const activeClients = state=>state.clients.filter(client=>!client.sample&&!client.archived);
export const canAddClient = state=>activeClients(state).length<limits[state.plan];

export function createStudio({getState,save,edit,escapeText:esc,button,project,home,openRoom,withLatest,selectClient}){
  const state=()=>getState();
  let menu=false,workOpen=false,showArchived=false,filter='All',calendarMode='Week',anchor=today(),formTab='Questions',activeForm=null;
  const icon = name=>'<svg class="studio-glyph" aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><use href="/media/studio-icons.svg#'+name+'"></use></svg>';
  const route = name=>name==='home'?'#studio':'#studio/'+name;
  const section = ()=>{const name=location.hash.split('/')[1]; return Object.hasOwn(sections,name)?name:'home';};
  const nav = names=>names.map(name=>'<a href="'+route(name)+'" '+(section()===name?'aria-current="page"':'')+'>'+icon(sections[name][0])+sections[name][1]+'</a>').join('');
  const action = (label,name,style='secondary')=>button(label,'st-'+name,style);
  const dataButton = (label,name,id)=>'<button class="secondary" data-action="st-'+name+'" data-id="'+esc(id)+'">'+label+'</button>';
  const field = (label,name,attributes='required maxlength="100"',value='')=>'<label>'+label+'<input name="'+name+'" '+attributes+' value="'+esc(value)+'"></label>';
  const memo = (label,name,value='')=>'<label>'+label+'<textarea name="'+name+'" rows="4" maxlength="4000">'+esc(value)+'</textarea></label>';
  const select = (label,name,choices)=>'<label>'+label+'<select name="'+name+'">'+choices.map(value=>'<option>'+esc(value)+'</option>').join('')+'</select></label>';
  const records = key=>state().records[key];
  let canvasId=null;
  const addEvent = text=>{state().activity.unshift(text);state().activity=state().activity.slice(0,20);};
  const addRecord = (key,record,event)=>{records(key).unshift({id:uid(),...record});addEvent(event);save();};
  const empty = (title,copy)=>'<div class="studio-empty"><h3>'+title+'</h3><p>'+copy+'</p></div>';
  const pending = status=>'<p class="studio-small">'+status+'</p>';
  const clientOptions = ()=>['Studio',...activeClients(state()).map(client=>client.name)];
  const clientLimit = ()=>limits[state().plan];
  const count = ()=>activeClients(state()).length;
  const limitText = ()=>count()+' of '+clientLimit()+' active clients';
  const limitDialog = ()=>edit('Client limit reached','<p>'+esc(limitText())+'. Archive an active client to free a slot. Paid upgrades are pending billing.</p>','View clients',()=>go('clients'));
  function go(name){
    menu=false;
    location.hash=route(name).slice(1);
    save(false);
  }
  function addClient(){
    if(!canAddClient(state())) return limitDialog();
    edit('Add a client',field('Company name','name')+field('Contact email','email','type="email" maxlength="254"')+
      field('Project name','project')+select('Process','process',['Standard',...records('process').map(x=>x.title)]),'Create client',
      data=>withLatest(()=>{
        if(!canAddClient(state())){limitDialog();return;}
        const process=records('process').find(item=>item.title===data.process);
        const client={id:uid(),name:data.name,email:data.email,project:data.project,phase:0,review:null,steps:process?.phases};
        state().clients.push(client);state().selected=client.id;
        addEvent('Added '+client.name);
        save();
        go('clients');
      }));
  }
  function archive(id){
    const existing=state().clients.find(client=>client.id===id&&!client.sample);
    if(!existing) return;
    const restore=existing.archived;
    if(restore&&!canAddClient(state())) return limitDialog();
    edit(restore?'Restore client':'Archive client','<p>'+esc(existing.name)+(restore?' will use one active client slot.':' will keep its project and review history in the archive.')+'</p>',restore?'Restore':'Archive',
      ()=>withLatest(()=>{
        const client=state().clients.find(item=>item.id===id&&!item.sample);
        if(!client||Boolean(client.archived)!==Boolean(restore)) return;
        if(restore&&!canAddClient(state())){limitDialog();return;}
        client.archived=!restore;
        if(client.archived&&state().selected===client.id) state().selected=state().clients.find(item=>!item.archived)?.id||null;
        addEvent((restore?'Restored ':'Archived ')+client.name);save();
      }));
  }
  function clientList(){
    const items=state().clients.filter(client=>!client.sample&&Boolean(client.archived)===showArchived);
    const examples=state().clients.filter(client=>client.sample);
    const rows=items.map(client=>'<div class="studio-list-row"><div><strong>'+esc(client.name)+'</strong><br><span class="muted">'+esc(client.project)+'</span></div><div class="actions">'+
      (showArchived?'':dataButton('Open project','choose-client',client.id))+dataButton(showArchived?'Restore':'Archive','archive-client',client.id)+'</div></div>').join('');
    return '<div class="studio-toolbar"><div><h1>Clients</h1>'+pending(limitText())+'</div><div class="actions">'+action(showArchived?'Show active':'Show archived','archive-toggle')+'</div></div>'+
      (rows?'<div class="studio-list">'+rows+'</div>':empty(showArchived?'No archived clients':'Add your first client',showArchived?'Archived clients will appear here.':'Set up a client and their first project together.'))+
      (!showArchived&&examples.length?'<h2 style="margin-top:20px">Sample projects</h2><div class="studio-list">'+examples.map(client=>'<div class="studio-list-row"><strong>'+esc(client.name)+'</strong>'+dataButton('Open sample','choose-client',client.id)+'</div>').join('')+'</div>':'');
  }
  function homePage(){
    const check=[['Add a client',count()>0,'clients'],['Schedule an event',records('calendar').length>0,'calendar'],['Create a task',records('tasks').length>0,'tasks'],['Save a workflow',records('process').length>0,'process']];
    return '<p class="studio-small">'+dayFormatter.format(today())+'</p><h1>'+esc(state().name)+' workspace</h1><p class="muted">'+esc(limitText())+' · '+state().clients.filter(c=>!c.archived&&c.review?.status==='Awaiting review').length+' reviews waiting</p>'+
      '<div class="studio-sections"><div>'+project()+'</div><aside class="card"><h2>Getting started</h2><div class="studio-list">'+check.map(([label,done,key])=>'<div class="studio-list-row"><a href="'+route(key)+'">'+label+'</a><span aria-label="'+(done?'Completed':'Incomplete')+'">'+icon(done?'circle-check':'circle-dashed')+'</span></div>').join('')+'</div></aside></div>';
  }
  function taskPage(){
    const values=records('tasks').filter(task=>filter==='All'||task.status===filter);
    return '<div class="studio-toolbar"><h1>Tasks</h1><div class="actions">'+['All','To do','Doing','Done'].map(x=>dataButton(x+(x===filter?' ✓':''),'task-filter',x)).join('')+'</div></div>'+
      (values.length?'<div class="studio-list">'+values.map(task=>'<div class="studio-list-row"><div><strong>'+esc(task.title)+'</strong><br><span class="muted">'+esc(task.client)+' · '+esc(task.due||'No due date')+'</span></div><div class="actions">'+dataButton(task.status,'task-edit',task.id)+dataButton(task.status==='Done'?'Reopen':'Done','task-toggle',task.id)+'</div></div>').join('')+'</div>':empty('No tasks in this view','Add work for your studio or a client.'));
  }
  function taskForm(task){
    edit(task?'Edit task':'New task',field('Task','title',undefined,task?.title)+select('Client','client',task?[...new Set([task.client,...clientOptions()])]:clientOptions())+
      field('Due date','due','type="date"',task?.due)+select('Status','status',task?[...new Set([task.status,'To do','Doing','Done'])]:['To do','Doing','Done'])+memo('Notes','notes',task?.notes),task?'Save task':'Create task',
      data=>{if(task){Object.assign(task,data);save();}else addRecord('tasks',data,'Added task '+data.title);});
  }
  function calendarPage(){
    const month=calendarMode==='Month';
    const start=month?new Date(anchor.getFullYear(),anchor.getMonth(),1):anchor;
    const monday=shiftDay(start,-((start.getDay()+6)%7));
    const days=Array.from({length:month?42:7},(_,i)=>shiftDay(monday,i));
    return '<div class="studio-toolbar"><div><h1>Calendar</h1><span class="muted">'+monthFormatter.format(anchor)+'</span></div><div class="actions">'+dataButton('Previous','cal-shift','-1')+action('Today','cal-today')+dataButton('Next','cal-shift','1')+['Week','Month','Timeline'].map(mode=>dataButton(mode+(mode===calendarMode?' ✓':''),'cal-mode',mode)).join('')+'</div></div>'+
      (calendarMode==='Timeline'?timeline(): '<div class="studio-calendar">'+days.map(day=>'<button class="studio-day '+(month&&day.getMonth()!==anchor.getMonth()?'is-outside':'')+'" data-action="st-event" data-id="'+dateKey(day)+'" aria-label="Add event on '+dayFormatter.format(day)+'"><span>'+dayFormatter.format(day)+'</span>'+records('calendar').filter(entry=>entry.date===dateKey(day)).map(entry=>'<span class="event-label">'+esc(entry.time?entry.time+' ':'')+esc(entry.title)+'</span>').join('')+'</button>').join('')+'</div>');
  }
  function timeline(){
    const items=[...records('calendar')].sort((a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time));
    return items.length?'<div class="studio-list">'+items.map(event=>'<div class="studio-list-row"><div><strong>'+esc(event.title)+'</strong><br><span class="muted">'+esc(event.client)+' · '+esc(event.type)+'</span></div><span>'+esc(event.date)+' '+esc(event.time)+'</span></div>').join('')+'</div>':empty('No events scheduled','Add a call, deadline or milestone.');
  }
  function eventForm(day){
    edit('Add event',field('Event name','title')+select('Type','type',['Call','Deadline','Milestone'])+select('Client','client',clientOptions())+
      field('Date','date','type="date" required',day||dateKey(anchor))+field('Time','time','type="time"'),'Add event',
      data=>{const parts=data.date.split('-').map(Number);anchor=new Date(parts[0],parts[1]-1,parts[2]);addRecord('calendar',data,'Scheduled '+data.title);});
  }
  function formsPage(){
    const selected=records('forms').find(item=>item.id===activeForm);
    if(!selected){
      return '<h1>Forms</h1>'+(records('forms').length?'<div class="studio-list">'+records('forms').map(item=>'<div class="studio-list-row"><div><strong>'+esc(item.title)+'</strong><br><span class="muted">'+item.questions.length+' questions</span></div>'+dataButton('Open form','form-open',item.id)+'</div>').join('')+'</div>':empty('Start with a question','Create a blank form or use the discovery workshop. Use sample responses in this preview.'));
    }
    const navigation='<div class="studio-toolbar"><div><p class="studio-small">'+action('All forms','form-list')+'</p><h1>'+esc(selected.title)+'</h1></div><div class="actions">'+['Questions','Preview','Answers'].map(tab=>dataButton(tab+(tab===formTab?' ✓':''),'form-tab',tab)).join('')+'</div></div>';
    if(formTab==='Answers') return navigation+(selected.answers.length?'<div class="studio-list">'+selected.answers.map((answer,index)=>'<div class="studio-list-row"><div><strong>Response '+(selected.answers.length-index)+'</strong>'+answer.map(pair=>'<p><b>'+esc(pair.question)+'</b><br><span class="muted">'+esc(pair.value||'—')+'</span></p>').join('')+'</div></div>').join('')+'</div>':empty('No responses yet','Use Preview to submit a sample response in this browser.'));
    if(formTab==='Preview') return navigation+'<form class="card" data-st-form="response">'+(selected.questions.length?selected.questions.map((q,i)=>memo(esc(q),'q'+i)).join('')+'<button class="primary">Save sample response</button>':'<p>Add a question before previewing this form.</p>')+'</form>';
    return navigation+'<div class="studio-list">'+selected.questions.map((q,i)=>'<div class="studio-list-row"><span>'+esc(q)+'</span>'+dataButton('Edit question','form-edit',String(i))+'</div>').join('')+'</div><p style="margin-top:12px">'+action('Add a question','form-question')+'</p>';
  }
  function formCreate(){
    edit('New form',field('Form name','title')+select('Start with','template',['Blank','Discovery workshop']),'Create form',data=>{
      const item={id:uid(),title:data.title,questions:data.template==='Blank'?[]:[...workshop],answers:[]};
      records('forms').unshift(item);activeForm=item.id;formTab='Questions';addEvent('Created '+item.title);save();
    });
  }
  function formQuestion(index){
    const item=records('forms').find(form=>form.id===activeForm);
    if(!item) return;
    edit(index===null?'Add question':'Edit question',field('Question','question','required maxlength="250"',item.questions[index]),'Save question',data=>{
      if(index===null) item.questions.push(data.question);
      else item.questions[index]=data.question;
      save();
    });
  }
  function processPage(){
    const examples=[{title:'Standard project',phases:['Discover','Define','Design','Deliver']},...records('process')];
    return '<h1>Process</h1>'+pending('Use a workflow when you set up a client. Existing projects keep their own phases.')+'<div class="studio-list">'+examples.map(item=>'<div class="studio-list-row"><div><strong>'+esc(item.title)+'</strong><div class="studio-tags">'+item.phases.map(p=>'<span>'+esc(p)+'</span>').join('')+'</div></div></div>').join('')+'</div>';
  }
  function processCreate(){
    edit('New process',field('Process name','title')+field('Phases, comma separated','phases','required maxlength="350"'),'Save process',data=>{
      const phases=data.phases.split(',').map(part=>part.trim()).filter(Boolean).slice(0,10);
      if(!phases.length||data.title==='Standard'||records('process').some(item=>item.title===data.title)){
        edit('Check your process','<p>Give the process a unique name and at least one phase.</p>','Try again',processCreate);return;
      }
      addRecord('process',{title:data.title,phases},'Created process '+data.title);
    });
  }
  function safeLink(value){
    try{const url=new URL(value);return ['http:','https:'].includes(url.protocol)?url.href:'';}
    catch{return '';}
  }
  function collectionPage(key){
    const [label,description]=collectionInfo[key];
    const list=records(key);
    if(key==='canvas'){const selected=list.find(item=>item.id===canvasId);if(selected) return canvasPage(selected);}
    return '<h1>'+sections[key][1]+'</h1>'+pending(description)+(list.length?'<div class="studio-list">'+list.map(item=>'<div class="studio-list-row"><div><strong>'+esc(item.title)+'</strong>'+(item.notes?'<div class="muted studio-record-text">'+esc(item.notes)+'</div>':'')+'</div>'+(key==='canvas'?dataButton('Open canvas','canvas-open',item.id):(safeLink(item.url)?'<a href="'+esc(safeLink(item.url))+'" target="_blank" rel="noopener noreferrer">Open link</a>':''))+'</div>').join('')+'</div>':empty('Nothing saved here yet',description)+'<p style="margin-top:12px">'+action(label,'create-entry')+'</p>');
  }
  function collectionCreate(key){
    const [title,description]=collectionInfo[key];
    edit(title,'<p class="muted">'+description+'</p>'+field('Title','title')+field('Web link','url','type="url" maxlength="2000"')+memo('Notes','notes'),'Save',
      data=>{if(data.url&&!safeLink(data.url)){edit('Check the web link','<p>Enter an HTTP or HTTPS link.</p>','Try again',()=>collectionCreate(key));return;}addRecord(key,data,'Saved '+data.title);});
  }
  function canvasPage(canvas){
    return '<div class="studio-toolbar"><div>'+action('All canvases','canvas-close')+'<h1>'+esc(canvas.title)+'</h1></div>'+action('Add sticky note','canvas-note','primary')+'</div>'+
      (canvas.notes?'<p class="muted studio-record-text">'+esc(canvas.notes)+'</p>':'')+
      (safeLink(canvas.url)?'<p><a href="'+esc(safeLink(canvas.url))+'" target="_blank" rel="noopener noreferrer">Open reference</a></p>':'')+
      '<div class="studio-canvas" aria-label="Canvas notes">'+(canvas.stickies??[]).map(note=>'<button type="button" class="canvas-note" data-action="st-canvas-note-edit" data-id="'+esc(note.id)+'" style="--x:'+Number(note.x)+'%;--y:'+Number(note.y)+'%">'+esc(note.text)+'</button>').join('')+'</div>';
  }
  function canvasNote(id){
    const canvas=records('canvas').find(item=>item.id===canvasId);
    if(!canvas) return;
    canvas.stickies ??=[];
    const note=canvas.stickies.find(item=>item.id===id);
    const position=canvas.stickies.length;
    edit(note?'Edit sticky note':'Add sticky note',field('Note','text','required maxlength="220"',note?.text)+
      field('Horizontal position (%)','x','type="number" min="0" max="75" step="1" required',note?.x??(5+position*13)%64)+
      field('Vertical position (%)','y','type="number" min="0" max="75" step="1" required',note?.y??(8+position*9)%65),'Save note',data=>{
        const values={text:data.text,x:Number(data.x),y:Number(data.y)};
        if(note) Object.assign(note,values);
        else canvas.stickies.push({id:uid(),...values});
        save();
      });
  }
  function financePage(){
    const entries=records('finance');
    const outstanding=entries.reduce((sum,e)=>sum+(e.status==='Open'?Number(e.amount):0),0);
    return '<h1>Finance</h1>'+pending('Track amounts manually in this browser. Online payments are pending.')+'<div class="studio-toolbar"><strong>Open · '+currency.format(outstanding)+'</strong></div>'+
      (entries.length?'<div class="studio-list">'+entries.map(e=>'<div class="studio-list-row"><div><strong>'+esc(e.title)+'</strong><br><span class="muted">'+esc(e.client)+' · '+esc(e.status)+'</span></div><div class="actions">'+currency.format(Number(e.amount))+dataButton(e.status==='Paid'?'Reopen entry':'Record as paid','finance-toggle',e.id)+'</div></div>').join('')+'</div>':empty('No finance entries','Add a manual entry to track what a client owes.'));
  }
  function settingsPage(){
    return '<h1>Workspace settings</h1><div class="card"><h2>'+esc(state().name)+'</h2><p class="muted">'+esc(limitText())+' · '+esc({free:'Free',team:'Team',white:'White Label'}[state().plan])+'</p><div class="actions">'+action('Rename workspace','rename')+'<a class="site-secondary" href="#billing">Compare plans</a></div></div>';
  }
  function searchDialog(){
    edit('Search workspace','<label>Search<input id="studio-search" type="search" placeholder="Clients, tasks and files" autocomplete="off"></label><div id="studio-search-results" class="studio-search-results" aria-live="polite"></div>','Close',()=>{});
    const input=document.querySelector('#studio-search'),result=document.querySelector('#studio-search-results');
    function draw(){
      const query=input.value.trim().toLowerCase();
      if(!query){result.innerHTML='<p class="muted">Type to search your workspace.</p>';return;}
      const items=[...state().clients.filter(client=>!client.archived).map(client=>[client.name,'clients']),...Object.entries(state().records).flatMap(([key,list])=>list.map(item=>[item.title,key]))];
      const matching=items.filter(([title])=>title.toLowerCase().includes(query)).slice(0,12);
      result.innerHTML=matching.length?matching.map(([title,key])=>'<a data-st-search href="'+route(key)+'">'+esc(title)+' <small class="muted">· '+sections[key][1]+'</small></a>').join(''):'<p class="muted">No matching records.</p>';
    }
    input.addEventListener('input',draw);draw();input.focus();
    result.addEventListener('click',event=>{if(event.target.closest('[data-st-search]'))document.querySelector('#editor').close();});
  }
  function toggleMenu(){
    const shell=document.querySelector('.studio-shell');
    if(!shell) return;
    menu=!menu;
    shell.dataset.menu=String(menu);
    const trigger=shell.querySelector('.studio-header .studio-mobile-nav');
    trigger.setAttribute('aria-expanded',String(menu));
    if(menu) shell.querySelector('.studio-side a').focus();
    else trigger.focus();
  }
  const handlers={
    'add-client':addClient,
    'archive-client':archive,
    'archive-toggle':()=>{showArchived=!showArchived;save(false);},
    'choose-client':id=>{selectClient(id);go('home');},
    'task-filter':id=>{filter=id;save(false);},
    'task-toggle':id=>{const item=records('tasks').find(x=>x.id===id);if(item){item.status=item.status==='Done'?'To do':'Done';save();}},
    'task-edit':id=>taskForm(records('tasks').find(x=>x.id===id)),
    'new-task':()=>taskForm(),
    'cal-mode':id=>{calendarMode=id;save(false);},
    'cal-today':()=>{anchor=today();save(false);},
    'cal-shift':id=>{const step=Number(id);anchor=calendarMode==='Month'?new Date(anchor.getFullYear(),anchor.getMonth()+step,1):shiftDay(anchor,step*7);save(false);},
    event:id=>eventForm(id),
    'new-form':formCreate,
    'form-open':id=>{activeForm=id;formTab='Questions';save(false);},
    'form-list':()=>{activeForm=null;save(false);},
    'form-tab':id=>{formTab=id;save(false);},
    'form-question':()=>formQuestion(null),
    'form-edit':id=>formQuestion(Number(id)),
    'create-entry':()=>collectionCreate(section()),
    'canvas-open':id=>{canvasId=id;save(false);},
    'canvas-close':()=>{canvasId=null;save(false);},
    'canvas-note':()=>canvasNote(),
    'canvas-note-edit':canvasNote,
    'new-process':processCreate,
    'finance-new':()=>edit('New manual entry',field('Description','title')+select('Client','client',clientOptions())+field('Amount in rand','amount','type="number" min="0.01" max="100000000" step="0.01" required'),'Add entry',data=>addRecord('finance',{...data,status:'Open'},'Added finance entry '+data.title)),
    'finance-toggle':id=>{const item=records('finance').find(x=>x.id===id);if(item){item.status=item.status==='Paid'?'Open':'Paid';save();}},
    rename:()=>edit('Rename workspace',field('Workspace name','name',undefined,state().name),'Save name',data=>{state().name=data.name;save();}),
    activity:()=>edit('Workspace activity',state().activity.length?'<ul>'+state().activity.map(text=>'<li>'+esc(text)+'</li>').join('')+'</ul>':'<p>No recent studio activity.</p>','Close',()=>{}),
    search:searchDialog,
    menu:toggleMenu,
    site:home,
    room:openRoom
  };
  const pages={home:homePage,clients:clientList,tasks:taskPage,calendar:calendarPage,forms:formsPage,process:processPage,finance:financePage,settings:settingsPage};
  const primary={home:['Add client','add-client'],clients:['Add client','add-client'],tasks:['New task','new-task'],calendar:['Add event','event'],forms:['New form','new-form'],process:['New process','new-process'],finance:['Add entry','finance-new']};
  function render(){
    const key=section(), [mark,title]=sections[key];
    const mainAction=primary[key]??(collectionInfo[key]?[collectionInfo[key][0],'create-entry']:null);
    const currentPage=pages[key]?pages[key]():collectionPage(key);
    return '<div class="studio-shell" data-menu="'+menu+'"><aside class="studio-rail" aria-label="Workspace shortcuts"><button data-action="st-site" aria-label="Multi homepage"><span class="mark"></span></button><button data-action="st-add-client" aria-label="Quick add client">'+icon('plus')+'</button><button class="rail-end" data-action="st-activity" aria-label="Workspace activity">'+icon('timer')+'</button></aside>'+
      '<aside class="studio-side"><div class="side-caption"><strong>'+esc(state().name)+'</strong><div class="side-actions"><button class="studio-icon" data-action="st-search" aria-label="Search workspace">'+icon('search')+'</button><button class="studio-icon studio-mobile-nav" data-action="st-menu" aria-label="Close workspace menu">'+icon('x')+'</button></div></div>'+
      '<nav aria-label="Workspace navigation">'+nav(primaryLinks)+'<details data-st-work '+(workOpen||workLinks.includes(key)?'open':'')+'><summary>'+icon('columns-3')+'Work</summary><div class="child-links">'+nav(workLinks)+'</div></details></nav>'+
      '<div class="side-lower"><button class="side-link" data-action="st-room">'+icon('message-circle')+'Client room preview</button>'+nav(['settings'])+'<a href="#billing">'+icon('credit-card')+'Plans & usage</a><p class="studio-small" style="margin:9px">'+esc(limitText())+' · Browser preview</p></div></aside>'+
      '<div class="studio-main"><div class="studio-header"><div><button class="studio-icon studio-mobile-nav" data-action="st-menu" aria-label="Toggle workspace navigation" aria-expanded="'+menu+'">'+icon('menu')+'</button>'+icon(mark)+'<strong>'+title+'</strong></div><div>'+ (mainAction?action(mainAction[0],mainAction[1],'primary'):'')+'</div></div><div class="studio-body">'+currentPage+'</div></div></div>';
  }
  function submit(event){
    if(event.target.dataset.stForm!=='response') return;
    event.preventDefault();
    const item=records('forms').find(form=>form.id===activeForm);
    if(!item) return;
    const input=new FormData(event.target);
    item.answers.unshift(item.questions.map((question,index)=>({question,value:String(input.get('q'+index)??'').trim()})));
    formTab='Answers';save();
  }
  function toggle(event){
    if(event.target.hasAttribute('data-st-work')&&event.target.isConnected) workOpen=event.target.open;
  }
  return {render,submit,toggle,closeMenu(){if(menu) toggleMenu();},closed(){menu=false;},handle(name,target){handlers[name]?.(target.dataset.id);}};
}
