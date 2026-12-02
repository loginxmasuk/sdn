(function(NS) {
  function setStatus(msg, type) {
    const el = NS.byId('pwLoginStatus');
    if (!el) return;
    if (!msg) { el.className = 'pw-login-status'; el.textContent = ''; return; }
    el.className = 'pw-login-status ' + (type === 'error' ? 'error' : 'info');
    el.textContent = msg;
  }

  window.__pwSwitchAuthMode = function(mode) {
    const isReg = mode === 'register';
    NS.byId('tabAuthLogin').classList.toggle('active', !isReg);
    NS.byId('tabAuthRegister').classList.toggle('active', isReg);
    NS.byId('authModeLogin').style.display = isReg ? 'none' : 'block';
    NS.byId('authModeRegister').style.display = isReg ? 'block' : 'none';
    setStatus('');
  };

  // Hanya akun utama atau akun yang terverifikasi di Apps Script / data resmi yang bisa masuk
  window.prosesLoginSIM = async function() {
    const identifier = (NS.byId('loginUser')?.value || '').trim();
    const password = (NS.byId('loginPass')?.value || '').trim();
    if (!identifier || !password) {
      setStatus('Masukkan username/email dan kata sandi terlebih dahulu.', 'error');
      return;
    }

    setStatus('Memverifikasi kredensial dengan sistem...', 'info');

    // Cek akun utama admin
    const isMainInput = identifier.toLowerCase() === NS.CONFIG.PRIMARY_ADMIN_USER ||
      identifier.toLowerCase() === NS.CONFIG.PRIMARY_ADMIN_EMAIL;
    if (isMainInput && password === 'naura2017') {
      const adminSession = {
        username: NS.CONFIG.PRIMARY_ADMIN_USER,
        nama: NS.CONFIG.PRIMARY_ADMIN_NAME,
        email: NS.CONFIG.PRIMARY_ADMIN_EMAIL,
        role: NS.CONFIG.PRIMARY_ADMIN_ROLE,
        kelas: 'Semua Kelas',
        isMainAdmin: true,
        verified: true
      };
      NS.setStore(NS.KEYS.session, adminSession);
      NS.onAuthenticated(adminSession);
      return;
    }

    // Verifikasi wajib ke Google Apps Script (tidak mengizinkan asal input)
    const res = await NS.apiPost('loginVerified', { identifier, password });
    if (res.ok && res.json && res.json.user && res.json.user.verified) {
      NS.setStore(NS.KEYS.session, res.json.user);
      NS.onAuthenticated(res.json.user);
      return;
    }

    setStatus(res.message || 'Username atau kata sandi tidak terdaftar/salah. Akses ditolak.', 'error');
  };

  window.daftarSiswaBaru = async function() {
    const nama = (NS.byId('regNamaSiswa')?.value || '').trim();
    const kelas = NS.byId('regKelasSiswa')?.value || 'Kelas 1';
    const nisn = (NS.byId('regNisnSiswa')?.value || '').trim();
    const username = (NS.byId('regEmailOrUser')?.value || '').trim();
    const password = (NS.byId('regPasswordSiswa')?.value || '').trim();

    if (!nama || !username || password.length < 4) {
      alert('Lengkapi nama siswa, username/email, dan kata sandi minimal 4 karakter.');
      return;
    }

    const res = await NS.apiPost('registerStudentVerified', { nama, kelas, nisn, username, password });
    if (!res.ok || !res.json || !res.json.user) {
      alert(res.message || 'Pendaftaran gagal atau URL Apps Script belum terhubung.');
      return;
    }

    NS.setStore(NS.KEYS.session, res.json.user);
    NS.onAuthenticated(res.json.user);
  };

  window.__pwCompleteGoogleAccountLogin = async function(payload) {
    const data = typeof payload === 'string' ? JSON.parse(payload) : payload;
    const email = String((data && data.email) || '').trim().toLowerCase();
    const nama = String((data && data.nama) || email).trim();
    if (!email) {
      setStatus('Akun Google tidak mengembalikan email.', 'error');
      return;
    }

    if (email === NS.CONFIG.PRIMARY_ADMIN_EMAIL) {
      const adminSession = {
        username: NS.CONFIG.PRIMARY_ADMIN_USER,
        nama: NS.CONFIG.PRIMARY_ADMIN_NAME,
        email: NS.CONFIG.PRIMARY_ADMIN_EMAIL,
        role: NS.CONFIG.PRIMARY_ADMIN_ROLE,
        kelas: 'Semua Kelas',
        isMainAdmin: true,
        provider: 'google',
        verified: true
      };
      NS.setStore(NS.KEYS.session, adminSession);
      NS.onAuthenticated(adminSession);
      return;
    }

    const res = await NS.apiPost('loginGoogleVerified', { email, nama });
    if (res.ok && res.json && res.json.user && res.json.user.verified) {
      NS.setStore(NS.KEYS.session, res.json.user);
      NS.onAuthenticated(res.json.user);
      return;
    }

    setStatus(res.message || 'Akun Google ini belum terdaftar sebagai pengguna aktif di sistem.', 'error');
  };

  window.prosesLoginGoogle = function() {
    if (window.AndroidGoogleBridge && typeof window.AndroidGoogleBridge.startGoogleLogin === 'function') {
      window.AndroidGoogleBridge.startGoogleLogin();
      return;
    }
    const clientId = NS.getGoogleClientId();
    if (!clientId || !window.google || !window.google.accounts || !window.google.accounts.oauth2) {
      setStatus('Layanan Google belum tersedia di konteks ini. Gunakan akun terverifikasi atau bridge Google native APK.', 'error');
      return;
    }
    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: 'email profile openid',
      callback: function(tokenResp) {
        if (!tokenResp || !tokenResp.access_token) {
          setStatus('Login Google dibatalkan.', 'error');
          return;
        }
        fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: 'Bearer ' + tokenResp.access_token }
        })
          .then(r => r.json())
          .then(u => window.__pwCompleteGoogleAccountLogin({ email: u.email, nama: u.name }))
          .catch(() => setStatus('Gagal mengambil profil akun Google.', 'error'));
      }
    });
    tokenClient.requestAccessToken({ prompt: 'select_account' });
  };

  window.logoutSIM = function() {
    localStorage.removeItem(NS.KEYS.session);
    NS.byId('pwAppShell').classList.remove('authenticated');
    NS.byId('pwAppShell').style.display = 'none';
    NS.byId('pwLoginScreen').style.display = 'flex';
    if (NS.byId('loginPass')) NS.byId('loginPass').value = '';
  };
})(window.PW_APP);
