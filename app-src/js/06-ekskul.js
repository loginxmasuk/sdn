(function(NS) {
  NS.renderEkskul = function(user) {
    const sec = NS.byId('sec-ekskul');
    if (!sec) return;
    const list = NS.getStore(NS.KEYS.ekskul, []);
    sec.innerHTML = `
      <div class="pw-card">
        <h2 class="pw-card-title">Ekstrakurikuler</h2>
        <div class="pw-grid pw-grid-3" style="margin-bottom:10px;">
          <input class="pw-input" id="eksNama" placeholder="Nama siswa" value="${NS.esc(user.nama || '')}">
          <select class="pw-select" id="eksKelas"><option>Kelas 1</option><option>Kelas 2</option><option>Kelas 3</option><option>Kelas 4</option><option>Kelas 5</option><option>Kelas 6</option></select>
          <select class="pw-select" id="eksCabang"><option>Pramuka</option><option>Kesenian Daerah & Tari</option><option>Olahraga & Futsal</option><option>Keagamaan & Hadroh</option></select>
        </div>
        <button type="button" class="pw-btn pw-btn-primary" onclick="window.__pwSimpanEkskul()">Simpan Ekskul</button>
        <div style="margin-top:12px;">${list.map(x => `<div class="pw-feed-box"><strong>${NS.esc(x.nama)}</strong> (${NS.esc(x.kelas)}) — ${NS.esc(x.cabang)}</div>`).join('') || '<p class="pw-subtext">Belum ada peserta.</p>'}</div>
      </div>`;
  };

  window.__pwSimpanEkskul = function() {
    const nama = (NS.byId('eksNama')?.value || '').trim();
    if (!nama) return alert('Isi nama siswa.');
    const item = { id: Date.now(), nama, kelas: NS.byId('eksKelas').value, cabang: NS.byId('eksCabang').value };
    const list = NS.getStore(NS.KEYS.ekskul, []);
    list.unshift(item);
    NS.setStore(NS.KEYS.ekskul, list);
    NS.apiPost('simpanEkskul', item);
    NS.renderEkskul(NS.getStore(NS.KEYS.session, {}));
  };
})(window.PW_APP);
