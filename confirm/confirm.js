/*
 * The page a Vireo confirm mail links to: https://vireotrain.app/confirm/#code=123456&email=a%40b.com
 *
 * Everything travels after the "#", so it never reaches the web server or its log, and a mail scanner that
 * opens the link (it runs no script) uses nothing up. The code is shown with "Copy code", and "Open Vireo"
 * hands it to the app as vireo://confirm-email#code=...&email=... (the app's ConfirmLink parser).
 *
 * The fragment is taken off the address bar after it is read, so the code does not sit in a screenshot or in
 * the history that is synced to other devices. A plus in an address is a plus: it is never read as a space.
 */
(function () {
  'use strict';

  var ready = document.getElementById('ready');
  var missing = document.getElementById('missing');

  function fields(fragment) {
    var out = {};
    fragment.split('&').forEach(function (part) {
      var i = part.indexOf('=');
      if (i < 1) return;
      try { out[part.slice(0, i)] = decodeURIComponent(part.slice(i + 1)); } catch (e) { /* skip a broken part */ }
    });
    return out;
  }

  var f = fields(location.hash.replace(/^#/, ''));
  var code = (f.code || '').trim();
  var email = (f.email || '').trim();
  var valid = /^[0-9]{6,10}$/.test(code) && email.length > 2 && email.length <= 320 && email.indexOf('@') > 0;

  if (history.replaceState && location.hash) history.replaceState(null, '', location.pathname);

  if (!valid) { missing.hidden = false; return; }

  document.getElementById('address').textContent = email;
  document.getElementById('code').textContent = code;
  ready.hidden = false;

  var open = document.getElementById('open');
  open.href = 'vireo://confirm-email#code=' + encodeURIComponent(code) + '&email=' + encodeURIComponent(email);
  // Vireo is an Android app: on a laptop the button would do nothing, so it only shows on Android.
  open.hidden = !/Android/i.test(navigator.userAgent);

  var copy = document.getElementById('copy');
  var status = document.getElementById('copied');
  var timer;
  function said(text, ok) {
    status.textContent = text;
    // data-state only tells the stylesheet which mark and colour to give the message and the button
    status.dataset.state = ok ? 'ok' : 'fail';
    copy.dataset.state = ok ? 'ok' : '';
    clearTimeout(timer);
    timer = setTimeout(function () {
      status.textContent = '';
      delete status.dataset.state;
      delete copy.dataset.state;
      copy.textContent = 'Copy code';
    }, 3000);
  }
  function fallbackCopy() {
    var field = document.createElement('textarea');
    field.value = code;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    var done = false;
    try { done = document.execCommand('copy'); } catch (e) { done = false; }
    document.body.removeChild(field);
    return done;
  }
  copy.addEventListener('click', function () {
    var shown = function (ok) {
      copy.textContent = ok ? 'Copied' : 'Copy code';
      said(ok ? 'Code copied. Paste it in Vireo.' : 'Copying did not work. Press and hold the code to copy it.', ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(function () { shown(true); }, function () { shown(fallbackCopy()); });
    } else {
      shown(fallbackCopy());
    }
  });
})();
