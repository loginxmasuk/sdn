const SHEET_USERS = 'USERS';
const SHEET_DATA  = 'SIM_DATA';
const PRIMARY_ADMIN = {
  username: 'admin',
  passwordPlain: 'naura2017',
  email: 'sdnpancawatiku@gmail.com',
  nama: 'Admin',
  jabatan: 'Admin / Operator'
};

function getProps() {
  return PropertiesService.getScriptProperties();
}

function sha256Hex(text) {
  const raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(text || ''), Utilities.Charset.UTF_8);
  return raw.map(b => ('0' + (b & 0xFF).toString(16)).slice(-2)).join('');
}

function ensureSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let uSheet = ss.getSheetByName(SHEET_USERS);
  if (!uSheet) {
    uSheet = ss.insertSheet(SHEET_USERS);
    uSheet.appendRow(['id', 'username', 'email', 'nama', 'role', 'kelas', 'passwordHash', 'provider', 'verified', 'createdAt']);
  }
  if (uSheet.getLastRow() === 1) {
    uSheet.appendRow([
      '1',
      PRIMARY_ADMIN.username,
      PRIMARY_ADMIN.email,
      PRIMARY_ADMIN.nama,
      PRIMARY_ADMIN.jabatan,
      'Semua Kelas',
      sha256Hex('SDN_PANCAWATI_AUTH::' + PRIMARY_ADMIN.passwordPlain),
      'local',
      'true',
      new Date().toISOString()
    ]);
  }

  let dSheet = ss.getSheetByName(SHEET_DATA);
  if (!dSheet) {
    dSheet = ss.insertSheet(SHEET_DATA);
    dSheet.appendRow(['key', 'jsonValue', 'updatedAt']);
  }
  return { ss, uSheet, dSheet };
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function isMainAdminRecord(rowObj) {
  const u = String(rowObj.username || '').trim().toLowerCase();
  const e = String(rowObj.email || '').trim().toLowerCase();
  return u === PRIMARY_ADMIN.username || e === PRIMARY_ADMIN.email;
}

function findUserRow(uSheet, identifier) {
  const target = String(identifier || '').trim().toLowerCase();
  if (!target) return null;
  const rows = uSheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const u = String(r[1] || '').trim().toLowerCase();
    const e = String(r[2] || '').trim().toLowerCase();
    if (u === target || e === target) {
      return {
        rowIndex: i + 1,
        id: r[0],
        username: r[1],
        email: r[2],
        nama: r[3],
        role: r[4],
        kelas: r[5],
        passwordHash: r[6],
        provider: r[7],
        verified: String(r[8]) === 'true'
      };
    }
  }
  return null;
}

function doGet(e) {
  const { dSheet } = ensureSheets();
  const action = (e && e.parameter && e.parameter.action) || '';
  if (action === 'getConfig') {
    const props = getProps();
    return jsonOut({
      status: 'ok',
      config: {
        googleClientId: props.getProperty('GOOGLE_CLIENT_ID') || '1067715390303-hn4tiomog5bhdvopcapi9tca2gh2gul7.apps.googleusercontent.com',
        webAppUrl: props.getProperty('WEB_APP_URL') || ScriptApp.getService().getUrl() || ''
      }
    });
  }
  if (action === 'ambilSemua') {
    const rows = dSheet.getDataRange().getValues();
    const out = {};
    for (let i = 1; i < rows.length; i++) {
      try { out[rows[i][0]] = JSON.parse(rows[i][1]); } catch (_) {}
    }
    return jsonOut({ status: 'ok', data: out });
  }
  return jsonOut({ status: 'ok', app: 'sdn.pancawati' });
}

