/* Al Curry Inc. Carports: the one place to set this site's web addresses.
   To move this site to its own domain later (planned: https://swfloridacarports.com):
   1. run:  python3 set-domain.py https://swfloridacarports.com   (updates this file, index.html, sitemap.xml and robots.txt)
   2. point the new domain at this folder, and 301-redirect the old address to it so search ranking carries over. */
window.SITE = {
  name: 'Al Curry Inc. Carports',
  baseUrl: 'https://carports.alcurryinc.com',
  hubUrl: 'https://claude.ai/artifact/DQX1VrTrn8ZJuEhGvnzNQw',
  carportsUrl: 'https://claude.ai/artifact/UhqMiXmiWoihd3ZCgqHFBn',
  shedsUrl: 'https://claude.ai/artifact/QshBoRQTmmMRZLVGBKpfUR',
  phone: '863-517-6300',
  /* Company email for quote requests. Leave empty until the alcurryinc.com address is set up;
     while empty, no email shows anywhere and the designer asks people to call Julie instead. */
  email: ''
};
(function () {
  var S = window.SITE;
  function apply() {
    document.querySelectorAll('[data-url]').forEach(function (a) {
      var base = S[a.getAttribute('data-url') + 'Url'];
      if (base) { a.href = base; a.target = '_top'; }
    });
    document.querySelectorAll('[data-email]').forEach(function (el) {
      if (!S.email) { el.hidden = true; return; }
      el.hidden = false;
      el.querySelectorAll('a').forEach(function (a) { a.href = 'mailto:' + S.email; a.textContent = S.email; });
    });
  }
  if (document.readyState !== 'loading') apply(); else document.addEventListener('DOMContentLoaded', apply);
})();
