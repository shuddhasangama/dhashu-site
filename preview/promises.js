'use strict';
const promises=[
  ['Know what’s been checked.','Everyone goes through background checks before introductions. See which details come from records and which someone shared about themselves.','How checks continue','#trust'],
  ['Matches start with how you want to live, not with photos.','Three steps, in this order.','See the app screens','#screens'],
  ['Sharing takes two yeses.','Your phone number, social profiles and invitations each have their own decision. A yes to one is never a yes to all.','More on privacy','#trust'],
  ['Make room for both budgets.','Before a paid date, decide how to share the bill. Either person can propose a different place or split. You both agree before confirming.','Try a first date','#trial'],
  ['Agree before you meet.','Your playbook records how you’ll treat each other. If something feels unfair, pause, say what changed and revisit the plan together. It’s a personal agreement without legal force.','Try the playbook','#trial'],
  ['Your life. Your journey.','Take the time you need. Move forward only when you both feel ready. Guru, your AI relationship navigator, is there through all four stages.','Meet Guru','#guru']
];
const tag=t=>'<div class="tag">'+t+'</div>';
const group=(names,active=0)=>'<div class="switch">'+names.map((name,i)=>'<button aria-pressed="'+(i===active)+'">'+name+'</button>').join('')+'</div>';
function bindGroup(panel,fn,initial=0){
  const buttons=panel.querySelectorAll('.switch button');
  buttons.forEach((btn,i)=>btn.onclick=()=>{
    buttons.forEach((button,n)=>button.setAttribute('aria-pressed',n===i));
    fn(i);
  });
  fn(initial);
}
function verification(panel){
  panel.innerHTML=group(['Profile alone','On DhaShu'],1)+'<div class="evidence"></div><p class="hint">Example only. Coverage depends on available records.</p>';
  const fields=[['Name and age','Self-reported','DigiLocker'],['Address','Self-reported','Aadhaar document'],['Identity','Photo only','Live face check'],['Current job','Self-reported','Checked if available'],['Court and FIR records','Unknown','Records screened'],['Education','Self-reported','Self-declared unless verified']];
  bindGroup(panel,i=>{
    panel.querySelector('.evidence').innerHTML=fields.map(row=>'<div><span>'+row[0]+'</span><b class="'+(i?'checked':'')+'">'+row[1+i]+'</b></div>').join('');
  },1);
}
function vision(panel){
  const plans=[
    ['Family','together','Kids, a shared home and travel, with emotional closeness at the heart.','<circle cx="8" cy="8" r="3"/><circle cx="24" cy="8" r="3"/><circle cx="16" cy="16" r="2.6"/><path d="M2.5 26v-6a5.5 5.5 0 0 1 9-4.2M29.5 26v-6a5.5 5.5 0 0 0-9-4.2M11 28v-2a5 5 0 0 1 10 0v2"/>'],
    ['Two','together','A home for two, with room to travel and no plans for kids.','<circle cx="11.5" cy="16" r="8.5"/><circle cx="20.5" cy="16" r="8.5"/>'],
    ['Travel','together','Explore the world side by side, with time to grow closer.','<path d="M3 15 29 3 17 29l-4-10-10-4Zm10 4L29 3"/>'],
    ['Custom','together','Build your own Twogether plan. Choose what matters to you.','<path d="M3 10h15m7 0h4M3 22h5m7 0h14"/><circle cx="21.5" cy="10" r="3.5"/><circle cx="11.5" cy="22" r="3.5"/>']
  ];
  panel.innerHTML=`
    <div class="vision-step"><span aria-hidden="true">1</span><div>
      <strong>Vision</strong>
      <p aria-live="polite" id="planNote">What do you want life together to look like? Choose a Twogether plan.</p>
      <div class="plans" role="group" aria-label="Twogether plans">
        ${plans.map(([name,suffix,,icon],i)=>`<button aria-pressed="${i===0}"><svg aria-hidden="true" viewBox="0 0 32 32" class="ic">${icon}</svg><span>${name}<br>${suffix}</span></button>`).join('')}
      </div>
      <div id="planOptions" hidden>
        <div class="pillars"></div>
        <p class="hint">Intimacy is required. Choose one or both.</p>
        <div class="intimacy"><label><input type="checkbox" checked>Emotional</label><label><input type="checkbox">Physical</label></div>
      </div>
    </div></div>
    <div class="vision-step"><span aria-hidden="true">2</span><div>
      <strong>Stats</strong><p>See which details have been checked.</p>
      <div class="stat-chips"><span>Name</span><span>Age</span><span>Address</span><span>Court cases</span><span>Identity</span></div>
    </div></div>
    <div class="vision-step"><span aria-hidden="true">3</span><div>
      <strong>Chemistry</strong><p>Activities, hobbies and a real date.</p>
    </div></div>`;
  const pillars=['Intimacy','Kids','Cohabitate','Travel'];
  all('.intimacy input').forEach(box=>box.onchange=()=>{
    if(!$('.intimacy input:checked'))box.checked=true;
  });
  $('.pillars').innerHTML=pillars.map((label,n)=>'<button aria-pressed="'+(n===0)+'" '+(n===0?'disabled title="Intimacy is required"':'')+'>'+label+'</button>').join('');
  all('.pillars button').forEach(btn=>btn.onclick=()=>btn.setAttribute('aria-pressed',btn.getAttribute('aria-pressed')!=='true'));
  all('.plans button').forEach((button,i)=>{
    button.onclick=()=>{
      switchChoice('.plans button',i);
      $('#planNote').textContent=plans[i][2];
      $('#planOptions').hidden=i!==3;
    };
  });
}
function consent(panel){
  panel.innerHTML=tag('Try both sides')+'<div class="pair"><span></span><span>You</span><span>Match</span></div>';
  ['Social profiles','Phone number','Invitation'].forEach((label,i)=>{
    const row=document.createElement('div');
    row.className='pair';
    row.innerHTML='<div>'+label+'<small aria-live="polite"></small></div>'+['You','Match'].map((who,n)=>'<button role="switch" aria-label="'+who+' · '+label+'" aria-checked="'+(i===2||(!i&&!n))+'"></button>').join('');
    panel.append(row);
    function refresh(){
      const count=row.querySelectorAll('[aria-checked=true]').length;
      row.querySelector('small').textContent=['Private','Waiting for both','Both agreed'][count];
      row.classList.toggle('agreed',count===2);
    }
    row.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
      btn.setAttribute('aria-checked',btn.getAttribute('aria-checked')!=='true');
      refresh();
    });
    refresh();
  });
  panel.insertAdjacentHTML('beforeend','<p class="hint">Try a switch. This example never shares personal details.</p>');
}
function splitExample(panel){
  panel.innerHTML=tag('Dinner for two · ₹1,200')+group(['Half each','I pay ⅓','I pay ⅔'])+'<div class="money"><div></div></div><div class="amounts" aria-live="polite"></div><p class="hint">An example you can change together before the date.</p>';
  bindGroup(panel,i=>{
    const amount=[600,400,800][i];
    panel.querySelector('.money div').style.width=amount/12+'%';
    panel.querySelector('.amounts').innerHTML='<span>You <b>₹'+amount+'</b></span><span>Your date <b>₹'+(1200-amount)+'</b></span>';
  });
}
function playbook(panel){
  panel.innerHTML=tag('Our playbook · Saturday coffee')+'<div class="rules"><p>Meet at the café at 4 pm.</p><p>Split ₹400 equally. Check before spending more.</p><p>Take photos or exchange numbers only if you both agree.</p></div><div class="signs"><button aria-pressed="false">You sign</button><button aria-pressed="false">Your date signs</button></div><p class="hint" aria-live="polite">Try signing for both people in this example.</p>';
  all('.signs button').forEach((btn,i)=>btn.onclick=()=>{
    const yes=btn.getAttribute('aria-pressed')==='false';
    btn.setAttribute('aria-pressed',yes);
    btn.textContent=yes?['You signed ✓','Date signed ✓'][i]:['You sign','Your date signs'][i];
    panel.querySelector('.hint').textContent=['The plan is open for discussion.','Waiting for the other person.','Both signed. Either of you can still change your mind.'][all('.signs [aria-pressed=true]').length];
  });
}
function pace(panel){
  panel.innerHTML=tag('DREAM · Explore each stage')+group(['Dating','Relationship','Engaged','Married'])+'<blockquote aria-live="polite"></blockquote><p class="hint">A question from Guru for each stage. There’s no countdown.</p>';
  bindGroup(panel,i=>panel.querySelector('blockquote').textContent=['“What would make you feel at ease on a first date?”','“What would a fair division of chores look like to you?”','“What do you want to decide together before the wedding?”','“What small ritual would you love to bring back?”'][i]);
}
// Construct each example once so choices survive a full rotation.
const promiseCards=promises.map(([title,body,action,href],index)=>{
  const card=$('#promise-template').content.firstElementChild.cloneNode(true);
  card.inert=true;
  card.querySelector('.tag').textContent='Promise 0'+(index+1);
  card.querySelector('h3').textContent=title;
  card.querySelector('.promise-body').textContent=body;
  const link=card.querySelector('a');
  link.href=href;
  link.textContent=action+' →';
  link.onclick=href==='#trial'?e=>{e.preventDefault();coffee=true;third=false;dateStep(index===4?'rules':'start');trial.showModal()}:null;
  if(href==='#screens')link.onclick=e=>{e.preventDefault();openScreens(0)};
  const panel=card.querySelector('.example');
  panel.classList.add('example-'+index);
  $('.promise-deck').append(card);
  [verification,vision,consent,splitExample,playbook,pace][index](panel);
  return card;
});
function selectPromise(index){
  switchChoice('.promise-nav button',index);
  promiseCards.forEach((card,i)=>card.inert=i!==index);
  appear(promiseCards[index]);
}
all('.promise-nav button').forEach((btn,i)=>btn.onclick=()=>selectPromise(i));

