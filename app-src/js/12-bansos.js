(function(NS) {
  NS.renderBansos = function(user) {
    const sec = NS.byId('sec-bansos');
    if (!sec) return;
    const canAdd = NS.isMainAdmin(user) || user.role === 'Wali Kelas';
    const list = NS.getStore(NS.KEYS.bansos, []);
    sec.innerHTML = `
      <div class="pw-card">
        <h2 class="pw-card-title">KIP, MBG &amp; Bansos</h2>
        ${canAdd ? `<div class="pw-grid pw-grid-3" style="margin-bottom:10px;">
          <input class="pw-input" id="banNama" placeholder="Nama siswa">
          <select class="pw-select" id="banJenis"><option>KIP</option><option>MBG</option><option>Bansos</option></select>
          <input class="pw-input" id="banKet" placeholder="Keterangan">
        </div><button type="button" class="pw-btn pw-btn-primary" onclick="window.__pwSimpanBansos()">Simpan Data</button>` : ''}
        <div style="overflow-x:auto;margin-top:12px;">
          <table class="pw-table"><thead><tr><th>Nama</th><th>Program</th><th>Keterangan</th></tr></thead>
          <tbody>${list.map(x => `<tr><td>${NS.esc(x.nama)}</td><td><span class="pw-pill">${NS.esc(x.jenis)}</span></td><td>${NS.esc(x.ket)}</td></tr>`).join('') || '<tr><td colspan="3">Belum ada data.</td></tr>'}</tbody></table>
        </div>
      </div>`;
  };

  window.__pwSimpanBansos = function() {
    const nama = (NS.byId('banNama')?.value || '').trim();
    if (!nama) return alert('Isi nama siswa.');
    const item = { id: Date.now(), nama, jenis: NS.byId('banJenis').value, ket: (NS.byId('banKet')?.value || '').trim() || 'Terdaftar' };
    const list = NS.getStore(NS.KEYS.bansos, []);
    list.unshift(item);
    NS.setStore(NS.KEYS.bansos, list);
    NS.apiPost('simpanBansos', item);
    NS.renderBansos(NS.getStore(NS.KEYS.session, {}));
  };
})(window.PW_APP);
