/*
 * The page a Vireo password-reset mail links to: https://vireotrain.app/reset/#<the server's reset link, URL-encoded>
 *
 * Why a page in between: mail programs and scanners open links before the person does, and a reset link opened
 * that way is used up. They do not run script, so the real link only exists once this page has run in a browser.
 * The link sits after the "#", so it never reaches the web server or its log.
 *
 * Only Vireo's own server's reset link is accepted, with Vireo's own return address. Anything else would make this
 * page an open redirect for whoever crafts an address after the "#".
 */
(function () {
  'use strict';

  var HOST = 'dgiiangbeiesjnukrtgk.supabase.co';
  var PATH = '/auth/v1/verify';
  var RETURN_TO = 'vireo://auth-callback';

  var ready = document.getElementById('ready');
  var missing = document.getElementById('missing');

  function target() {
    var raw;
    try { raw = decodeURIComponent(location.hash.replace(/^#/, '')); } catch (e) { return null; }
    var url;
    try { url = new URL(raw); } catch (e) { return null; }
    if (url.protocol !== 'https:' || url.host !== HOST || url.pathname !== PATH) return null;
    if (url.searchParams.get('type') !== 'recovery') return null;
    if (!url.searchParams.get('token')) return null;
    if (url.searchParams.get('redirect_to') !== RETURN_TO) return null;
    return url.href;
  }

  var link = target();
  if (history.replaceState && location.hash) history.replaceState(null, '', location.pathname);

  if (!link) { missing.hidden = false; return; }
  document.getElementById('go').href = link;
  ready.hidden = false;
})();
