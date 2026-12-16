'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function appear(node) {
  if (!reduced.matches) node.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'});
}

const menu = $('.menu');
function showMenu(open) {
  $('#nav').classList.toggle('show',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close menu':'Open menu');
}
menu.onclick=()=>showMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if (!menu.contains(e.target)) showMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('#nav').classList.contains('show')){showMenu(false);menu.focus()}
});
$('header').addEventListener('focusout',e=>{if(!$('header').contains(e.relatedTarget)) showMenu(false)});

const scenes=[
  ['Dating with marriage in mind','Love, with','intention.','Start with a date. Meet one verified person at a time and see where a real conversation takes you.'],
  ['One introduction at a time','Start with','a date.','Coffee this Saturday? When you both say yes, other introductions pause. Plan a date that feels fair to both of you.'],
  ['Start with Truth and Build with Trust','A life built','together.','Built for meaningful relationships that last, not just matches that spark.']
];
let current=0;
function scene(index) {
  current=(index+scenes.length)%scenes.length;
  const [topic,line,ending,desc]=scenes[current];
  $('.eyebrow b').textContent=topic;
  $('h1 span').textContent=line;
  $('h1 em').textContent=ending;
  $('.copy p').textContent=desc;
  $('.actions a').hidden=current===1;
  $('.actions .launch-date').hidden=current!==1;
  $('#position').textContent='0'+(current+1);
  all('.backdrops img').forEach((el,i)=>el.classList.toggle('active',i===current));
  all('.bars button').forEach((el,i)=>i===current?el.setAttribute('aria-current','true'):el.removeAttribute('aria-current'));
  appear($('.copy'));
}
all('.arrows button').forEach((btn,i)=>btn.onclick=()=>scene(current+(i?1:-1)));
all('.bars button').forEach((btn,i)=>btn.onclick=()=>scene(i));
$('.hero-foot').onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();scene(current+(e.key==='ArrowLeft'?-1:1))}};
let start;
$('.hero').addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
$('.hero').addEventListener('touchend',e=>{
  if(!start || e.target.closest('header,button,a'))return;
  const end=e.changedTouches[0],dx=end.clientX-start.clientX;
  if(Math.abs(dx)>55 && Math.abs(dx)>1.6*Math.abs(end.clientY-start.clientY))scene(current+(dx<0?1:-1));
},{passive:true});

const steps=[
  ['Start with a date.','See one introduction at a time. If you both say yes, other introductions pause for the week. Share your availability, choose a place and agree on boundaries and the bill in a short playbook. After the date, reflect privately and decide whether to meet again.'],
  ['What would an ordinary Tuesday look like?','You might both want to live together. Who walks the dog when work runs late? Compare your ideas about chores, expenses, family and pets. Bring in Guru when a conversation is hard to start.'],
  ['Talk about the life after the wedding.','Discuss the big questions at your pace. Where will you live? Do you want children, and when? Record what you agree on in your shared playbook and revisit the things that still need time.'],
  ['Keep choosing each other.','Make room for a date night, revisit how you split expenses or work through a recurring difference. Guru stays with you so you can keep talking as your life changes.']
];
function switchChoice(selector,index) {
  all(selector).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
}
let activeStage=0;
function stage(index) {
  activeStage=index;
  $('#tryDate').hidden=index!==0;
  switchChoice('.chapters button',index);
  $('.chapter h3').textContent=steps[index][0];
  $('.chapter p').textContent=steps[index][1];
  $('#nextStage').firstChild.nodeValue=['Next, a relationship ','Next, getting engaged ','Next, married life ','Back to dating '][index];
  appear($('.chapter'));
}
all('.chapters button').forEach((el,i)=>el.onclick=()=>stage(i));
$('#nextStage').onclick=()=>stage((activeStage+1)%4);

stage(0);

const samples=[
  [['We keep arguing about weekends with our families.','What do you miss most about the weekends you used to have? Start by sharing that, then ask what a good weekend looks like for them.'],['I’m always the one planning our dates.','Try asking for one specific change. “I love seeing you. Would you plan our next afternoon together? I’d love to be surprised.”']],
  [['We mostly talk about chores now.','What made you both laugh on an early date? Bring a little of it back this week. Even a walk to that old chai stall counts.'],['They’ve been working late all week.','Try a voice note about something you noticed and loved today. Let them know there’s no rush to reply.']],
  [['Splitting everything equally is stretching my budget.','What could you comfortably spend this month? Start there, then suggest a plan that feels fair to both of you.'],['I want to save. They want a holiday.','Could you each name one thing you want that money to make possible? Compare those answers before you settle on a number.']],
  [['We both feel unheard. Where do we start?','Invite your partner to a shared conversation. Each of you can write what happened from your perspective, then agree on one small next step.'],['We can’t agree on where to live.','Each of you could share what you’d miss most if you moved. Find one need you both want to protect before comparing cities.']]
];
let topic=0, promptIndex=0;
function chat(index,turn=0){
  topic=index;promptIndex=turn;
  switchChoice('.topics button',topic);
  all('.bubbles p').forEach((el,i)=>el.textContent=samples[index][turn][i]);
  $('#guruNote').textContent=['Take time to name what hurt before you talk it through.','Make a little room for each other in an ordinary week.','Choose an arrangement you can both afford.','Each person shares their view. A next step needs both people’s agreement.'][index];
  appear($('.bubbles'));
}
all('.topics button').forEach((el,i)=>el.onclick=()=>chat(i));
$('#another').onclick=()=>chat(topic,1-promptIndex);
chat(0);

