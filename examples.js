// Small, self-contained illustrations of the project behaviour. No production data.
(() => {
  const box = document.getElementById('example');
  const find = selector => box.querySelector(selector);
  function setup(title, content) {
    box.innerHTML = `<p class="meta">Interactive example</p><h2 id="demo-title">${title}</h2>${content}<p class="demo-note">Sample only. Changes stay on this page.</p>`;
    box.setAttribute('aria-labelledby','demo-title');
  }
  function options(title, intro, choices) {
    setup(title, `<p>${intro}</p><div class="buttons">${choices.map(([text])=>`<button type="button" aria-pressed="false">${text}</button>`).join('')}</div><p class="answer" role="status"></p>`);
    const buttons = [...box.querySelectorAll('button')];
    function show(i) {
      buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
      find('.answer').textContent=choices[i][1];
    }
    buttons.forEach((b,i)=> b.onclick=()=>show(i));
    show(0);
  }
  const examples = {
    researchhub() {
      const entries=['Attention Is All You Need','Deep Residual Learning for Image Recognition','BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding'];
      setup('Reading list',`<p>Save a paper to your reading list or remove it when you’re done.</p><ul>${entries.map((name,i)=>`<li><span id="paper${i}">${name}</span><button aria-describedby="paper${i}" aria-pressed="false">Save</button></li>`).join('')}</ul><p class="answer" role="status">No papers saved yet.</p>`);
      box.querySelectorAll('button').forEach(b=>b.onclick=()=>{
        const saved=b.getAttribute('aria-pressed')==='true';
        b.setAttribute('aria-pressed',String(!saved)); b.textContent=saved?'Save':'Remove';
        const total=box.querySelectorAll('[aria-pressed=true]').length;
        find('.answer').textContent=total ? total+(total===1?' paper saved.':' papers saved.') : 'No papers saved yet.';
      });
    },
    plantshield() {
      setup('Mango tree 08',`<p>Record the severity of leaf damage on the next visit to Orchard A.</p><ul aria-live="polite"><li>Visit 1 <b>Moderate</b></li><li>Visit 2 <b>Mild</b></li></ul><div class="buttons"><select aria-label="Leaf damage"><option>None</option><option>Mild</option><option>Moderate</option><option>Severe</option></select><button>Add visit</button><button>Reset</button></div>`);
      const history=find('ul'), initial=history.innerHTML;
      const [add,clear]=box.querySelectorAll('button');
      add.onclick=()=>{
        const row=document.createElement('li'), result=document.createElement('b');
        result.textContent=find('select').value;
        row.append('Visit '+(history.children.length+1),result); history.append(row);
        history.scrollTop=history.scrollHeight;
      };
      clear.onclick=()=>{history.innerHTML=initial;find('select').selectedIndex=0;};
    },
    fitnessflex(){
      setup('Workout navigation',`<p>Open another screen and return to your workout. Your place in the session is preserved.</p><div class="buttons"><button>Workout</button><button>Summary</button></div><div class="answer" role="status"></div><button id="exercise">Complete set</button>`);
      const [workout,summary,action]=box.querySelectorAll('button');
      let done=0;
      function show(onWorkout) {
        workout.setAttribute('aria-pressed',String(onWorkout));summary.setAttribute('aria-pressed',String(!onWorkout));
        find('.answer').textContent=onWorkout?(done===3?'Workout complete.':'Bodyweight squats · Set '+(done+1)+' of 3') : done+' of 3 sets complete. '+(3-done)+' remaining.';
        action.hidden=!onWorkout; action.textContent=done===3?'Start again':'Complete set';
      }
      workout.onclick=()=>show(true);summary.onclick=()=>show(false);action.onclick=()=>{done=(done+1)%4;show(true);};show(true);
    },
    fieldwork(){
      options('Follow a request','Choose a stage to see who takes the next action.',[
        ['Submitted','A supervisor receives the trip plan. The request appears in the register as awaiting review.'],
        ['Returned','The researcher updates the plan and sends it back to the supervisor.'],
        ['Approved','The team records the decision and schedules the check-ins for the trip.']
      ]);
    },
    network(){
      options('Trace a connection','A device can’t open a site by name. Select each check to narrow down the problem.',[
        ['Gateway','The gateway replies. The device can reach its local router.'],
        ['Remote IP','The remote address replies. Traffic can travel between the two subnets.'],
        ['DNS','The name lookup fails. I’d check the configured DNS server and the record for this host.']
      ]);
    },
    'study-buddy'(){
      setup('Focus timer',`<div class="buttons"><button aria-pressed="true">Focus</button><button aria-pressed="false">Break</button></div><div class="counter"><span role="timer">25:00</span></div><div class="buttons"><button>Start</button><button>Reset</button></div><p role="status"></p>`);
      const [focus,rest,play,reset]=box.querySelectorAll('button');
      let total=1500,left=total,until=0,interval=null;
      function draw() {
        find('[role=timer]').textContent=[Math.floor(left/60),left%60].map(v=>String(v).padStart(2,'0')).join(':');
        find('.counter').style.setProperty('--progress',left/total*360+'deg');
      }
      function stop() {
        clearInterval(interval);interval=null;play.textContent=left&&left<total?'Resume':'Start';
      }
      function tick(){
        left=Math.max(0,Math.ceil((until-Date.now())/1000));draw();
        if(!left){stop();find('[role=status]').textContent='Time’s up.';}
      }
      function select(seconds) {
        left=total=seconds;stop();draw();find('[role=status]').textContent='';
        focus.setAttribute('aria-pressed',String(total===1500));rest.setAttribute('aria-pressed',String(total===300));
      }
      play.onclick=()=>{
        if(interval!==null){tick();stop();return;}
        if(!left)select(total);
        until=Date.now()+left*1000;interval=setInterval(tick,200);play.textContent='Pause';
      };
      reset.onclick=()=>select(total);focus.onclick=()=>select(1500);rest.onclick=()=>select(300);draw();
    }
  };
  examples[box.dataset.slug]();
  box.hidden=false;
  if (location.hash==='#example') box.scrollIntoView({behavior:'instant'});
})();
