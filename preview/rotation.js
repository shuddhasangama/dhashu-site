(() => {
  'use strict';
  const photoDelay = 2000;
  const readingDelay = 5000;
  const controls = [];
  const number = n => String(n).padStart(2, '0');

  function rotation({root, watch, name, index, count, show, delay = readingDelay, arrows}) {
    const live = root.querySelector('[aria-live]');
    const toolbar = document.createElement('div');
    toolbar.className = 'rotation-controls';
    const counter = document.createElement('span');
    let paused = reduced.matches;
    let visible = false;
    let timer;

    function button(action, icon, run) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'rotation-button';
      b.setAttribute('aria-label', action + ' ' + name);
      b.innerHTML = '<svg class="ic" aria-hidden="true">' + icon + '</svg>';
      b.onclick = run;
      return b;
    }
    const toggle = button('Pause', '', () => setPaused(!paused));
    toggle.classList.add('rotation-toggle');
    if (arrows) {
      // Keep the original previous/next handlers and page indicators.
      arrows.insertBefore(toggle, arrows.lastElementChild);
    } else {
      const arrow = '<use href="#arrow"/>';
      toolbar.append(counter, button('Previous', arrow, () => move(-1)), toggle,
        button('Next', arrow, () => move(1)));
      watch.before(toolbar);
    }

    function schedule() {
      clearTimeout(timer);
      if (paused || !visible || document.hidden || document.querySelector('dialog[open]')) return;
      timer = setTimeout(() => move(1), delay);
    }
    function move(step) {
      show((index() + step + count) % count);
      update();
      schedule();
    }
    function update() {
      counter.textContent = number(index() + 1) + ' / ' + number(count);
    }
    function setPaused(value) {
      paused = value;
      toggle.setAttribute('aria-label', (paused ? 'Play ' : 'Pause ') + name);
      toggle.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' +
        (paused ? '<path d="M7 5v14l11-7Z" fill="currentColor"/>' : '<path d="M9 6v12M15 6v12" stroke-width="2.6"/>') + '</svg>';
      if (live) live.setAttribute('aria-live', paused ? 'polite' : 'off');
      update();
      schedule();
    }
    function pause() {
      if (!paused) setPaused(true);
    }
    // A reader's choice stays in place until they explicitly press Play.
    root.addEventListener('focusin', e => { if (!toggle.contains(e.target)) pause(); });
    root.addEventListener('pointerdown', e => {
      if (e.target.closest('button,a,input,label,summary') && !toggle.contains(e.target)) pause();
    });
    root.addEventListener('click', e => {
      if (!toggle.contains(e.target)) pause();
      update();
    });
    root.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') pause();
    });
    let start;
    root.addEventListener('touchstart', e => {
      start = e.touches.length === 1 && !e.target.closest('header,button,a,input,label') ? e.touches[0] : null;
    }, {passive:true});
    root.addEventListener('touchend', e => {
      if (!start) return;
      const end = e.changedTouches[0], dx = end.clientX - start.clientX;
      if (Math.abs(dx) > 55 && Math.abs(dx) > 1.6 * Math.abs(end.clientY - start.clientY)) {
        pause();
        move(dx < 0 ? 1 : -1);
      }
      start = null;
    }, {passive:true});

    setPaused(paused);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= 0.2;
        schedule();
      }, {threshold:0.2});
      observer.observe(watch);
    } else {
      visible = true;
      schedule();
    }
    const controller = {schedule, pause, update};
    controls.push(controller);
    return controller;
  }

  const hero = rotation({root:$('.hero'), watch:$('.hero'), name:'introductions',
    index:() => current, count:scenes.length, show:scene, delay:photoDelay, arrows:$('.arrows')});
  // Do not switch the waitlist and date actions under a visitor's pointer.
  all('.actions .coral').forEach(action => action.addEventListener('pointerenter', hero.pause));
  rotation({root:$('.notepad'), watch:$('.notepad'), name:'café notes',
    index:() => noteIndex, count:cafeNotes.length, show:showNote, arrows:$('.note-arrows')});
  const promiseRotation = rotation({root:$('#promises'), watch:$('#vision'), name:'promises',
    index:() => all('.promise-nav button').findIndex(b => b.getAttribute('aria-pressed') === 'true'),
    count:promises.length, show:selectPromise});
  const journey = rotation({root:$('#journey'), watch:$('.chapters'), name:'DREAM stages',
    index:() => activeStage, count:steps.length, show:stage});

  // Keep the original, expandable HTML as the no-script fallback. During
  // rotation, use one answer area so the topic buttons stay put.
  const checks = $('.checks'), topics = all('.checks details');
  const answers = document.createElement('div');
  answers.className = 'check-answers';
  answers.setAttribute('aria-live', 'polite');
  let selected = 0;
  const buttons = topics.map((topic,i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = topic.querySelector('summary').textContent;
    const answer = topic.querySelector('p');
    answer.id = 'check-answer-' + i;
    b.setAttribute('aria-controls', answer.id);
    b.onclick = () => showCheck(i);
    answers.append(answer);
    topic.replaceWith(b);
    return b;
  });
  checks.append(answers);
  function showCheck(i) {
    selected = i;
    buttons.forEach((b,n) => {
      b.setAttribute('aria-pressed', n === i);
      answers.children[n].inert = n !== i;
    });
    appear(answers.children[i]);
  }
  showCheck(0);
  rotation({root:$('#trust'), watch:checks, name:'safety topics',
    index:() => selected, count:buttons.length, show:showCheck});

  // A direct link from a café note also counts as a manual selection.
  function holdSelection(control) {
    control.pause();
    control.update();
  }
  $('.note-links').addEventListener('click', () => {
    const note = cafeNotes[noteIndex];
    if (note.promise !== undefined) holdSelection(promiseRotation);
    if (note.href === '#journey') holdSelection(journey);
  });
  function followVision() {
    if (location.hash === '#vision') holdSelection(promiseRotation);
  }
  followVision();
  window.addEventListener('hashchange', followVision);
  reduced.addEventListener('change', () => {
    if (reduced.matches) controls.forEach(c => c.pause());
  });
  const refresh = () => controls.forEach(c => c.schedule());
  document.addEventListener('visibilitychange', refresh);
  const dialogs = new MutationObserver(refresh);
  all('dialog').forEach(d => dialogs.observe(d, {attributeFilter:['open']}));
})();
