/* MLB Lab cleanup 1223 (preview): Ask dialog wording + Full screen link on MLB Lab only,
   lead links without href="#", mobile Free Member bar spacing. Additive; shared scripts untouched. */
(function () {
  'use strict';
  var GS_PAGE = 'game-script.html';

  /* ---------- Ask & Game Script dialog ---------- */
  var TEXT_FIXES = [
    [/Sports Labs Intelligence\s*·\s*We Deliver The Script/g, 'Ask & Game Script'],
    [/5-Pillar Golden-Source Data/g, 'Matchup data'],
    [/Loading 5-Pillar Golden-Source dataset/g, 'Loading matchup data'],
    [/Unable to load Golden-Source feed right now\./g, 'Unable to load matchup data right now.'],
    [/Golden-Source/g, 'verified'],
    [/2-Stage Quant \+ Extended-Thinking Gatekeeper/g, 'Two-step check on every highlighted play'],
    [/2-Stage Validated Matchup Scripts/g, 'Validated matchup scripts'],
    [/5-PILLAR CONFIRMED SPOTS/g, 'CONFIRMED SPOTS'],
    [/5-Pillar/g, 'Matchup'],
    [/5-PILLAR\b/g, 'MATCHUP']
  ];
  function fixText(root) {
    if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) {
      var v = t.nodeValue, o = v;
      for (var i = 0; i < TEXT_FIXES.length; i++) v = v.replace(TEXT_FIXES[i][0], TEXT_FIXES[i][1]);
      if (v !== o) t.nodeValue = v;
    });
    var ph = root.querySelectorAll ? root.querySelectorAll('[placeholder]') : [];
    for (var j = 0; j < ph.length; j++) {
      var p = ph[j].getAttribute('placeholder'), q = p;
      for (var k = 0; k < TEXT_FIXES.length; k++) q = q.replace(TEXT_FIXES[k][0], TEXT_FIXES[k][1]);
      if (q !== p) ph[j].setAttribute('placeholder', q);
    }
  }
  function onGameScriptPage() { return /game-script\.html$/i.test(location.pathname); }
  function fixFullScreen(root) {
    if (!root || !root.querySelectorAll) return;
    var links = root.querySelectorAll('a.sl-intel-fs');
    for (var i = 0; i < links.length; i++) {
      var a = links[i], label = a.textContent || '';
      var m = /open\s+(.+?)\s+Game Script/i.exec(label);
      var sport = m ? m[1].trim().toUpperCase() : '';
      if (sport === 'MLB') {
        var target = onGameScriptPage() ? './game-script.html' : GS_PAGE;
        if (a.getAttribute('href') !== target) a.setAttribute('href', target);
        if (a.target === '_blank') { /* keep */ }
      }
    }
  }
  function fixDialog() {
    var dlg = document.querySelector('.sl-intel-bg');
    if (dlg) { fixText(dlg); fixFullScreen(dlg); }
    /* 1223b: same wording cleanup on the MLB Game Script page body (shared game-script.js output) */
    if (onGameScriptPage()) { var gs = document.getElementById('sl-gs'); if (gs) fixText(gs); }
  }
  function placeStamp() {
    var chip = document.querySelector('.mlb-updated-chip');
    var credit = document.querySelector('.sl-credit');
    if (chip && credit && credit.nextElementSibling !== chip) credit.insertAdjacentElement('afterend', chip);
  }

  /* ---------- Lead links: no dead href="#" ---------- */
  var MAILTO = {
    demo: 'mailto:support@sportslabshq.com?subject=MLB%20Lab%20demo%20request',
    contact: 'mailto:support@sportslabshq.com?subject=MLB%20Lab%20contact',
    support: 'mailto:support@sportslabshq.com?subject=MLB%20Lab%20support'
  };
  function fixLeadLinks() {
    var as = document.querySelectorAll('a[data-lead][href="#"]');
    for (var i = 0; i < as.length; i++) {
      var k = as[i].getAttribute('data-lead');
      as[i].setAttribute('href', MAILTO[k] || MAILTO.contact);
    }
  }

  /* ---------- Mobile Free Member bar: keep content clear of it ---------- */
  function syncBarSpace() {
    var bar = document.querySelector('.sl-bar');
    var h = 0;
    if (bar) {
      var s = getComputedStyle(bar);
      if (s.display !== 'none' && s.visibility !== 'hidden') h = Math.ceil(bar.getBoundingClientRect().height);
    }
    var px = h ? (h + 12) + 'px' : '';
    if (document.body.style.getPropertyValue('--mlb-bar-h') !== (h + 'px')) document.body.style.setProperty('--mlb-bar-h', h + 'px');
    if (h) {
      if (document.body.style.paddingBottom !== px) document.body.style.setProperty('padding-bottom', px, 'important');
    }
    document.body.classList.toggle('mlb-has-bar', !!h);
  }


  var pending = false;
  function run() {
    pending = false;
    try { fixDialog(); } catch (e) {}
    try { fixLeadLinks(); } catch (e) {}
    try { placeStamp(); } catch (e) {}
    try { syncBarSpace(); } catch (e) {}
  }
  function schedule() { if (!pending) { pending = true; setTimeout(run, 30); } }

  function start() {
    run();
    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['href', 'style', 'class'] });
    window.addEventListener('resize', schedule);
    window.addEventListener('orientationchange', schedule);
    setInterval(syncBarSpace, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
