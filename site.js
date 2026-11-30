(function () {
  var LIVE = /(^|\.)themiddlehq\.com$/.test(location.hostname);
  var ENDPOINT = LIVE ? 'https://docs.google.com/forms/d/e/1FAIpQLSfgSjjYCxX2RAIknCFmesqRIJWv7he8aVsnyrC_NsoXHZBsgw/formResponse' : '';
  var IDS = { side: 1036431291, name: 330221126, company: 982517065, email: 681632929, product: 503736869, budget: 1534175780, notes: 869310200, phone: 1794253894 };
  var tabs = [document.getElementById('tab-business'), document.getElementById('tab-provider')];
  var head = document.querySelector('#contact h2');
  var T0 = Date.now(), human = false;
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, function () { human = true; }, { passive: true });
  });
  function sentToday() {
    try {
      var d = JSON.parse(localStorage.getItem('tm_sent') || '{}'), day = new Date().toISOString().slice(0, 10);
      return d.day === day ? d.n : 0;
    } catch (e) { return 0; }
  }
  function countSend() {
    try { localStorage.setItem('tm_sent', JSON.stringify({ day: new Date().toISOString().slice(0, 10), n: sentToday() + 1 })); } catch (e) {}
  }
  function show(which) {
    tabs.forEach(function (t) {
      var on = t.id === 'tab-' + which;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    head.textContent = which === 'provider' ? 'Become a partner.' : 'Request a free introduction.';
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { show(t.id.replace('tab-', '')); }); });
  document.querySelectorAll('a[href="#contact"][data-side]').forEach(function (a) {
    a.addEventListener('click', function () { show(a.dataset.side); });
  });
  document.querySelectorAll('.enq form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = form.querySelector('.msg'), btn = form.querySelector('.sendbtn'), ok = true, first = null;
      form.querySelectorAll('[required]').forEach(function (f) {
        var bad = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value.trim()));
        f.classList.toggle('bad', bad);
        if (bad) { ok = false; first = first || f; }
      });
      msg.hidden = false;
      if (!ok) { msg.textContent = 'A couple of boxes still need filling in.'; first.focus(); return; }
      if (form.website.value) { msg.textContent = 'Sent.'; return; }
      if (!human) { msg.textContent = 'Sent.'; return; }
      if (Date.now() - T0 < 3000) { msg.textContent = 'That was quick. Wait a moment and press send again.'; return; }
      var free = ['product', 'notes'].map(function (k) { return form[k] ? form[k].value : ''; }).join(' ');
      if ((free.match(/https?:\/\/|www\./gi) || []).length > 2) { msg.textContent = 'Please take the links out and send again, or email enquire@themiddlehq.com.'; return; }
      if (sentToday() >= 3) { msg.textContent = 'You have already sent this today. Email enquire@themiddlehq.com if it is urgent.'; return; }
      var thanks = 'Got it. We will come back to you fast, and call if you left a number.';
      if (!ENDPOINT) { msg.textContent = 'Preview only, nothing was sent. On the live site this says: ' + thanks; return; }
      var body = new URLSearchParams();
      body.append('entry.' + IDS.side, form.dataset.side);
      Object.keys(IDS).forEach(function (k) { if (k !== 'side' && IDS[k] && form[k] && form[k].value.trim()) body.append('entry.' + IDS[k], form[k].value.trim().slice(0, 2000)); });
      btn.disabled = true; btn.textContent = 'Sending';
      fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', body: body }).then(function () {
        countSend(); msg.textContent = thanks; form.reset(); btn.textContent = 'Sent';
      }, function () {
        btn.disabled = false; btn.textContent = 'Try again';
        msg.textContent = 'That did not send. Try again, or email enquire@themiddlehq.com.';
      });
    });
  });
})();
