const $=q=>document.querySelector(q),modal=$('dialog'),panel=$('article'),nav=$('nav'),menu=$('#menu');
function toggleMenu(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);menu.textContent=open?'Close':'Menu'}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));nav.onclick=()=>toggleMenu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggleMenu(false);menu.focus()}});
document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!e.target.closest('header'))toggleMenu(false)});
document.addEventListener('focusin',e=>{if(nav.classList.contains('open')&&!e.target.closest('header'))toggleMenu(false)});
matchMedia('(max-width:820px)').addEventListener('change',()=>toggleMenu(false));
if(document.body.classList.contains('index')){
 const routes=['home','business','enterprise','services','industries','tools','about','contact','privacy'];
 const forward=()=>{
  const slug=location.hash.slice(1).toLowerCase();
  if(routes.includes(slug))location.replace(slug+'.html'+location.search);
  else if(['support','ai','data','cloud','security','recovery','automation','software','home-it','web'].includes(slug))location.replace('services.html'+location.search+'#'+slug);
 };
 forward();window.addEventListener('hashchange',forward)
}
let photoURL,run=0;
function clearPhoto(){run++;if(photoURL)URL.revokeObjectURL(photoURL);photoURL=null}
modal.onclose=()=>{clearPhoto();panel.replaceChildren()};
function save(name,content){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function draw(title,body){panel.innerHTML='<h2 id=toolTitle tabindex=-1>'+title+'</h2>'+body;modal.scrollTop=0;if(modal.open)$('#toolTitle').focus({preventScroll:true})}
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{[drill,calc,photo,check][+b.dataset.tool]();modal.showModal();modal.scrollTop=0});
const drills=[
['The internet is down','A client is waiting. Nobody in the office can open the booking system.',
 ['Can you tell whether the whole office is affected?','Compare two devices and check your provider’s status using a separate connection.','Save the provider’s phone number and account reference offline.'],
 ['Can staff continue taking bookings?','Prepare an approved offline booking process with a named coordinator.','Practise the fallback with two pretend appointments.'],
 ['Who checks for duplicate bookings when service returns?','Assign one person to reconcile bookings before normal scheduling resumes.','Run a sample reconciliation and record the handoff.']],
['The booking form broke','Your website loads, but customers say their requests never arrive.',
 ['Can someone verify delivery end to end?','Send a labelled test with fictional details and check the receiving inbox or CRM.','Schedule a recurring test and assign an owner.'],
 ['Do customers have another way to reach you?','Display a working phone number beside the form and prepare an outage notice.','Test the alternative contact route from a mobile phone.'],
 ['Can you trace any missed requests?','Document where submissions are recorded and who reviews them for missed enquiries.','Compare test submissions against the inbox before reopening.']],
['The office laptop failed','Your primary laptop won’t start and a client presentation begins in an hour.',
 ['Can you access the presentation from another approved device?','Keep a current copy in the team’s approved shared workspace and test access.','Check that the latest version opens on a second approved device.'],
 ['Can a colleague take over the meeting?','Assign a backup host and share the agenda in advance.','Practise handing the meeting to the backup host.'],
 ['Is there a plan to replace the laptop?','Write down the device reference, support contact and replacement process.','Check how long a replacement takes and set a date to review the process.']]
];
function drill(){
 draw('Outage drill','<p>It’s Monday at 9 a.m. Choose an interruption and answer three questions to build a one-page plan.</p>'+drills.map(d=>'<button class=choice>'+d[0]+' →</button>').join(''));
 panel.querySelectorAll('.choice').forEach((b,k)=>b.onclick=()=>scenario(k,[]))
}
function scenario(k,answers){
 const [title,desc,...steps]=drills[k],n=answers.length;
 if(n===3){
 let tasks=steps.map(([q,fix,test],j)=>({q,answer:answers[j],task:answers[j]==='Yes'?test:fix})).sort((a,b)=>Number(a.answer==='Yes')-Number(b.answer==='Yes'));
 draw('Your outage plan','<div id=plan><b>DECRUX TECH / PRACTICE DRILL</b><h3>'+title+'</h3><p>'+desc+'</p><p>'+answers.filter(v=>v!=='Yes').length+' of 3 steps need a fallback or confirmation. Review these actions with your team.</p><ol>'+tasks.map(t=>'<li><b>'+t.answer.toUpperCase()+' · '+t.q+'</b><br>'+t.task+'</li>').join('')+'</ol><p>Lead ___________________ &nbsp; Review date __________</p></div><div class=pair><button class="action dark" id=save>Save plan ↓</button><button class=action id=print>Print / PDF</button><button class=action id=start>New drill</button></div>');
 $('#save').onclick=()=>save('Decrux-outage-plan.txt',$('#plan').innerText);$('#print').onclick=()=>window.print();$('#start').onclick=drill;return
 }
 draw(title,'<b>QUESTION '+(n+1)+' / 3</b><progress value="'+(n+1)+'" max=3></progress><p>'+desc+'</p><h3>'+steps[n][0]+'</h3>'+['Yes','No','Unsure'].map(v=>'<button class=choice>'+v+'</button>').join('')+'<button class=action id=back>← Back</button>');
 panel.querySelectorAll('.choice').forEach(b=>b.onclick=()=>scenario(k,[...answers,b.textContent]));
 $('#back').onclick=()=>n?scenario(k,answers.slice(0,-1)):drill();
}
const fmt=v=>v.toLocaleString('en-CA',{maximumFractionDigits:1});
function calc(){
 const fields=['Minutes per task','Tasks per week','Hourly cost ($)','Time saved (%)','Setup cost ($)','Monthly fee ($)'];
 draw('Time calculator','<p>Estimate a workflow’s potential value. Adjust the example below using your own costs in CAD.</p><form><div class=grid>'+fields.map((l,j)=>'<div><label for=f'+j+'>'+l+'</label><input id=f'+j+' type=number step=any min=0 max='+(j===3?100:1000000)+' required value='+[12,25,35,70,1500,40][j]+'></div>').join('')+'</div></form><div class=result aria-live=polite></div><small>Assumes 48 working weeks. Time value is an estimate of capacity freed up. Actual cash savings depend on how you use that time. Payback uses average monthly value after fees.</small><div class=pair><button class="action dark" id=save>Save estimate ↓</button><button id=reset class=action>Reset</button></div>');
 const form=$('form'),result=$('.result');
 function update(){
 const ok=form.checkValidity();$('#save').disabled=!ok;
 if(!ok){result.textContent='Enter non-negative values. Time saved must be between 0 and 100%.';return}
 let [m,n,c,p,s,f]=[...form.elements].map(el=>el.valueAsNumber),h=m*n*48*p/6000,g=h*c,net=g-12*f;
 result.innerHTML='<strong>'+fmt(h)+' hours back per year</strong>Annual time value  $'+fmt(g)+'<br>First-year value after costs  $'+fmt(net-s)+'<br>Setup payback  '+(net>0?(s?Math.ceil(12*s/net)+' months':'No setup cost'):'No positive monthly return');
 }
 form.oninput=update;form.onsubmit=e=>e.preventDefault();$('#reset').onclick=()=>{form.reset();update()};
 $('#save').onclick=()=>save('Decrux-estimate.txt','Decrux Tech • CAD • 48 working weeks\n'+fields.map((l,j)=>l+' = '+form.elements[j].value).join('\n')+'\n'+result.innerText+'\n'+$('article small').innerText);update()
}
function photo(){
 draw('Photo squeeze','<p>Choose one still JPEG, PNG or WebP. Your browser makes a smaller copy locally. Keep the original.</p><label for=file>Photo · up to 20 MB and 25 megapixels</label><input type=file id=file accept="image/jpeg,image/png,image/webp"><div class=grid><div><label for=edge>Longest edge</label><select id=edge><option>1600</option><option>800</option><option>1200</option><option>2400</option></select></div><div><label for=format>Output</label><select id=format><option value=webp>WebP</option><option value=jpeg>JPEG (white background)</option></select></div></div><label for=quality>Quality · <span id=q>80</span>%</label><input type=range id=quality min=20 max=98 value=80><div id=preview aria-live=polite></div>');
 async function compress(){
 clearPhoto();let token=run,box=$('#preview'),file=$('#file').files[0];$('#q').textContent=$('#quality').value;box.replaceChildren();if(!file)return;
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>20000000){box.textContent='Choose a JPEG, PNG or WebP up to 20 MB.';return}
 box.textContent='Preparing your copy…';
 try{
 const im=await createImageBitmap(file);if(token!==run){im.close();return}
 if(im.width*im.height>25000000){im.close();box.textContent='Choose a photo under 25 megapixels.';return}
 const c=document.createElement('canvas'),r=Math.min(1,$('#edge').value/Math.max(im.width,im.height)),type=$('#format').value;
 c.width=Math.max(1,Math.round(im.width*r));c.height=Math.max(1,Math.round(im.height*r));
 const ctx=c.getContext('2d');if(type==='jpeg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height)}
 ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,c.width,c.height);im.close();
 let blob=await new Promise(done=>c.toBlob(done,'image/'+type,$('#quality').value/100));if(token!==run)return;
 if(!blob||blob.type!=='image/'+type)throw Error();
 photoURL=URL.createObjectURL(blob);
 box.innerHTML='<div class=result>'+fmt(file.size/1000)+' KB → '+fmt(blob.size/1000)+' KB · '+c.width+' × '+c.height+'<br>'+(blob.size>=file.size?'Original is as small or smaller. Try lowering quality.':fmt((1-blob.size/file.size)*100)+'% smaller')+'</div><img alt="Converted preview"><a class="action dark">Download '+type.toUpperCase()+' ↓</a>';
 box.querySelector('img').src=photoURL;let link=box.querySelector('a');link.href=photoURL;link.download='decrux-photo.'+type;
 }catch{if(token===run)box.textContent='Conversion failed. Try another photo or select JPEG output.'}
 }
 panel.querySelectorAll('input,select').forEach(el=>el.onchange=compress);$('#quality').oninput=e=>$('#q').textContent=e.target.value;
}
$('.close').onclick=()=>modal.close();
if($('#audience')){
 const audience=$('#audience'),topic=$('#topic'),query=new URLSearchParams(location.search);
 function choose(field,value){if([...field.options].some(o=>o.value===value))field.value=value}
 choose(topic,query.get('topic'));
 choose(audience,query.get('audience')||(['software','cloud','data','ai'].includes(topic.value)?'enterprise':topic.value==='home-it'||topic.value==='checkup'?'home':'business'));
 function updateAudience(){
  const enterprise=audience.value==='enterprise',home=audience.value==='home';
  $('#teams').hidden=home;$('#project').hidden=!enterprise;
  $('#formTitle').textContent=enterprise?'Enterprise project brief':home?'Get personal tech help':'Request a consultation';
  $('#prompt').textContent=enterprise?'What outcome should the project deliver?':home?'What isn’t working?':'What’s slowing your team down?';
  $('#notes').placeholder=enterprise?'Current situation, expected result and a good time to talk.':home?'Device, symptoms and a good time to call.':'Tell us about the issue or project.';
  $('#invitation').textContent=enterprise?'Outline the work for a free 30-minute scoping call. Save a copy for your team or send the draft to Decrux.':'Start with a free 30-minute conversation. We’ll help you decide what to do next.';
  $('#message').textContent='Review and send the draft in your email app. A time is confirmed when we reply.'
 }
 audience.onchange=updateAudience;topic.onchange=updateAudience;updateAudience();
 function draft(){
  const lines=['Hi Decrux,','','I’d like to arrange a free 30-minute call.'];if($('#name').value.trim())lines.push('Name — '+$('#name').value.trim());if($('#email').value.trim())lines.push('Email — '+$('#email').value.trim());if($('#phone').value.trim())lines.push('Phone — '+$('#phone').value.trim());lines.push('For — '+audience.selectedOptions[0].textContent,'Service — '+topic.selectedOptions[0].textContent);
  if(!$('#teams').hidden)lines.push('People affected — '+$('#team').value);
  if(!$('#project').hidden)for(const [key,label] of [['target','Timing'],['constraints','Requirements']])if($('#'+key).value.trim())lines.push(label+' — '+$('#'+key).value.trim());
  lines.push('',$('#notes').value.trim());return lines.join('\n')
 }
 $('#brief').onclick=()=>{save('Decrux-request.txt',draft()+'\n\nContact Decrux Tech • info@decruxtech.com • 306 807 3430');$('#message').textContent='Your brief is ready to download. Nothing was sent.'};
 const START=Date.now();
 function openMail(){location.href='mailto:info@decruxtech.com?subject='+encodeURIComponent($('#formTitle').textContent+' — '+topic.selectedOptions[0].textContent)+'&body='+encodeURIComponent(draft());
 $('#message').textContent='If your mail app didn’t open, copy the request and email info@decruxtech.com.'}
 $('#mail').onclick=openMail;
 $('form').onsubmit=async e=>{
 e.preventDefault();
 const send=$('#send'),note=$('#message');
 if(!$('#name').value.trim()||!$('#email').checkValidity()||!$('#notes').value.trim()){note.textContent='Please add your name, a valid email and a short message.';return}
 send.disabled=true;note.textContent='Sending…';
 try{
  const r=await fetch('https://api.decruxtech.com/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:$('#name').value.trim(),email:$('#email').value.trim(),phone:$('#phone').value.trim(),audience:audience.value,topic:topic.value,team:$('#teams').hidden?'':$('#team').value,target:$('#project').hidden?'':$('#target').value.trim(),constraints:$('#project').hidden?'':$('#constraints').value.trim(),notes:$('#notes').value.trim(),website:$('#website').value,started:START})});
  const d=await r.json().catch(()=>({}));
  if(!r.ok||!d.ok)throw new Error(d.error||r.status);
  $('form').reset();updateAudience();note.textContent='Received — reference '+d.id+'. We’ll reply within one business day.';send.disabled=false;
 }catch(err){
  note.textContent='Sending failed. Use “Open email app” or copy the request and email info@decruxtech.com.';send.disabled=false;
 }
 };
 $('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(draft());$('#message').textContent='Copied. Paste into an email to info@decruxtech.com.'}
 catch{let field=document.createElement('textarea');field.value=draft();$('#message').replaceChildren('Select and copy the request below.',field);field.select()}
 }
}
if($('.directory')){
 const rows=[...document.querySelectorAll('.directory details')],filters=[...document.querySelectorAll('[data-filter]')];
 function filterBy(group){
  filters.forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===group));
  rows.forEach(r=>{
   r.hidden=group!=='all'&&!r.dataset.groups.split(' ').includes(group);
   if(r.hidden)r.open=false;
   const a=r.querySelector('a');
   if(!a.dataset.original)a.dataset.original=a.getAttribute('href');
   a.href=group==='all'?a.dataset.original:'contact.html?audience='+group+'&topic='+r.id;
  });
 }
 function openTarget(){
  const item=rows.find(r=>location.hash==='#'+r.id);
  if(item){if(item.hidden)filterBy('all');item.open=true;item.scrollIntoView({behavior:'instant',block:'start'})}
 }
 filters.forEach(b=>b.onclick=()=>{filterBy(b.dataset.filter);if(location.hash)history.replaceState(null,'',location.pathname+location.search)});
 window.addEventListener('hashchange',openTarget);openTarget();
}
const checks=[
 ['Could you restore a file from a recent backup?','Test a file recovery','Choose a non-sensitive file. Have your backup provider restore a copy and note how long it takes.'],
 ['Do your email and admin accounts require a second sign-in factor?','Review account protection','Ask your administrator for a list of accounts without multi-factor authentication and agree on a rollout plan.'],
 ['Has someone reviewed who still has administrator access?','Review administrator access','Compare privileged accounts against current staff and vendors. Ask each account owner to confirm their need.'],
 ['Do you have a current list of work devices and their owners?','List your devices','Record each device, assigned owner and support contact. Name a person to update the list when staff change.'],
 ['Can staff keep taking requests during an outage?','Rehearse an interruption','Run the outage drill with your team and assign one person to reconcile requests when service returns.']
];
function check(answers=[]){
 const n=answers.length;
 if(n<5){
 draw('IT checkup','<b>STEP '+(n+1)+' / 5</b><progress max=5 value='+(n+1)+'></progress><h3>'+checks[n][0]+'</h3><p>Choose the answer that fits your team today.</p>'+['Yes','No','Unsure'].map(s=>'<button class=choice>'+s+'</button>').join('')+(n?'<button class=action id=back>← Back</button>':''));
 panel.querySelectorAll('.choice').forEach(b=>b.onclick=()=>check([...answers,b.textContent]));
 if(n)$('#back').onclick=()=>check(answers.slice(0,-1));return
 }
 const todo=checks.map((a,k)=>[...a,answers[k]]).filter(a=>a[3]!=='Yes').sort((a,b)=>a[3].localeCompare(b[3]));
 draw('Your IT checklist','<div id=report><p>Based on your answers. This is a planning guide, not a technical audit.</p>'+(todo.length?'<ol>'+todo.map(a=>'<li><strong>'+a[1]+' · '+a[3]+'</strong><br>'+a[2]+'</li>').join('')+'</ol>':'<p>You confirmed all five steps. Schedule a repeat check in three months and after major changes.</p>')+'</div><div class=pair><button class="action dark" id=save>Save checklist ↓</button><a href="contact.html">Discuss my results →</a><button id=again>Restart</button></div>');
 $('#save').onclick=()=>save('Decrux-checklist.txt','Decrux Tech | IT checkup\n'+checks.map((a,k)=>a[0]+' '+answers[k]).join('\n')+'\n'+$('#report').innerText);$('#again').onclick=()=>check()
}
if($('#tools')){
 const openTool=()=>{const n=['#outage-drill','#time-calculator','#photo-squeeze','#it-check'].indexOf(location.hash);if(n>=0&&!modal.open)$('[data-tool="'+n+'"]').click()};
 window.addEventListener('hashchange',openTool);modal.addEventListener('close',()=>history.replaceState(null,'',location.pathname+location.search));openTool()
}