const movie=$('#movie'),video=$('video');
all('.film,.filmLink').forEach(btn=>btn.onclick=()=>{
  movie.showModal();
  video.play().catch(()=>{video.controls=true});
});
$('#movie button').onclick=()=>movie.close();
movie.addEventListener('close',()=>video.pause());
movie.onclick=e=>{
  const r=movie.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)movie.close();
};
const source=new URLSearchParams(location.search).get('utm_source');
const trial=$('#trial');
let coffee=true,third=false;
function dateStep(step) {
  const date=coffee?'Saturday coffee':'Sunday lunch';
  const cost=coffee?400:1200;
  const share=third?Math.round(cost/3):cost/2;
  const cards={
    start:['Would you meet?','You both want a home with a dog. You love cooking, and they’re keen to learn. They’ve said yes to meeting you. What feels right?', [['Yes, let’s meet','meet'],['I’ll pass this time','pass']]],
    pass:['It’s okay to pass.','This introduction ends here. There’s no date to cancel and no contact information is exchanged. You can consider another introduction when you’re ready.',[]],
    meet:['You both said yes.','Other introductions pause for the week. You have two times in common. Pick a plan that feels comfortable for you.',[['Saturday coffee · ₹400 for two','coffee'],['Sunday lunch · ₹1,200 for two','lunch']]],
    bill:['How would you share the bill?',date+' works for both of you. The estimated total is ₹'+cost.toLocaleString('en-IN')+'. You can suggest a split before confirming the date.',[['Share it equally','equal'],['Suggest paying one-third','third'],['Choose a different date','meet']]],
    equal:['Your plan, together.',date+' with an equal split. You’d each pay ₹'+cost/2+'. You both review the plan, including boundaries, before confirming. Contact details stay private unless you both agree to share them.',[['Review our playbook','rules'],['Change the split','bill']]],
    third:['A proposal for two.',date+'. You’d pay about ₹'+Math.round(cost/3)+' and they’d pay about ₹'+Math.round(2*cost/3)+'. They can accept or suggest a change. You both have to agree before this date goes ahead.',[['They agree. Review our playbook','rules'],['Change the split','bill']]],
    rules:['Our first-date playbook',date+'. You pay ₹'+share+' and your date pays ₹'+(cost-share)+'. Meet at the café, ask before taking a photo and keep phone numbers private for now. You can both suggest changes before signing.',[['We both sign','signed'],['Something feels unfair','fix'],['I’d rather pass','pass']]],
    fix:['It’s okay to speak up.','Your date suggests a more expensive place. You agreed on a budget together. You could say “I’d love to see you, but I’d like to stay within our plan.” What would feel fair?', [['We’ll stick to the original plan','rules'],['Suggest a different date','meet'],['Let’s end it here','pass']]],
    signed:['You have a date.','Both of you have agreed on the same plan. If anything changes, talk it through and agree again. Either person can still say no at any time.',[['After the date','reflect']]],
    reflect:['Would you meet again?','Imagine the date went ahead. You laughed over a story about their dog, but the conversation felt a little rushed. Reflect privately before choosing.',[['I’d like another date','again'],['I’d rather end it here','end']]],
    again:['Leave room for their answer.','Your interest is recorded privately in the app. Another date takes two yeses. If you both agree, you can make a new plan together.',[]],
    end:['A clear ending.','The pairing closes and the other person gets an answer. Your private reflections stay yours.',[]]
  };
  const [title,body,choices]=cards[step];
  $('#question').textContent=title;
  $('#scenario').textContent=body;
  $('#resetDate').hidden=step==='start';
  $('#choices').replaceChildren();
  for(const [label,next] of choices){
    const btn=document.createElement('button');
    btn.textContent=label;
    btn.onclick=()=>{
      if(next==='coffee'||next==='lunch'){coffee=next==='coffee';dateStep('bill')}
      else {
        if(next==='third'||next==='equal')third=next==='third';
        dateStep(next);
      }
    };
    $('#choices').append(btn);
  }
  if(!choices.length){
    const done=document.createElement('button');
    done.textContent='Close example';
    done.onclick=()=>trial.close();
    $('#choices').append(done);
  }
  trial.scrollTop=0;
  if(trial.open)$('#question').focus({preventScroll:true});
}
all('#tryDate,.launch-date').forEach(btn=>btn.onclick=()=>{dateStep('start');trial.showModal()});
$('#resetDate').onclick=()=>dateStep('start');
$('.dismiss').onclick=()=>trial.close();
if(source) all('a[href$="#sign"]').forEach(a=>{const url=new URL(a.href);url.searchParams.set('utm_source',source.slice(0,300));a.href=url.href});