selectPromise(location.hash==='#vision'?1:0);
window.addEventListener('hashchange',()=>{
  if(location.hash==='#vision')selectPromise(1);
});

// All choices below apply to one stable fictional population. No member data is used.
const categories=[
  ['Date preferences',['Distance',null],['Date budget',['Under ₹800','₹800–2,000','Above ₹2,000']]],
  ['Work & education',['Employment',['Salaried','Self-employed','Business owner']],['Education',['Bachelor’s','Master’s','Doctorate']]],
  ['Background & family',['Age',['25–29','30–34','35–39','40+']],['Religion',['Hindu','Muslim','Christian','Sikh','Spiritual','None']],['Ethnicity',['Indian','Other South Asian','East Asian','Mixed']],['Nationality',['Indian','Other']],['Has children',['Yes','No']]],
  ['Lifestyle',['Food habits',['Vegetarian','Vegan','Omnivore']],['Height',['Below 160 cm','160–175 cm','Above 175 cm']],['Weight',['Below 60 kg','60–80 kg','Above 80 kg']],['Smoking',['Yes','No']],['Drinking',['Yes','No']]]
];
const fields=categories.flatMap(g=>g.slice(1));
let seed=703;
function randomIndex(max){
  seed=seed*16807%2147483647;
  return Math.floor(seed/2147483647*max);
}
const people=Array.from({length:48},(_,i)=>({
  values:fields.map(([,options])=>options?options[randomIndex(options.length)]:1+(i*7%40)),
  acceptsYou:(i*19%47)<17
}));
const dots=people.map(()=>$('#dots').appendChild(document.createElement('i')));
let fieldIndex=0;
categories.forEach(([category,...criteria],i)=>{
  const section=document.createElement('details');
  section.open=i===0;
  section.innerHTML='<summary>'+category+'<i></i></summary><div class="controls"></div>';
  for(const [name,options] of criteria){
    const label=document.createElement('label');
    const id=fieldIndex++;
    if(!options){
      label.className='distance';
      label.innerHTML='<span>Distance <output for="range" id="kms">15 km</output></span><input type="range" aria-label="Maximum distance" id="range" min="5" max="40" step="5" value="15" data-field="0">';
    }else{
      label.innerHTML=name+'<select data-field="'+id+'"><option value="">Any</option>'+options.map(o=>'<option>'+o+'</option>').join('')+'</select>';
    }
    section.querySelector('.controls').append(label);
  }
  $('#filters').append(section);
});
const controls=all('[data-field]');
function reach(){
  const limit=Number($('#range').value);
  const fit=people.filter(person=>controls.every((el,i)=>i===0?person.values[0]<=limit:!el.value||person.values[i]===el.value));
  const mutual=fit.filter(person=>person.acceptsYou).length;
  dots.forEach((dot,i)=>dot.className=i<mutual?'both':i<fit.length?'fit':'');
  $('#kms').value=limit===40?'Any':limit+' km';
  $('#range').setAttribute('aria-valuetext',$('#kms').value);
  $('.result strong').textContent=mutual;
  $('.result b').textContent=fit.length;
  $('#count').textContent=!fit.length?'No one in this sample fits all your choices. Try clearing a filter.':!mutual?'Your choices fit some people, but their preferences don’t overlap with yours.':'You fit the preferences of '+mutual+(mutual===1?' person':' people')+' in this group.';
  let active=0;
  all('#filters details').forEach(section=>{
    const selected=[...section.querySelectorAll('[data-field]')].filter(el=>el.id==='range'?limit<40:el.value);
    active+=selected.length;
    section.querySelector('i').textContent=selected.length||'';
  });
  $('#applied').textContent=active+' of 14 filters active';
  $('#clearFilters').disabled=!active;
  $('#compactResult').textContent=mutual+' mutual '+(mutual===1?'fit':'fits')+' out of '+fit.length+' matching your filters';
}
$('#filters').oninput=reach;
$('#clearFilters').onclick=()=>{controls.forEach(el=>el.value=el.id==='range'?'40':'');reach()};
reach();