function doPost(e) {
  const { uSheet, dSheet } = ensureSheets();
  let body = {};
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return jsonOut({ status: 'error', message: 'Payload JSON tidak valid.' });
  }

  const action = body.action || '';
  const data = body.data || {};

  if (action === 'loginVerified') {
    const identifier = String(data.identifier || '').trim();
    const password = String(data.password || '').trim();
    if (!identifier || !password) {
      return jsonOut({ status: 'error', message: 'Username/email dan kata sandi wajib diisi.' });
    }
    const found = findUserRow(uSheet, identifier);
    if (!found || !found.verified) {
      return jsonOut({ status: 'error', message: 'Akun tidak terdaftar atau belum terverifikasi di sistem.' });
    }
    const expectedHash = sha256Hex('SDN_PANCAWATI_AUTH::' + password);
    if (!found.passwordHash || found.passwordHash !== expectedHash) {
      return jsonOut({ status: 'error', message: 'Kata sandi salah. Akses ditolak.' });
    }
    const mainAdmin = isMainAdminRecord(found);
    return jsonOut({
      status: 'ok',
      user: {
        username: found.username,
        nama: found.nama || found.username,
        email: found.email || '',
        role: mainAdmin ? 'Admin / Operator' : (found.role || 'Siswa'),
        kelas: mainAdmin ? 'Semua Kelas' : (found.kelas || 'Umum'),
        isMainAdmin: mainAdmin,
        provider: 'apps_script_verified',
        verified: true
      }
    });
  }

  if (action === 'loginGoogleVerified') {
    const email = String(data.email || '').trim().toLowerCase();
    const nama = String(data.nama || email).trim();
    if (!email) {
      return jsonOut({ status: 'error', message: 'Email Google tidak valid.' });
    }
    const found = findUserRow(uSheet, email);
    if (!found || !found.verified) {
      return jsonOut({ status: 'error', message: 'Akun Google belum terdaftar/terverifikasi di data sistem SDN Pancawati.' });
    }
    const mainAdmin = isMainAdminRecord(found);
    return jsonOut({
      status: 'ok',
      user: {
        username: found.username || nama,
        nama: found.nama || nama,
        email: found.email || email,
        role: mainAdmin ? 'Admin / Operator' : (found.role || 'Siswa'),
        kelas: mainAdmin ? 'Semua Kelas' : (found.kelas || 'Kelas 1'),
        isMainAdmin: mainAdmin,
        provider: 'google_verified',
        verified: true
      }
    });
  }

  if (action === 'registerStudentVerified') {
    const nama = String(data.nama || '').trim();
    const kelas = String(data.kelas || 'Kelas 1').trim();
    const username = String(data.username || '').trim();
    const password = String(data.password || '').trim();
    if (!nama || !username || password.length < 4) {
      return jsonOut({ status: 'error', message: 'Lengkapi nama, username/email, dan kata sandi (min. 4 karakter).' });
    }
    if (findUserRow(uSheet, username)) {
      return jsonOut({ status: 'error', message: 'Username atau email sudah terdaftar.' });
    }
    const emailVal = username.includes('@') ? username.toLowerCase() : '';
    const pwHash = sha256Hex('SDN_PANCAWATI_AUTH::' + password);
    uSheet.appendRow([
      String(Date.now()),
      username,
      emailVal,
      nama,
      'Siswa',
      kelas,
      pwHash,
      'local_register',
      'true',
      new Date().toISOString()
    ]);
    return jsonOut({
      status: 'ok',
      user: {
        username: username,
        nama: nama,
        email: emailVal,
        role: 'Siswa',
        kelas: kelas,
        isMainAdmin: false,
        provider: 'local_register',
        verified: true
      }
    });
  }

  if (action === 'saveAdminConfig') {
    const callerEmail = String(data.callerEmail || '').trim().toLowerCase();
    const callerUser = String(data.callerUsername || '').trim().toLowerCase();
    if (callerEmail !== PRIMARY_ADMIN.email && callerUser !== PRIMARY_ADMIN.username) {
      return jsonOut({ status: 'error', message: 'Hanya akun utama Admin yang berhak mengubah konfigurasi.' });
    }
    const props = getProps();
    if (data.googleClientId) props.setProperty('GOOGLE_CLIENT_ID', String(data.googleClientId).trim());
    if (data.webAppUrl) props.setProperty('WEB_APP_URL', String(data.webAppUrl).trim());
    return jsonOut({ status: 'ok', message: 'Konfigurasi Google tersimpan aman di ScriptProperties.' });
  }

  if (action === 'sinkronSemua' && data) {
    Object.keys(data).forEach(k => {
      upsertSimData(dSheet, k, data[k]);
    });
    return jsonOut({ status: 'ok', message: 'Sinkronisasi berhasil.' });
  }

  if (action) {
    upsertSimData(dSheet, action, data);
    return jsonOut({ status: 'ok', action });
  }

  return jsonOut({ status: 'error', message: 'Aksi tidak dikenali.' });
}

function upsertSimData(dSheet, key, value) {
  const rows = dSheet.getDataRange().getValues();
  const strVal = JSON.stringify(value);
  const nowStr = new Date().toISOString();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(key)) {
      dSheet.getRange(i + 1, 2, 1, 2).setValues([[strVal, nowStr]]);
      return;
    }
  }
  dSheet.appendRow([String(key), strVal, nowStr]);
}
