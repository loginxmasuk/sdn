
window.PW_APP = window.PW_APP || {};
(function(NS) {
  NS.CONFIG = {
    PACKAGE_NAME: 'sdn.pancawati',
    SCHOOL_NAME: 'SDN PANCAWATI',
    PRIMARY_ADMIN_USER: 'admin',
    PRIMARY_ADMIN_EMAIL: 'sdnpancawatiku@gmail.com',
    PRIMARY_ADMIN_ROLE: 'Admin / Operator',
    PRIMARY_ADMIN_NAME: 'Admin',
    // Nilai default yang akan disinkronkan/diambil dari Apps Script (ScriptProperties)
    DEFAULT_GOOGLE_CLIENT_ID: '1067715390303-hn4tiomog5bhdvopcapi9tca2gh2gul7.apps.googleusercontent.com',
    DEFAULT_WEB_APP_URL: 'https://script.google.com/macros/s/AKfycbzN8qTOQ6qhrFZX1Y-DYqJcPIJ4xSfjrqNt9qoa0T4nrTKieVShP-v8C7Ri2O-ockyPCA/exec',
    AUTH_PEPPER: 'SDN_PANCAWATI_AUTH::'
  };

  NS.KEYS = {
    session: 'pw_sdnpw_session_v1',
    googleClientId: 'pw_sdnpw_gcid_v1',
    webAppUrl: 'pw_sdnpw_webapp_v1',
    syncQueue: 'pw_sdnpw_queue_v1',
    absensi: 'pw_sdnpw_absensi_v1',
    warga: 'pw_sdnpw_warga_v1',
    ekskul: 'pw_sdnpw_ekskul_v1',
    mading: 'pw_sdnpw_mading_v1',
    pengumuman: 'pw_sdnpw_pengumuman_v1',
    belajar: 'pw_sdnpw_belajar_v1',
    perpusBuku: 'pw_sdnpw_perpus_buku_v1',
    perpusLog: 'pw_sdnpw_perpus_log_v1',
    paketList: 'pw_sdnpw_paket_list_v1',
    hasilUjian: 'pw_sdnpw_hasil_ujian_v1',
    bansos: 'pw_sdnpw_bansos_v1'
  };

  NS.byId = id => document.getElementById(id);
  NS.esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));

  NS.getStore = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : fallback;
    } catch (_) { return fallback; }
  };

  NS.setStore = (key, val) => {
    try { localStorage.setItem(key, typeof val === 'string' ? val : JSON.stringify(val)); return true; }
    catch (_) { return false; }
  };

  NS.sha256 = async function(plain) {
    const str = NS.CONFIG.AUTH_PEPPER + String(plain || '');
    if (window.crypto && window.crypto.subtle && typeof TextEncoder !== 'undefined') {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    return '';
  };

  NS.getWebAppUrl = () => (localStorage.getItem(NS.KEYS.webAppUrl) || NS.CONFIG.DEFAULT_WEB_APP_URL || '').trim();
  NS.getGoogleClientId = () => (localStorage.getItem(NS.KEYS.googleClientId) || NS.CONFIG.DEFAULT_GOOGLE_CLIENT_ID || '').trim();

  NS.isMainAdmin = function(user) {
    if (!user) return false;
    const u = String(user.username || '').trim().toLowerCase();
    const e = String(user.email || '').trim().toLowerCase();
    return u === NS.CONFIG.PRIMARY_ADMIN_USER || e === NS.CONFIG.PRIMARY_ADMIN_EMAIL || Boolean(user.isMainAdmin);
  };

  NS.apiPost = async function(action, data) {
    const url = NS.getWebAppUrl();
    if (!url) return { ok: false, reason: 'no_webapp_url' };
    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ package: NS.CONFIG.PACKAGE_NAME, action, data })
      });
      const json = await resp.json();
      if (json && json.status === 'ok') return { ok: true, json };
      return { ok: false, message: (json && json.message) || 'Verifikasi ditolak server.' };
    } catch (err) {
      return { ok: false, reason: 'network_error', message: 'Gagal terhubung ke Google Apps Script.' };
    }
  };
})(window.PW_APP);
