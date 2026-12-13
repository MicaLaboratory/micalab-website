// Image galleries: <ul class="gallery"> of <li><a href="full.jpg" data-caption="…"><img src="thumb.jpg" alt="…"></a></li>.
// Clicking a thumbnail opens the full image in a lightbox, with the thumbnail's alt
// text and the optional caption. Previous / next (buttons or arrow keys) stay within
// that gallery; Escape, the close button or the backdrop close it. Without JS the
// links open the image itself. Galleries can arrive after load (copied in by
// previews.js), so clicks are handled on the document.
(function () {
  let dlg, img, cap, count, items = [], index = 0, opener = null;

  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.innerHTML =
      '<button class="lb-close" type="button" aria-label="Close"><i class="fa fa-xmark" aria-hidden="true"></i></button>' +
      '<figure><img alt=""><figcaption><span class="lb-cap"></span> <span class="lb-count"></span></figcaption></figure>' +
      '<button class="lb-prev" type="button" aria-label="Previous image"><i class="fa fa-chevron-left" aria-hidden="true"></i></button>' +
      '<button class="lb-next" type="button" aria-label="Next image"><i class="fa fa-chevron-right" aria-hidden="true"></i></button>';
    document.body.append(dlg);
    img = dlg.querySelector('img');
    cap = dlg.querySelector('.lb-cap');
    count = dlg.querySelector('.lb-count');
    dlg.querySelector('.lb-close').addEventListener('click', function () { dlg.close(); });
    dlg.querySelector('.lb-prev').addEventListener('click', function () { show(index - 1); });
    dlg.querySelector('.lb-next').addEventListener('click', function () { show(index + 1); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
    });
    dlg.addEventListener('close', function () {
      img.removeAttribute('src');
      if (opener && opener.isConnected) opener.focus();
    });
  }

  function show(i) {
    index = (i + items.length) % items.length;
    const a = items[index];
    img.src = a.href;
    img.alt = a.querySelector('img').alt;
    cap.textContent = a.dataset.caption || '';
    count.textContent = '(' + (index + 1) + ' of ' + items.length + ')';
    dlg.setAttribute('aria-label', 'Image ' + (index + 1) + ' of ' + items.length);
  }

  document.addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // let new-tab clicks through
    const a = e.target.closest('.gallery a');
    if (!a) return;
    e.preventDefault();
    if (!dlg) build();
    opener = a;
    items = Array.from(a.closest('.gallery').querySelectorAll('a'));
    show(items.indexOf(a));
    dlg.showModal();
  });
})();
