(() => {
  'use strict';
  const items = window.OPPORTUNITIES;
  const characters = window.CHARACTERS || {};
  const openCharacters = (id) => (characters[id] || []).filter(role => role.status === 'open');
  let characterProject = null;
  let characterTrigger = null;
  const $ = (id) => document.getElementById(id);
  const escape = (text) => String(text).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  let saved = new Set();
  try {
    const stored = JSON.parse(localStorage.getItem('mic-check-saved') || '[]');
    if (Array.isArray(stored)) saved = new Set(stored.filter(id => items.some(item => item.id === id)));
  } catch (_) { /* Keep the board usable when local storage is unavailable. */ }
  let category = 'All';
  let toastTimer;
  const getZone = () => $('timezone').value === 'local' ? Intl.DateTimeFormat().resolvedOptions().timeZone : $('timezone').value;
  function status(item, now = Date.now()) {
    if (!item.date) return 'Ongoing';
    if (item.date.length === 10) {
      const today = new Intl.DateTimeFormat('en-CA', {timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(now));
      return today > item.date ? 'Past deadline' : 'Check cutoff';
    }
    if (new Date(item.date).getTime() < now) return 'Past deadline';
    if (item.opens && new Date(item.opens).getTime() > now) return 'Opens 4 Jan';
    return 'Listed open';
  }
  function deadline(item) {
    if (!item.date) return {date:'Ongoing opportunities',time:'Individual listings vary'};
    if (item.date.length === 10) return {date:'1 February 2027',time:'Confirm cutoff with organiser'};
    const value = new Date(item.date);
    const options = {timeZone:getZone()};
    return {
      date:new Intl.DateTimeFormat('en-GB',{...options,day:'numeric',month:'short',year:'numeric'}).format(value),
      time:new Intl.DateTimeFormat('en-GB',{...options,hour:'2-digit',minute:'2-digit',hour12:false,timeZoneName:'short'}).format(value)
    };
  }
  function card(item) {
    const state = status(item);
    const date = deadline(item);
    const color = {'Minecraft':'cat-minecraft','Competitions':'cat-competitions','Platforms':'cat-platforms','Games & fantasy':'cat-games'}[item.category] || '';
    const pressed = saved.has(item.id);
    const roles = openCharacters(item.id);
    const roleButton = roles.length ? `<button class="meet-characters" data-characters="${item.id}"><span class="character-symbol" aria-hidden="true">✦</span><span>Meet the characters</span><b>${roles.length}</b></button>` : '';
    const action = state === 'Past deadline' ? 'View listing' : item.kind === 'Platform' ? 'Explore platform' : item.kind === 'Competition' ? 'View entry details' : 'View audition';
    return `<article class="card ${item.featured ? 'featured' : ''}"><div class="card-top"><div class="category-line"><span class="category-pill ${color}">${escape(item.category)}</span><button class="save" data-save="${item.id}" aria-pressed="${pressed}" aria-label="${pressed ? 'Unsave' : 'Save'} ${escape(item.title)}">${pressed ? '♥' : '♡'}</button></div><h3>${escape(item.title)}</h3><p class="subtitle">${escape(item.subtitle)}</p><p class="card-summary">${escape(item.summary)}</p><div class="mini-tags"><span>${escape(item.access)}</span><span>${escape(item.region)}</span></div></div><div class="deadline"><div><strong>${escape(date.date)}</strong><span>${escape(date.time)}</span></div><span class="status ${state === 'Past deadline' ? 'closed' : state.startsWith('Opens') ? 'upcoming' : ''}">${state}</span></div><details><summary>What you’ll need</summary><p>${escape(item.voice)}</p><ul>${item.needs.map(need=>`<li>${escape(need)}</li>`).join('')}</ul><p class="card-note">${escape(item.note)}</p></details>${roleButton}<div class="card-action"><a class="apply" href="${escape(item.url)}" target="_blank" rel="noopener noreferrer">${action}</a></div></article>`;
  }
  function render() {
    const query = $('search').value.trim().toLowerCase();
    const list = items.filter(item => {
      const roleText = openCharacters(item.id).map(role => [role.name,role.age,role.voice,role.accent,role.traits,role.description].join(' '));
      const text = [item.title,item.subtitle,item.summary,item.voice,item.region,...item.needs,...roleText].join(' ').toLowerCase();
      return (category === 'All' || item.category === category)
        && (!query || text.includes(query))
        && (!$('saved-only').checked || saved.has(item.id))
        && (!$('free-only').checked || /free/i.test(item.access))
        && (!$('uk-only').checked || /\bUK\b/.test(item.region))
        && (!$('hide-closed').checked || status(item) !== 'Past deadline');
    });
    if ($('sort').value === 'az') list.sort((a,b)=>a.title.localeCompare(b.title));
    if ($('sort').value === 'deadline') list.sort((a,b)=>(a.date ? new Date(a.date).getTime() : Infinity) - (b.date ? new Date(b.date).getTime() : Infinity));
    $('cards').innerHTML = list.map(card).join('');
    $('empty').hidden = list.length !== 0;
    $('result-count').innerHTML = `<strong>${list.length}</strong> ${list.length === 1 ? 'opportunity' : 'opportunities'} in your mix`;
    $('saved-count').textContent = saved.size;
    document.querySelectorAll('[data-category]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.category === category));
  }
  function renderCharacters() {
    if (!characterProject) return;
    const query = $('character-search').value.trim().toLowerCase();
    const voice = $('character-voice').value;
    const allRoles = openCharacters(characterProject.id);
    const list = allRoles.filter(role => {
      const text = [role.name, role.age, role.voice, role.type, role.accent, role.traits, role.description, role.note || ''].join(' ').toLowerCase();
      const gender = /^male\b/i.test(role.voice) ? 'male' : /female|feminine/i.test(role.voice) ? 'female' : 'other';
      return (!query || text.includes(query)) && (voice === 'all' || gender === voice);
    });
    $('character-count').textContent = `${list.length} of ${allRoles.length} characters · Open when checked on 16 December 2026`;
    $('character-list').innerHTML = list.map(role => `<details class="character-row"><summary><span class="character-avatar" aria-hidden="true">${escape(role.name.slice(0,1))}</span><span class="character-row-title"><strong>${escape(role.name)}</strong><span>${escape(role.age)} · ${escape(role.voice)} · ${escape(role.type)}</span></span><span class="character-expand" aria-hidden="true">+</span></summary><div class="character-body"><p class="character-description">${escape(role.description)}</p><dl><div><dt>Voice & personality</dt><dd>${escape(role.traits)}</dd></div><div><dt>Accent / language</dt><dd>${escape(role.accent)}</dd></div></dl>${role.note ? `<p class="character-note">${escape(role.note)}</p>` : ''}<a href="${escape(characterProject.url)}" target="_blank" rel="noopener noreferrer" class="character-role-link" aria-label="View official listing for ${escape(role.name)}">Official audition details</a></div></details>`).join('');
    $('character-empty').hidden = list.length !== 0;
  }
  function showCharacters(id, trigger) {
    characterProject = items.find(item => item.id === id);
    if (!characterProject) return;
    characterTrigger = trigger;
    $('character-title').textContent = characterProject.title;
    $('character-intro').textContent = status(characterProject) === 'Past deadline'
      ? 'This project’s deadline has passed. These characters were open at the last source check; confirm any extension with the creator.'
      : 'Find a voice that feels like yours. Tap a character for a short profile and audition notes.';
    $('character-search').value = '';
    $('character-voice').value = 'all';
    $('character-source').href = characterProject.url;
    renderCharacters();
    $('character-dialog').showModal();
    document.body.classList.add('dialog-open');
  }
  $('character-search').addEventListener('input', renderCharacters);
  $('character-voice').addEventListener('change', renderCharacters);
  $('close-characters').addEventListener('click', () => $('character-dialog').close());
  $('character-dialog').addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    characterTrigger?.focus();
  });
  $('character-dialog').addEventListener('click', event => {
    if (event.target !== $('character-dialog')) return;
    const bounds = $('character-dialog').getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) $('character-dialog').close();
  });
  function reset() {
    category = 'All';
    $('search').value = '';
  ['uk-only','free-only','saved-only'].forEach(id=>$(id).checked=false);
    $('hide-closed').checked=true;
    $('sort').value='curated';
    render();
  }
  $('category-filters').addEventListener('click',event=>{
    const button=event.target.closest('[data-category]');
    if (!button) return;
    category=button.dataset.category;
    render();
  });
  $('cards').addEventListener('click',event=>{
    const roleButton = event.target.closest('[data-characters]');
    if (roleButton) {
      showCharacters(roleButton.dataset.characters, roleButton);
      return;
    }
    const button=event.target.closest('[data-save]');
    if (!button) return;
    const id=button.dataset.save;
    if(saved.has(id)) saved.delete(id); else saved.add(id);
    let message = saved.has(id) ? 'Saved to your picks on this device' : 'Removed from your picks';
    try {localStorage.setItem('mic-check-saved',JSON.stringify([...saved]));}
    catch (_) {message='Saved for this visit. Device storage is unavailable.';}
    if ($('saved-only').checked) render();
    else {
      const selected=saved.has(id);
      button.textContent=selected?'♥':'♡';
      button.setAttribute('aria-pressed',selected);
      button.setAttribute('aria-label',`${selected?'Unsave':'Save'} ${items.find(item=>item.id===id).title}`);
      $('saved-count').textContent=saved.size;
    }
    $('toast').textContent=message;
    $('toast').classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2300);
  });
  ['uk-only','free-only','saved-only','hide-closed','sort','timezone'].forEach(id=>$(id).addEventListener('change',render));
  $('search').addEventListener('input',render);
  $('reset').addEventListener('click',reset);
  $('empty-reset').addEventListener('click',reset);
  $('saved-nav').addEventListener('click',()=>{
    reset();
    $('saved-only').checked=true;
    $('hide-closed').checked=false;
    render();
    $('opportunities').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='/' && !$('character-dialog').open && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)) {
      event.preventDefault(); $('search').focus();
    }
  });
  render();
})();
