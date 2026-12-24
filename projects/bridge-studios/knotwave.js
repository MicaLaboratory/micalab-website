// The Bridge knot, top-left, whose nine lines run down out of the knot and
// ease into a waveform that sweeps across the whole page (calm at the top,
// livelier further down). Drawn to the page's real size so the arcs stay round;
// redrawn when the page changes size. Decorative only.
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function f(v) { return Math.round(v * 10) / 10; }
  function ss(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }

  function draw(svg, W, H) {
    var s = Math.max(5, Math.min(9, W / 170));   // line spacing in px
    var k = s / 15.96;                            // knot units (from the slide template) to px
    var n = 9, d = [], i;
    var arc = function (r, sweep, x, y) { return r > 0 ? ' A' + f(r) + ' ' + f(r) + ' 0 0 ' + sweep + ' ' + f(x) + ' ' + f(y) : ' L' + f(x) + ' ' + f(y); };
    for (i = 0; i < n; i++) {
      var o = 15.96 * i;
      // down from the top, curving right into the knot
      d.push('M' + f((91.2 + o) * k) + ' -2 L' + f((91.2 + o) * k) + ' ' + f(273.6 * k) + arc((127.68 - o) * k, 0, 218.88 * k, (401.28 - o) * k));
      // in from the left edge
      d.push('M-2 ' + f((430.92 + o) * k) + ' L' + f(218.88 * k) + ' ' + f((430.92 + o) * k));
      // the half-circles on the right
      d.push('M' + f(330.6 * k) + ' ' + f((396.72 - o) * k) + arc((15.96 + o) * k, 1, (346.56 + o) * k, 412.68 * k) + arc((15.96 + o) * k, 1, 330.6 * k, (428.64 + o) * k));
    }
    // the arch whose lines run down out of the knot and become the waveform
    var y0 = 581.4 * k, span = Math.max(1, H - y0), cyc = span / 1700;
    var centre = W * 0.46, amp = W * 0.3, x0 = 218.88 * k;
    for (i = 0; i < n; i++) {
      var o2 = 15.96 * i, p = 'M' + f(202.92 * k) + ' ' + f((257.64 - o2) * k) + arc((15.96 + o2) * k, 1, (218.88 + o2) * k, 273.6 * k);
      for (var y = y0; y <= H + 12; y += 6) {
        var t = (y - y0) / span, ramp = ss((y - y0) / 900);
        var xc = x0 + (centre - x0) * ss((y - y0) / 1400) + amp * ramp * Math.sin(2 * Math.PI * cyc * t);
        var wild = s * 2.6 * Math.pow(t, 1.5) * Math.sin(2 * Math.PI * cyc * 1.7 * t + i * 0.55 + 1.3 * Math.sin(2 * Math.PI * cyc * 0.6 * t + i * 0.3));
        p += ' L' + f(xc + i * s + wild) + ' ' + f(y);
      }
      d.push(p);
    }
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = '<path d="' + d.join(' ') + '"/>';
  }

  document.addEventListener('DOMContentLoaded', function () {
    var main = document.getElementById('main');
    if (!main) return;
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'knotwave');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    main.insertBefore(svg, main.firstChild);
    var lastW = 0, lastH = 0, timer;
    function update() {
      var W = main.clientWidth, H = main.clientHeight;
      if (Math.abs(W - lastW) < 2 && Math.abs(H - lastH) < 2) return;
      lastW = W; lastH = H; draw(svg, W, H);
    }
    update();
    if (window.ResizeObserver) new ResizeObserver(function () { clearTimeout(timer); timer = setTimeout(update, 120); }).observe(main);
    else window.addEventListener('resize', update);
  });
})();
