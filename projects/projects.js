// Project tiles (on /projects/ and in the landing page preview). A tile that links to
// a project page is an ordinary link. Placeholder tiles (data-soon) open a short
// "coming soon" pop-up. Tiles can arrive after load (the landing preview), so clicks
// are handled on the document.
document.addEventListener('DOMContentLoaded', function () {
  const dlg = document.querySelector('.pop');
  if (!dlg) return;
  const body = dlg.querySelector('.pop-body');
  let opener = null;

  document.addEventListener('click', function (e) {
    const tile = e.target.closest('.ptile[data-soon]');
    if (!tile) return;
    opener = tile;
    const name = tile.querySelector('.pname').textContent;
    const box = document.createElement('div');
    box.className = 'pop-soon';
    const h = document.createElement('h2');
    h.textContent = name;
    const p = document.createElement('p');
    p.textContent = 'Details of this project are coming soon.';
    box.append(h, p);
    body.replaceChildren(box);
    dlg.setAttribute('aria-label', name);
    dlg.showModal();
  });

  dlg.querySelector('.pop-close').addEventListener('click', function () { dlg.close(); });
  // Close when the backdrop (outside the panel) is clicked
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () {
    body.replaceChildren();
    if (opener && opener.isConnected) opener.focus();
  });
});
