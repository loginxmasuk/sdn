(function(NS) {
  NS.renderWargaPiket = function(user) {
    const sec = NS.byId('sec-warga');
    if (!sec) return;
    const canEdit = NS.isMainAdmin(user) || user.role === 'Wali Kelas';
    const list = NS.getStore(NS.KEYS.warga, []);
    sec.innerHTML = `
      <div class="pw-card">
        <h2 class="pw-card-title">Warga Sekolah &amp; Jadwal Piket</h2>
        ${canEdit ? `<div class="pw-grid pw-grid-3" style="margin-bottom:10px;">
          <input class="pw-input" id="wargaNama" placeholder="Nama warga">
          <select class="pw-select" id="wargaHari"><option>Senin</option><option>Selasa</option><option>Rabu</option><option>Kamis</option><option>Jum'at</option><option>Sabtu</option></select>
          <input class="pw-input" id="wargaTugas" placeholder="Tugas piket">
        </div><button type="button" class="pw-btn pw-btn-primary" onclick="window.__pwSimpanWarga()">Simpan Piket</button>` : ''}
        <div style="overflow-x:auto;margin-top:14px;">
          <table class="pw-table"><thead><tr><th>Nama</th><th>Kelas</th><th>Hari Piket</th><th>Tugas</th></tr></thead>
          <tbody>${list.map(w => `<tr><td>${NS.esc(w.nama)}</td><td>${NS.esc(w.kelas || '-')}</td><td>${NS.esc(w.hari)}</td><td>${NS.esc(w.tugas)}</td></tr>`).join('') || '<tr><td colspan="4">Belum ada jadwal piket.</td></tr>'}</tbody></table>
        </div>
      </div>`;
  };

  window.__pwSimpanWarga = function() {
    const user = NS.getStore(NS.KEYS.session, {});
    const nama = (NS.byId('wargaNama')?.value || '').trim();
    const hari = NS.byId('wargaHari')?.value || 'Senin';
    const tugas = (NS.byId('wargaTugas')?.value || '').trim() || 'Kebersihan';
    if (!nama) return alert('Isi nama warga.');
    const list = NS.getStore(NS.KEYS.warga, []);
    list.unshift({ id: Date.now(), nama, kelas: user.kelas || 'Kelas 1', hari, tugas });
    NS.setStore(NS.KEYS.warga, list);
    NS.apiPost('simpanWarga', list);
    NS.renderWargaPiket(user);
  };
})(window.PW_APP);
