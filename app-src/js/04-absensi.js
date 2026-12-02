(function(NS) {
  function cycleKey(ms) {
    const shifted = new Date((ms || Date.now()) + 7 * 3600000 - 6.5 * 3600000);
    return shifted.toISOString().slice(0, 10);
  }

  NS.renderAbsensi = function(user) {
    const sec = NS.byId('sec-absensi');
    if (!sec) return;
    const list = NS.getStore(NS.KEYS.absensi, []);
    sec.innerHTML = `
      <div class="pw-card">
        <h2 class="pw-card-title">Absensi Harian (Reset 06.30 WIB)</h2>
        <div class="pw-grid pw-grid-2" style="margin-bottom:10px;">
          <div><label class="pw-label">Nama</label><input class="pw-input" id="absNamaInp" value="${NS.esc(user.nama || user.username)}"></div>
          <div><label class="pw-label">Status</label><select class="pw-select" id="absStatusSel"><option>Hadir</option><option>Sakit</option><option>Izin</option><option>Alpa</option></select></div>
        </div>
        <button type="button" class="pw-btn pw-btn-primary" onclick="window.__pwSimpanAbsensi()">Simpan &amp; Sinkron Absensi</button>
        <div style="overflow-x:auto;margin-top:14px;">
          <table class="pw-table"><thead><tr><th>Siklus</th><th>Nama</th><th>Peran</th><th>Status</th></tr></thead>
          <tbody>${list.map(r => `<tr><td>${NS.esc(r.cycle)}</td><td>${NS.esc(r.nama)}</td><td>${NS.esc(r.role)}</td><td><span class="pw-pill">${NS.esc(r.status)}</span></td></tr>`).join('') || '<tr><td colspan="4">Belum ada data absensi.</td></tr>'}</tbody></table>
        </div>
      </div>`;
  };

  window.__pwSimpanAbsensi = function() {
    const user = NS.getStore(NS.KEYS.session, {});
    const nama = (NS.byId('absNamaInp')?.value || user.username || '').trim();
    const status = NS.byId('absStatusSel')?.value || 'Hadir';
    const cyc = cycleKey(Date.now());
    const list = NS.getStore(NS.KEYS.absensi, []);
    if (list.some(x => x.cycle === cyc && x.nama.toLowerCase() === nama.toLowerCase())) {
      alert('Absensi siklus hari ini sudah tercatat.');
      return;
    }
    const item = { id: Date.now(), cycle: cyc, nama, role: user.role || 'Pengguna', status };
    list.unshift(item);
    NS.setStore(NS.KEYS.absensi, list);
    NS.apiPost('simpanAbsensi', item);
    NS.renderAbsensi(user);
  };
})(window.PW_APP);
