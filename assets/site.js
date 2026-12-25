(function(){
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function(s, r){ return (r || document).querySelector(s); }, $$ = function(s, r){ return [].slice.call((r || document).querySelectorAll(s)); };

  /* every silent loop: plays while it is on screen, its button stops it for good */
  function set(box, on, byUser){
    var v = $('video', box), b = $('.clip-btn', box);
    if (byUser) box.dataset.user = on ? 'on' : 'off';
    if (on) { var p = v.play(); if (p && p.catch) p.catch(function(){ b.setAttribute('aria-pressed', 'false'); }); } else v.pause();
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', on ? 'وقّف الفيديو' : 'شغّل الفيديو');
  }
  var loops = $$('[data-loop]');
  loops.forEach(function(box){ $('.clip-btn', box).addEventListener('click', function(){ set(box, $('video', box).paused, true); }); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(en){
        var want = en.isIntersecting && en.intersectionRatio >= .4;
        en.target.dataset.seen = want ? '1' : '';
        if (!want) set(en.target, false);
        else if (en.target.dataset.user === 'on' || (!still && en.target.dataset.user !== 'off')) set(en.target, true);
      });
    }, {threshold: [0, .4]});
    loops.forEach(function(b){ io.observe(b); });
  }

  /* the phone: four screens of the game */
  var ph = $('.phone');
  if (ph) {
    var im = $$('.screens img', ph), at = 0, hold = $('.hold', ph), t = null;
    var next = function(){ im[at].classList.remove('on'); at = (at + 1) % im.length; im[at].classList.add('on'); };
    var run = function(on){ clearInterval(t); t = on ? setInterval(next, 3400) : null; hold.setAttribute('aria-pressed', on ? 'true' : 'false'); hold.setAttribute('aria-label', on ? 'وقّف التصاور' : 'دوّر التصاور'); };
    hold.addEventListener('click', function(){ run(!t); });
    run(!still);
  }

  /* Maroc Simulator: pick a job */
  var st = $('.stage'), data = $('#jobs-data');
  if (st && data) {
    var jobs = JSON.parse(data.textContent), sv = $('video', st), btns = $$('.job');
    var pick = function(id){
      var j = jobs[id]; if (!j) return;
      btns.forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.job === id ? 'true' : 'false'); });
      $('h3', st).textContent = j.name; $('.say', st).textContent = j.line;
      sv.poster = 'media/' + id + '-poster.jpg'; sv.src = 'media/' + id + '.mp4';
      sv.setAttribute('aria-label', 'فيديو من اللعبة: ' + j.name);
      $$('.shot', st).forEach(function(a, n){ a.href = 'img/' + id + '-' + (n + 1) + '-1600.webp'; var i = $('img', a); i.src = 'img/' + id + '-' + (n + 1) + '-640.webp'; i.alt = j.name + '، تصويرة ' + (n + 1); a.setAttribute('aria-label', 'كبّر: ' + i.alt); });
      var box = $('[data-loop]', st);
      if (box.dataset.seen && box.dataset.user !== 'off' && (!still || box.dataset.user === 'on')) set(box, true); else set(box, false);
    };
    btns.forEach(function(b){ b.addEventListener('click', function(){ pick(b.dataset.job); try { history.replaceState(null, '', '#' + b.dataset.job); } catch (e) {} }); });
    var h = decodeURIComponent(location.hash.slice(1));
    if (jobs[h]) { pick(h); $('#jobs').scrollIntoView(); }
  }

  /* MAROC 2.0: the 35 names and the hours of the day */
  var say = $('.say2');
  if (say) $$('.names button').forEach(function(b, n, all){ b.addEventListener('click', function(){ all.forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); say.textContent = b.dataset.line; }); });
  var day = $('.day');
  if (day) {
    var r = $('input', day), out = $('output', day), pics = $$(':scope > img', day), where = $('.where', day);
    var show = function(){
      var i = +r.value;
      pics.forEach(function(p, n){ p.classList.toggle('on', n === i); if (Math.abs(n - i) < 2 && p.dataset.src) { p.src = p.dataset.src; p.removeAttribute('data-src'); } });
      out.textContent = pics[i].dataset.h; where.textContent = pics[i].alt; r.setAttribute('aria-valuetext', pics[i].dataset.h + '، ' + pics[i].alt);
    };
    r.addEventListener('input', show); show();
  }

  /* the trailer is asked from YouTube only after a click */
  var pl = $('.play');
  if (pl) pl.addEventListener('click', function(){
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + pl.dataset.yt + '?autoplay=1&rel=0'; f.title = 'التريلر ديال MAROC 2.0';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
    pl.parentNode.replaceChildren(f); f.focus();
  });

  var dlg = $('dialog.zoom');
  if (dlg && dlg.showModal) {
    var big = $('img', dlg);
    document.addEventListener('click', function(ev){
      var a = ev.target.closest && ev.target.closest('a[data-zoom]'); if (!a) return;
      ev.preventDefault(); big.src = a.href; big.alt = $('img', a).alt; dlg.showModal();
    });
    dlg.addEventListener('click', function(ev){ if (ev.target === dlg || ev.target.tagName === 'BUTTON') dlg.close(); });
  }
})();
