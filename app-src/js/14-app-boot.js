(function(NS) {
  function renderAllModules(user) {
    NS.renderBeranda(user);
    NS.renderAbsensi(user);
    NS.renderWargaPiket(user);
    NS.renderEkskul(user);
    NS.renderMading(user);
    NS.renderPengumuman(user);
    NS.renderBelajar(user);
    NS.renderPerpustakaan(user);
    NS.renderUlanganUjian(user);
    NS.renderBansos(user);
    NS.renderAkun(user);
    NS.renderPanelAdmin(user);
  }

  NS.onAuthenticated = function(user) {
    NS.byId('pwLoginScreen').style.display = 'none';
    const shell = NS.byId('pwAppShell');
    shell.style.display = 'block';
    shell.classList.add('authenticated');

    const adminNav = NS.byId('navItemAdmin');
    if (adminNav && adminNav.parentElement) {
      adminNav.parentElement.style.display = NS.isMainAdmin(user) ? 'block' : 'none';
    }
    renderAllModules(user);
    window.__pwSelectSection('sec-beranda');
  };

  window.__pwToggleMenu = function(open) {
    const drawer = NS.byId('pwDrawer');
    const backdrop = NS.byId('pwBackdrop');
    if (!drawer || !backdrop) return;
    const next = typeof open === 'boolean' ? open : !drawer.classList.contains('is-open');
    drawer.classList.toggle('is-open', next);
    backdrop.classList.toggle('is-open', next);
  };

  window.__pwSelectSection = function(secId, btnEl) {
    const user = NS.getStore(NS.KEYS.session, null);
    if (secId === 'sec-admin' && !NS.isMainAdmin(user)) {
      alert('Panel Admin hanya untuk akun utama.');
      return;
    }
    document.querySelectorAll('.pw-nav-item').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
    else {
      const m = document.querySelector(`.pw-nav-item[data-sec="${secId}"]`);
      if (m) m.classList.add('active');
    }
    document.querySelectorAll('.pw-section').forEach(s => s.classList.toggle('active', s.id === secId));
    window.__pwToggleMenu(false);
    if (user) renderAllModules(user);
  };

  document.addEventListener('DOMContentLoaded', function() {
    const saved = NS.getStore(NS.KEYS.session, null);
    if (saved && saved.verified && saved.username) {
      NS.onAuthenticated(saved);
    } else {
      NS.byId('pwLoginScreen').style.display = 'flex';
      NS.byId('pwAppShell').style.display = 'none';
    }
  });
})(window.PW_APP);
