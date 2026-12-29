// People pop-ups. Clicking a portrait or name opens a pop-up with the person's photo,
// role, bio and links, read from the hidden .pbio inside their card. The same links
// also show as icons under each name. /people/#their-id opens that person's pop-up.
document.addEventListener('DOMContentLoaded', function () {
  const grid = document.querySelector('.people[data-preview="team"]');
  const dlg = document.querySelector('.pop.person');
  if (!grid || !dlg) return;
  const body = dlg.querySelector('.pop-body');
  const cards = [...grid.querySelectorAll(':scope > div[id]')];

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
  const nameOf = card => card.querySelector('b').textContent;

  // The person's links: icons only (under the name) or with their labels (in the pop-up)
  function links(card, labelled) {
    const items = [...card.querySelectorAll('.pbio .plinks a')].map(a => {
      const href = a.getAttribute('href'), label = a.textContent.trim();
      const icon = `<i class="${iconFor(href)}" aria-hidden="true"></i>`;
      return labelled
        ? `<li><a href="${href}">${icon}${label}</a></li>`
        : `<li><a href="${href}" title="${label}" aria-label="${nameOf(card)}: ${label}">${icon}</a></li>`;
    }).join('');
    return items && `<ul class="${labelled ? 'plabels' : 'picons'}">${items}</ul>`;
  }

  function show(card) {
    const bio = card.querySelector('.pbio');
    // A fuller role line for the pop-up (p.prole in .pbio), or the card's own
    const role = (bio.querySelector('.prole') || card.querySelector('span')).cloneNode(true);
    role.querySelectorAll('br').forEach(br => br.replaceWith(' '));
    const paras = [...bio.querySelectorAll('p:not(.prole)')].map(p => p.outerHTML).join('');
    body.innerHTML = `<div class="pcard"><img src="${card.querySelector('img').getAttribute('src')}" alt="">
      <div><h2>${nameOf(card)}</h2><p class="prole">${role.innerHTML}</p>${paras}${links(card, true)}</div></div>`;
    dlg.setAttribute('aria-label', nameOf(card));
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    history.replaceState(null, '', '#' + card.id);
  }

  cards.forEach(card => {
    const btn = card.querySelector('.pbtn');
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-label', 'About ' + nameOf(card));
    card.querySelector('.pbio').insertAdjacentHTML('beforebegin', links(card, false));
  });

  // The portrait is also a link to /people/#id, for the landing page
  grid.addEventListener('click', function (e) {
    const hit = e.target.closest('.pbtn, .people > div[id] > b');
    if (!hit || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const card = hit.closest('div[id]');
    show(card);
    // Closing puts focus back on the portrait. Show the focus ring there only for
    // keyboard users (a click made with the keyboard has detail 0).
    card.querySelector('.pbtn').classList.toggle('quiet', e.detail > 0);
  });
  grid.addEventListener('focusout', function (e) {
    if (!dlg.open) e.target.classList.remove('quiet');
  });
  dlg.querySelector('.pop-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); // the backdrop
  dlg.addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));

  // /people/#their-id
  function fromHash() {
    const card = location.hash && cards.find(c => '#' + c.id === location.hash);
    if (card) show(card);
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
});
