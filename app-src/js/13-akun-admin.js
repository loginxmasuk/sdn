(function(NS) {
  NS.renderAkun = function(user) {
    const sec = NS.byId('sec-akun');
    if (!sec) return;
    sec.innerHTML = `
      <div class="pw-card">
        <h2 class="pw-card-title">Akun Saya</h2>
        <p class="pw-subtext">Nama: <strong>${NS.esc(user.nama || user.username)}</strong> • Username: <strong>${NS.esc(user.username)}</strong> • Jabatan: <strong>${NS.esc(user.role)}</strong></p>
        <p class="pw-subtext">Email: ${NS.esc(user.email || '-')} • Package: ${NS.esc(NS.CONFIG.PACKAGE_NAME)}</p>
        <button type="button" class="pw-btn pw-btn-danger" onclick="logoutSIM()">Keluar</button>
      </div>`;
  };

  // Panel Admin hanya tersedia untuk 1 akun utama (admin / naura2017 / sdnpancawatiku@gmail.com)
  NS.renderPanelAdmin = function(user) {
    const sec = NS.byId('sec-admin');
    if (!sec) return;
    if (!NS.isMainAdmin(user)) {
      sec.innerHTML = '<div class="pw-card"><h2 class="pw-card-title">Akses Ditolak</h2><p class="pw-subtext">Panel Admin hanya untuk akun utama SDN Pancawati.</p></div>';
      return;
    }
    sec.innerHTML = `
      <div class="pw-card">
        <h2 class="pw-card-title">Panel Admin Utama</h2>
        <p class="pw-subtext">Akun terkunci: ${NS.esc(NS.CONFIG.PRIMARY_ADMIN_USER)} • ${NS.esc(NS.CONFIG.PRIMARY_ADMIN_EMAIL)} • ${NS.esc(NS.CONFIG.PRIMARY_ADMIN_ROLE)}</p>
        <div style="margin-bottom:10px;">
          <label class="pw-label" for="admGoogleClientId">Google OAuth Client ID</label>
          <input class="pw-input" id="admGoogleClientId" value="${NS.esc(NS.getGoogleClientId())}">
        </div>
        <div style="margin-bottom:12px;">
          <label class="pw-label" for="admWebAppUrl">URL Web App Google Apps Script</label>
          <input class="pw-input" id="admWebAppUrl" value="${NS.esc(NS.getWebAppUrl())}" placeholder="https://script.google.com/macros/s/.../exec">
        </div>
        <button type="button" class="pw-btn pw-btn-primary" onclick="window.__pwSimpanAdminConfig()">Simpan &amp; Sinkron Konfigurasi</button>
        <div id="admStatus" class="pw-subtext" style="margin-top:10px;"></div>
      </div>`;
  };

  window.__pwSimpanAdminConfig = async function() {
    const user = NS.getStore(NS.KEYS.session, {});
    if (!NS.isMainAdmin(user)) return alert('Akses ditolak.');
    const gcid = (NS.byId('admGoogleClientId')?.value || '').trim();
    const url = (NS.byId('admWebAppUrl')?.value || '').trim();
    if (gcid) localStorage.setItem(NS.KEYS.googleClientId, gcid);
    if (url) localStorage.setItem(NS.KEYS.webAppUrl, url);
    await NS.apiPost('saveAdminConfig', {
      callerUsername: user.username,
      callerEmail: user.email,
      googleClientId: gcid,
      webAppUrl: url
    });
    if (NS.byId('admStatus')) NS.byId('admStatus').textContent = 'Konfigurasi disimpan pada ' + new Date().toLocaleTimeString('id-ID');
    alert('Konfigurasi Google tersimpan.');
  };
})(window.PW_APP);
