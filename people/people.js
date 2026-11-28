// People drawer. Resting the mouse on a portrait (or tapping, clicking or tabbing to it)
// opens a drawer under that row with the person's photo, role, bio and links, read
// from the hidden .pbio inside their card. Along a row only the content swaps; on
// another row the page scrolls to keep the person under the mouse. Everyone else is
// tinted while it's open. It closes when the mouse leaves the team, or with ✕,
// Escape or a click elsewhere. /people/#their-id opens a person's drawer.
document.addEventListener('DOMContentLoaded', function () {
  const grid = document.querySelector('.people[data-preview="team"]');
  if (!grid) return;
  const HOVER_OPEN = 60, HOVER_SWITCH = 40, LEAVE_CLOSE = 350; // ms
  const cards = [...grid.querySelectorAll(':scope > div[id]')];
  let open = null, hoverT, leaveT;

  // Link icons, chosen from the address (email first, as UWE addresses also match uwe.ac.uk)
  const KINDS = [
    [/^mailto:/, 'fa-solid fa-envelope'],
    [/linkedin\.com/, 'fa-brands fa-linkedin-in'], [/scholar\.google/, 'fa-solid fa-graduation-cap'],
    [/github\.com/, 'fa-brands fa-github'], [/youtube\.com|youtu\.be/, 'fa-brands fa-youtube'],
    [/uwe\.ac\.uk/, 'fa-solid fa-building-columns'],
    [/orcid\.org/, 'fa-brands fa-orcid'], [/instagram\.com/, 'fa-brands fa-instagram'],
    [/bsky\.app/, 'fa-brands fa-bluesky'], [/soundcloud\.com/, 'fa-brands fa-soundcloud'],
    [/vimeo\.com/, 'fa-brands fa-vimeo-v'],
  ];
  const iconFor = href => (KINDS.find(([re]) => re.test(href)) || [0, 'fa-solid fa-globe'])[1];

  function content(card) {
    const name = card.querySelector('b').textContent;
    const bio = card.querySelector('.pbio');
    // A fuller role line for the drawer (p.prole in .pbio), or the card's own
    const role = (bio.querySelector('.prole') || card.querySelector('span')).cloneNode(true);
    role.querySelectorAll('br').forEach(br => br.replaceWith(' '));
    const paras = [...bio.querySelectorAll('p:not(.prole)')].map(p => p.outerHTML).join('');
    const links = [...bio.querySelectorAll('.plinks a')].map(a => {
      const label = a.textContent.trim();
      return `<a href="${a.getAttribute('href')}" title="${label}" aria-label="${name}: ${label}"><i class="${iconFor(a.getAttribute('href'))}" aria-hidden="true"></i></a>`;
    }).join('');
    const img = card.querySelector('img');
    return `<div class="dcontent"><img src="${img.getAttribute('src')}" alt="">
      <div class="dbio"><h2>${name}</h2><p class="drole">${role.innerHTML}</p>${paras}
      ${links ? `<div class="dlinks">${links}</div>` : ''}</div></div>`;
  }

  function mark(card) {
    cards.forEach(c => {
      c.classList.toggle('on', c === card);
      c.querySelector('.pbtn').setAttribute('aria-expanded', c === card ? 'true' : 'false');
    });
    grid.classList.toggle('picking', !!card);
  }

  function close() {
    clearTimeout(hoverT);
    grid.querySelector('.drawer')?.remove();
    if (open) history.replaceState(null, '', location.pathname + location.search);
    open = null; mark(null);
  }

  function show(card) {
    clearTimeout(hoverT);
    if (card === open) return;
    let d = grid.querySelector('.drawer');
    const all = [...grid.children].filter(c => !c.classList.contains('drawer'));
    const row = all.filter(c => c.offsetTop === card.offsetTop);
    const g = grid.getBoundingClientRect(), r = card.getBoundingClientRect();
    const x = (r.left + r.width / 2 - g.left) + 'px'; // the notch points here

    if (d && open && row.includes(open)) {
      // Same row: swap the content in place; the height eases to fit
      const box = d.querySelector('.din'), h0 = box.offsetHeight;
      box.querySelector('.dcontent').outerHTML = content(card);
      const h1 = box.offsetHeight;
      box.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 160, easing: 'cubic-bezier(.2,.8,.2,1)' });
      box.querySelector('.dcontent').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 });
    } else {
      // Another row: move the drawer, then scroll so the person stays under the mouse
      const before = r.top;
      d?.remove();
      d = document.createElement('div');
      d.className = 'drawer';
      d.id = 'people-drawer';
      d.style.setProperty('--x', x);
      d.innerHTML = `<span class="notch"></span><div class="din">${content(card)}<button class="dclose" type="button" aria-label="Close"><i class="fa fa-xmark" aria-hidden="true"></i></button></div>`;
      row[row.length - 1].after(d);
      const after = card.getBoundingClientRect().top;
      if (after !== before) window.scrollBy({ top: after - before, behavior: 'instant' });
      d.querySelector('.din').animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 150, easing: 'ease-out' });
      d.querySelector('.dclose').addEventListener('click', function () {
        const c = open; close(); c?.querySelector('.pbtn').focus();
      });
    }
    d.style.setProperty('--x', x); // along a row, the notch slides across
    open = card; mark(card);
    history.replaceState(null, '', '#' + card.id);
  }

  cards.forEach(c => c.querySelector('.pbtn').setAttribute('aria-controls', 'people-drawer'));

  // Hover: a short pause before opening, so passing over doesn't trigger it
  grid.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(leaveT);
    const card = cards.find(c => c.contains(e.target)); // not the drawer, which sits among them
    clearTimeout(hoverT);
    if (card && card !== open) hoverT = setTimeout(() => show(card), open ? HOVER_SWITCH : HOVER_OPEN);
  });
  grid.addEventListener('pointerleave', function (e) {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(hoverT);
    leaveT = setTimeout(close, LEAVE_CLOSE);
  });

  // Click and tap (the portrait is also a link to /people/#id, for the landing page)
  grid.addEventListener('click', function (e) {
    const hit = e.target.closest('.pbtn, .people > div[id] > b');
    if (!hit) return;
    e.preventDefault();
    const card = cards.find(c => c.contains(hit));
    if (card === open && e.pointerType !== 'mouse') close(); else show(card);
  });
  grid.addEventListener('focusin', function (e) {
    if (e.target.matches('.pbtn:focus-visible')) show(e.target.closest('div[id]'));
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && open) { const c = open; close(); c.querySelector('.pbtn').focus(); }
  });
  document.addEventListener('click', function (e) { if (open && !grid.contains(e.target)) close(); });
  window.addEventListener('resize', function () { if (open) { const c = open; close(); show(c); } });

  // /people/#their-id
  const start = location.hash && cards.find(c => '#' + c.id === location.hash);
  if (start) show(start);
});