const gallery=$('#screens'),shot=$('#screens img');
const screenList=[
  ['Vision-2','Twogether plans for Family, 2together, Travel together and Customise your plan'],
  ['Vision-1','Required intimacy and optional kids, cohabitation and travel pillars'],
  ['Chemistry','Chemistry activities in sport, outdoors, creative, culture and custom groups']
];
function openScreens(index){
  switchChoice('.screen-buttons button',index);
  shot.src='/preview/assets/'+screenList[index][0]+'.jpeg';
  shot.alt=screenList[index][1]+'. Toggle zoom';
  shot.classList.remove('zoomed');
  shot.setAttribute('aria-pressed','false');
  if(!gallery.open)gallery.showModal();
  gallery.scrollTo(0,0);
}
$('.screen-actions button').onclick=()=>gallery.close();
$('#journey .preview-link').onclick=()=>openScreens(0);
all('.screen-buttons button').forEach((btn,i)=>btn.onclick=()=>openScreens(i));
shot.onclick=()=>{
  const zoomed=shot.classList.toggle('zoomed');
  shot.setAttribute('aria-pressed',String(zoomed));
  if(!zoomed)gallery.scrollTo(0,0);
};
shot.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();shot.click()}};

// Paraphrased themes from conversations, without identifying or quoting participants.
const cafeNotes=[
  {
    title:'Months in, different futures.',
    worry:'Two people can get along beautifully for months before discovering they disagree about children or the place of faith at home.',
    feature:'Vision & Stats',
    response:'Share your plans for children in Vision and your faith in Stats. Then talk about what each would mean in your home.',
    action:'View Vision', screen:0
  },
  {
    title:'A number can wait.',
    worry:'A request for WhatsApp or Instagram at the end of a lovely date can put you on the spot.',
    feature:'Mutual consent',
    response:'Take time to think. You decide separately about your phone number and social profiles. Sharing each one takes two yeses.',
    action:'Try sharing', promise:2
  },
  {
    title:'Would coffee be enough?',
    worry:'When the whole date revolves around the newest restaurant in town, it’s easy to wonder if a simpler invitation would get the same yes.',
    feature:'Shared expectations',
    response:'Pick a place you both like, set a comfortable budget and agree on how to share the bill before you meet.',
    action:'Try a bill split', promise:3
  },
  {
    title:'Who’s behind the profile?',
    worry:'The fear of a scam can come with another worry. What if friends or family find out and judge you?',
    feature:'Trust & safety',
    response:'See which details have been checked and keep your contact information private. Background checks can’t guarantee someone’s intentions.',
    action:'Explore the checks', href:'#trust'
  },
  {
    title:'How do I bring it up?',
    worry:'A question about family, faith or money can feel too personal to ask and too important to leave unanswered.',
    feature:'Guru',
    response:'Practise a first sentence privately with Guru. Tell your date why it matters and ask when they’d feel comfortable talking.',
    action:'Meet Guru', href:'#guru'
  },
  {
    title:'Do we both have to run?',
    worry:'Loving marathons might simply mean wanting a partner who understands those early Sunday mornings.',
    feature:'Chemistry',
    response:'Choose the activities you enjoy. For each one, decide whether it matters if your partner shares that interest.',
    action:'View Chemistry', screen:2
  },
  {
    title:'A good evening. Then silence.',
    worry:'When a call goes unanswered, it’s hard to know whether to try again. A kind, clear answer matters either way.',
    feature:'After the date',
    response:'Reflect privately and say whether you’d like to meet again. A second date takes two yeses. Either person can close the pairing.',
    action:'Try a first date', trial:true
  },
  {
    title:'Are we giving this a chance?',
    worry:'It’s hard to feel present when you’re wondering how many other introductions your date is juggling.',
    feature:'One at a time',
    response:'Once you both say yes, DhaShu pauses other introductions for the week. You decide together what exclusivity means beyond that.',
    action:'Explore dating', href:'#journey'
  },
  {
    title:'Who says it first?',
    worry:'You’d love to call it a relationship. Saying so can feel risky when you don’t know if the other person is ready.',
    feature:'Your pace',
    response:'Use the next stage as a conversation starter. Share what you want and give each other time. Move forward when you both feel ready.',
    action:'Explore the stages', promise:5
  },
  {
    title:'Are we still on for Saturday?',
    worry:'One person thinks the date is confirmed. The other is waiting for another message. A last-minute cancellation leaves both disappointed.',
    feature:'Shared playbook',
    response:'Agree on the time and place, what counts as confirmation and how you’ll let each other know if plans change.',
    action:'Try the playbook', promise:4
  }
];
const pages=cafeNotes.map(note=>{
  const article=document.createElement('article');
  article.innerHTML='<h3></h3><p></p><div class="tag"></div><p></p>';
  article.querySelector('h3').textContent=note.title;
  article.querySelector('p').textContent=note.worry;
  article.querySelector('.tag').textContent='DhaShu · '+note.feature;
  article.lastElementChild.textContent=note.response;
  return $('#note-pages').appendChild(article);
});
let noteIndex=0;
function showNote(index){
  noteIndex=(index+cafeNotes.length)%cafeNotes.length;
  const note=cafeNotes[noteIndex];
  pages.forEach((page,n)=>page.setAttribute('aria-hidden',n!==noteIndex));
  $('#note-number').textContent=String(noteIndex+1).padStart(2,'0')+' / '+pages.length;
  const button=$('#note-screen'),link=$('#note-link');
  button.hidden=note.screen===undefined&&!note.trial;
  link.hidden=!button.hidden;
  if(button.hidden){
    link.textContent=note.action+' →';
    link.href=note.href||'#promises';
    link.onclick=()=>{
      if(note.promise!==undefined)selectPromise(note.promise);
      if(note.href==='#journey')stage(0);
    };
  }else{
    button.textContent=note.action+' ↗';
    button.onclick=()=>{
      if(note.trial){dateStep('start');trial.showModal()}
      else openScreens(note.screen);
    };
  }
  appear(pages[noteIndex]);
}
all('.note-arrows button').forEach((button,i)=>button.onclick=()=>showNote(noteIndex+(i?1:-1)));
$('.notepad').onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    const follow=document.activeElement.closest('.note-links');
    showNote(noteIndex+(e.key==='ArrowLeft'?-1:1));
    if(follow)follow.querySelector(':not([hidden])').focus();
  }
};
showNote(0);
