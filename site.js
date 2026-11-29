(function () {
  var LIVE = /(^|\.)themiddlehq\.com$/.test(location.hostname);
  var ENDPOINT = LIVE ? 'https://docs.google.com/forms/d/e/1FAIpQLSfgSjjYCxX2RAIknCFmesqRIJWv7he8aVsnyrC_NsoXHZBsgw/formResponse' : '';
  var IDS = { side: 1036431291, name: 330221126, company: 982517065, email: 681632929, product: 503736869, budget: 1534175780, notes: 869310200 };
  var tabs = [document.getElementById('tab-business'), document.getElementById('tab-provider')];
  var head = document.querySelector('#contact h2');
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
      var thanks = 'Got it. You will get a reply within one working day, usually within the hour.';
      if (!ENDPOINT) { msg.textContent = 'Preview only, nothing was sent. On the live site this says: ' + thanks; return; }
      var body = new URLSearchParams();
      body.append('entry.' + IDS.side, form.dataset.side);
      Object.keys(IDS).forEach(function (k) { if (k !== 'side' && form[k] && form[k].value.trim()) body.append('entry.' + IDS[k], form[k].value.trim()); });
      btn.disabled = true; btn.textContent = 'Sending';
      fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', body: body }).then(function () {
        msg.textContent = thanks; form.reset(); btn.textContent = 'Sent';
      }, function () {
        btn.disabled = false; btn.textContent = 'Try again';
        msg.textContent = 'That did not send. Try again, or email enquire@themiddlehq.com.';
      });
    });
  });
})();
