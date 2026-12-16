(() => {
  'use strict';
  const endpoint = 'https://dream-sim-production.up.railway.app/public/waitlist';
  const storageKey = 'dhashu_waitlist_answers_v1';
  const form = document.getElementById('wl');
  const fields = form.elements;
  const submit = document.getElementById('wlBtn');
  const retry = document.getElementById('retry');
  const status = document.getElementById('wlStatus');
  const areas = form.querySelector('.areas');
  const other = fields.other_location;
  let config;
  let saving = false;

  function storyAnswers() {
    try {
      const answers = JSON.parse(sessionStorage.getItem(storageKey));
      if (answers && typeof answers === 'object' && !Array.isArray(answers)) return answers;
    } catch (_) { /* Storage may be unavailable in private browsing. */ }
    return {};
  }
  document.getElementById('story-opt').hidden = !Object.keys(storyAnswers()).length;

  function updateCity() {
    const market = config.markets.find(m => m.id === fields.city.value);
    const needsLocation = ['IN-OTHER', 'GLOBAL-INTEREST'].includes(market?.id);
    other.required = needsLocation;
    other.disabled = !needsLocation;
    other.parentElement.hidden = !needsLocation;
    other.value = '';
    const options = market?.neighbourhoods || [];
    document.getElementById('local-areas').hidden = !options.length;
    areas.replaceChildren();
    for (const area of options) {
      const label = document.createElement('label');
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.name = 'neighbourhood';
      check.value = area.id;
      const caption = document.createElement('span');
      caption.textContent = area.name;
      label.append(check, caption);
      areas.append(label);
    }
    status.textContent = '';
  }
  fields.city.addEventListener('change', updateCity);
  areas.addEventListener('change', () => {
    const full = areas.querySelectorAll(':checked').length >= config.max_neighbourhoods;
    for (const input of areas.querySelectorAll('input')) input.disabled = full && !input.checked;
    status.textContent = full ? 'Deselect a neighbourhood to choose another.' : '';
  });
  async function loadOptions() {
    retry.hidden = true;
    status.textContent = 'Loading city choices…';
    try {
      const response = await fetch(endpoint + '/config', {signal: AbortSignal.timeout(15000)});
      if (!response.ok) throw Error();
      const data = await response.json();
      if (!data.markets?.length || !data.consent_version || !data.consent_text) throw Error();
      config = data;
      fields.city.replaceChildren(new Option('Choose your city',''));
      for (const m of data.markets) fields.city.add(new Option(m.city, m.id));
      document.getElementById('consent-copy').textContent = data.consent_text;
      document.getElementById('permission').hidden = false;
      document.getElementById('area-hint').textContent = '(optional, up to ' + data.max_neighbourhoods + ')';
      updateCity();
      fields.consent.disabled = fields.city.disabled = submit.disabled = false;
    } catch (_) {
      status.textContent = 'We couldn’t load the waitlist. Try again or contact hello@dhashu.com.';
      retry.hidden = false;
    }
  }
  retry.addEventListener('click', loadOptions);
  fields.email.oninput = () => fields.email.setCustomValidity('');
  other.oninput = () => other.setCustomValidity('');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!config || saving || submit.disabled) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fields.email.value.trim()))
      fields.email.setCustomValidity('Enter a complete email address.');
    if (!other.disabled && !other.value.trim()) other.setCustomValidity('Enter your city and country.');
    if (!form.reportValidity()) return;
    const fd = new FormData(form);
    const payload = {
      name: fd.get('name').trim(), email: fd.get('email').trim(), market_id: fd.get('city'),
      age_band: fd.get('age'), gender: fd.get('gender'), neighbourhoods: fd.getAll('neighbourhood'),
      other_location: (fd.get('other_location') || '').trim(), website: fd.get('website') || '',
      answers: fields.share.checked ? storyAnswers() : {}, survey_version: 'story-v1',
      source: (new URLSearchParams(location.search).get('utm_source') || 'website').slice(0,300),
      consent: fields.consent.checked, consent_version: config.consent_version
    };
    saving = submit.disabled = true;
    status.textContent = 'Saving your details…';
    try {
      const response = await fetch(endpoint, {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify(payload), signal: AbortSignal.timeout(20000)
      });
      const body = await response.json();
      if (!response.ok || body.saved !== true) {
        status.textContent = response.status === 400 ? 'Check your email, location and consent, then try again.' :
          'We couldn’t confirm your registration. Please try again later.';
        return;
      }
      const done = document.getElementById('done');
      document.getElementById('doneSub').textContent = body.message || 'Your interest is recorded.';
      form.reset();
      form.hidden = true;
      done.hidden = false;
      try { sessionStorage.removeItem(storageKey); } catch (_) {}
      done.focus();
    } catch (_) {
      status.textContent = 'We couldn’t confirm your registration. Please try again or contact hello@dhashu.com.';
    } finally {
      saving = submit.disabled = false;
    }
  });
  loadOptions();
})();