const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const mascot=$('#dex'),portrait=$('#portrait'),speech=$('#bubble');
function pop(el){
 if(!still())el.animate([{transform:'translateY(0)'},{transform:'translateY(-6%) rotate(-5deg)',offset:.42},{transform:'translateY(1%) rotate(1deg)',offset:.82},{transform:'translateY(0)'}],{duration:520,easing:'ease-in-out'})
}
if(mascot){
 const messages=['Nice to meet you!','You made my day!','Cake break?','Hi, I’m Dex!'];
 let hello=0,timer,blinking;
 const preload=[10,11,12].map(n=>{const img=new Image();img.src=n+'.webp';return img});
 function face(n){portrait.src=n+'.webp'}
 function blink(){
 if(!still()&&!document.hidden&&!timer&&preload[0].complete){face(10);blinking=setTimeout(()=>face(0),150)}
 }
 setInterval(blink,4600);
 function cancel(){clearTimeout(blinking);clearTimeout(timer);timer=null}
 mascot.onclick=()=>{
 cancel();pop(mascot);
 face(hello%2?12:11);speech.textContent=messages[hello++%messages.length]
 timer=setTimeout(()=>{face(0);speech.textContent='Hi, I’m Dex!';timer=null},2300)
 };
}
if($('#story')){
 const chapters=[
 [9,'A purple printer','Offline!','08:05 AM · THE BAKERY','One cake. Two hours. Zero labels.','Mina has a birthday cake to deliver by ten. The bakery’s label printer has gone quiet, and the driver needs the address. Dex spots a clue. The Wi-Fi changed yesterday.','Reconnect the printer','support','Explore IT support'],
 [3,'A floppy disk','Where’s the file?','08:18 AM · THE MISSING DESIGN','The label prints. The dragon is missing.','The last decoration is a little icing dragon. Mina saved the design yesterday, but someone overwrote it. Dex finds the earlier version in the bakery’s backup.','Restore the dragon','recovery','Explore backup reviews'],
 [13,'A little purple icing dragon','Almost there!','09:20 AM · THE HANDOFF','A dragon with sprinkles. Now, who’s driving?','The cake is ready. Mina taps “Ready for delivery” in the order tracker. A workflow Decrux set up for the bakery sends the route to the driver and a delivery update to the family.','Send the cake','automation','Explore automation'],
 [8,'A smiling pink birthday cake with candles','Ta-da!','09:54 AM · THE PARTY','Six minutes to spare.','The birthday kid claims the dragon before anyone can cut the cake. Back at the bakery, Mina finally gets to drink her coffee while it’s hot. Dex gets a thank-you crumb.','Read again','support','Explore IT support']];
 let chapter=0;
 const dots=[...document.querySelectorAll('.dots button')];
 function change(n){
 chapter=(n+4)%4;
 const [img,alt,sound,time,line,copy,next,service,related]=chapters[chapter];
 $('#scene').dataset.chapter=chapter;$('#prop').src=img+'.webp';$('#prop').alt=alt;$('.sound').textContent=sound;
 $('#time').textContent=time;$('#line').textContent=line;$('#chapter').textContent=copy;$('#turn').textContent=next+' →';$('#backStory').disabled=!chapter;
 $('.sidekick img').src=[0,12,0,11][chapter]+'.webp';$('#related').href='services.html#'+service;$('#related').textContent=related+' →';dots.forEach((d,k)=>d.setAttribute('aria-pressed',k===chapter));pop($('#prop'));pop($('.sidekick'));
 if(chapter===3&&!still())for(let k=0;k<30;k++){
 const piece=document.createElement('i');piece.className='confetti';piece.style.background=['#e24b26','#7250f4','#fff6ba','#178062'][k%4];$('.picture').append(piece);
 const dx=(Math.random()-.5)*440;piece.animate([{transform:'translate(0,0)'},{transform:'translate('+dx*.65+'px,-165px) rotate(260deg)',offset:.4},{transform:'translate('+dx+'px,180px) rotate(720deg)',opacity:0}],{duration:1050+Math.random()*700,easing:'ease-out'}).onfinish=()=>piece.remove()
 }
 }
 dots.forEach((d,k)=>d.onclick=()=>change(k));$('#turn').onclick=()=>change(chapter+1);$('#backStory').onclick=()=>change(chapter-1)
}
function still(){return reduce.matches||document.body.classList.contains('still')}
function motionLabel(){$('#motion').textContent=still()?'Motion paused':'Pause motion';$('#motion').disabled=reduce.matches;if(!reduce.matches&&still())$('#motion').textContent='Resume motion'}
try{document.body.classList.toggle('still',localStorage.getItem('dex-still')==='1')}catch{}
$('#motion').onclick=()=>{document.body.classList.toggle('still');try{localStorage.setItem('dex-still',still()?'1':'0')}catch{}motionLabel()};
reduce.addEventListener('change',motionLabel);motionLabel()
if($('.burst'))$('.burst').style.clipPath='polygon('+Array.from({length:40},(_,k)=>{const a=k*Math.PI/20,r=k%2?44:50;return (50+r*Math.cos(a))+'% '+(50+r*Math.sin(a))+'%'}).join(',')+')'
