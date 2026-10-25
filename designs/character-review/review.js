'use strict';
(() => {
  const characters = [
    { id: 'aki', name: 'Aki', role: 'The inventive spark', direction: 'A stronger workbench lean and grin, with believable hands and a useful little tool. The ponytail clips at the left and the lower forearm is tight. Give the next revision 5–8% more breathing room.' },
    { id: 'hana', name: 'Hana', role: 'The thoughtful organizer', direction: 'The clearest upgrade: an angled notebook, a writing hand and a warm, readable face. Check that the pencil tip actually meets the page in the final crop.' },
    { id: 'nagi', name: 'Nagi', role: 'The restless challenger', direction: 'The raised brow, left glance and braids feel distinctly Nagi. Headphones and controller compete for attention; prioritize her face and the headphone hand in the app crop.' },
    { id: 'reina', name: 'Reina', role: 'The creative authority', direction: 'The tailored silhouette and folio action give her quiet authority. Her identity stays close to the original, intentionally. The right folio corner is tight; compare the gray pages under the desk tint.' },
  ];
  const storageKey = 'nightshift-portrait-review-v1';
  const empty = () => Object.fromEntries(characters.map(c => [c.id, { preference: '', notes: '' }]));
  const validPreferences = ['', 'candidate', 'original', 'revise'];
  let state = empty(), selected = 'aki', surface = 'paper', history = [], storageAvailable = true;
  const $ = id => document.getElementById(id);
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    for (const c of characters) if (saved?.[c.id]) state[c.id] = { preference: validPreferences.includes(saved[c.id].preference) ? saved[c.id].preference : '', notes: typeof saved[c.id].notes === 'string' ? saved[c.id].notes.slice(0, 20000) : '' };
  } catch { storageAvailable = false; }
  const snapshot = () => { history.push(JSON.stringify(state)); if (history.length > 30) history.shift(); $('undo').disabled = false; };
  const save = message => {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); storageAvailable = true; } catch { storageAvailable = false; }
    $('save-status').textContent = storageAvailable ? message || 'Saved on this device' : 'Device storage unavailable. Export notes to keep them.';
    renderTabs();
  };
  function renderTabs() {
    $('character-tabs').replaceChildren(...characters.map(c => {
      const button = document.createElement('button'); button.className = 'character-tab'; button.type = 'button'; button.dataset.character = c.id;
      button.setAttribute('aria-pressed', String(c.id === selected)); button.setAttribute('aria-label', `${c.name}${state[c.id].preference ? ', preference recorded' : ''}`);
      const copy = document.createElement('span'), name = document.createElement('span'), role = document.createElement('span');
      name.className = 'name'; name.textContent = c.name; role.className = 'role'; role.textContent = c.role; copy.append(name, role); button.append(copy);
      if (state[c.id].preference) { const marker = document.createElement('span'); marker.className = 'review-marker'; marker.textContent = '✓'; marker.setAttribute('aria-hidden', 'true'); button.append(marker); }
      button.addEventListener('click', () => { selected = c.id; render(); document.querySelector(`[data-character="${c.id}"]`).focus(); }); return button;
    }));
    $('progress').textContent = `${characters.filter(c => state[c.id].preference).length} of 4 preferences recorded`;
  }
  function render() {
    const c = characters.find(c => c.id === selected);
    renderTabs(); $('character-title').textContent = c.name; $('character-role').textContent = c.role; $('preference-name').textContent = c.name; $('direction').textContent = c.direction;
    for (const version of ['original', 'candidate']) {
      $(version).src = version === 'original' ? `../../public/art/gesture/${c.id}-portrait.png` : `assets/${c.id}-candidate.png`;
      $(version).alt = `${c.name} ${version === 'original' ? 'original portrait' : 'new portrait candidate'}`;
      $(`${version}-open`).setAttribute('aria-label', `Enlarge ${version === 'original' ? 'original' : 'new'} ${c.name} portrait`);
    }
    $('notes').value = state[selected].notes;
    document.querySelectorAll('[name="preference"]').forEach(input => input.checked = input.value === state[selected].preference);
    $('save-status').textContent = storageAvailable ? 'Notes save on this device' : 'Device storage unavailable. Export notes to keep them.';
  }
  function preview() {
    $('art-pair').classList.toggle('desk', surface === 'desk'); $('art-pair').classList.toggle('crop', $('crop').checked);
    $('preview-note').textContent = surface === 'desk' ? 'Monochrome ink preview on the Undertow desk. White paper is blended out for comparison; this is a visual simulation.' : 'Natural white paper. Enlarge either drawing to inspect the linework.';
    if ($('crop').checked) $('preview-note').textContent += ' App crop is an approximate framing study.';
  }
  document.querySelectorAll('[name="surface"]').forEach(input => input.addEventListener('change', () => { surface = input.value; preview(); }));
  $('crop').addEventListener('change', preview);
  document.querySelectorAll('[name="preference"]').forEach(input => input.addEventListener('change', () => { snapshot(); state[selected].preference = input.value; save(); }));
  let noteSession = false;
  $('notes').addEventListener('focus', () => { noteSession = false; });
  $('notes').addEventListener('input', () => { if (!noteSession) { snapshot(); noteSession = true; } state[selected].notes = $('notes').value; save(); });
  $('clear-character').addEventListener('click', () => { snapshot(); state[selected] = { preference: '', notes: '' }; save('Review cleared. Undo is available.'); const message = $('save-status').textContent; render(); $('save-status').textContent = message; });
  $('reset').addEventListener('click', () => { snapshot(); state = empty(); save(); render(); $('save-status').textContent = 'All reviews reset. Undo is available.'; });
  $('undo').addEventListener('click', () => { if (!history.length) return; state = JSON.parse(history.pop()); save(); render(); $('undo').disabled = !history.length; $('save-status').textContent = 'Previous review restored'; });
  for (const version of ['original', 'candidate']) $(`${version}-open`).addEventListener('click', () => {
    const c = characters.find(c => c.id === selected); $('dialog-title').textContent = `${c.name} / ${version === 'original' ? 'Original' : 'New gesture'}`;
    $('dialog-image').src = $(version).src; $('dialog-image').alt = $(version).alt; $('art-dialog').showModal();
  });
  $('close-dialog').addEventListener('click', () => $('art-dialog').close());
  $('art-dialog').addEventListener('click', event => { if (event.target === $('art-dialog')) { const r = $('art-dialog').getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) $('art-dialog').close(); } });
  $('export').addEventListener('click', () => {
    const labels = { candidate: 'Prefer new gesture', original: 'Keep original', revise: 'Revise further', '': 'Not reviewed' };
    const text = ['# Nightshift portrait review', '', 'Candidates only. These preferences do not approve or install artwork.', '', ...characters.flatMap(c => [`## ${c.name}`, '', `Preference: ${labels[state[c.id].preference]}`, '', state[c.id].notes || '(No notes)', '', `Art direction: ${c.direction}`, '', `Original: public/art/gesture/${c.id}-portrait.png`, `Candidate: designs/character-review/assets/${c.id}-candidate.png`, '']), 'Prompts and provenance: designs/character-review/prompts.json', ''].join('\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' })), link = document.createElement('a'); link.href = url; link.download = 'nightshift-portrait-review.md'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    $('save-status').textContent = 'Review notes exported';
  });
  render();
})();
