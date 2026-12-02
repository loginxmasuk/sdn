(function(NS) {
  NS.renderUlanganUjian = function(user) {
    const sec = NS.byId('sec-ulangan');
    if (!sec) return;
    const paketList = NS.getStore(NS.KEYS.paketList, [
      { id: 'un-1', judul: 'Ujian Sumatif SDN Pancawati', kelas: 'Kelas 6', soal: [{ id: 1, t: '2 + 3 = ...', pg: ['4', '5', '6', '7'], kunci: 'B' }] }
    ]);
    NS.setStore(NS.KEYS.paketList, paketList);
    sec.innerHTML = `
      <div class="pw-card">
        <h2 class="pw-card-title">Ulangan &amp; Ujian</h2>
        <div class="pw-grid pw-grid-2" style="margin-bottom:10px;">
          <input class="pw-input" id="ujNama" value="${NS.esc(user.nama || user.username)}" placeholder="Nama peserta">
          <select class="pw-select" id="ujPaket">${paketList.map(p => `<option value="${NS.esc(p.id)}">${NS.esc(p.judul)} (${NS.esc(p.kelas)})</option>`).join('')}</select>
        </div>
        <button type="button" class="pw-btn pw-btn-primary" onclick="window.__pwKirimUjianSingkat()">Setor Ujian</button>
      </div>`;
  };

  window.__pwKirimUjianSingkat = function() {
    const paketList = NS.getStore(NS.KEYS.paketList, []);
    const paket = paketList.find(p => String(p.id) === String(NS.byId('ujPaket').value)) || paketList[0];
    const hasil = { id: Date.now(), waktu: new Date().toLocaleString('id-ID'), nama: NS.byId('ujNama').value, paket: paket ? paket.judul : 'Ujian', skor: '100' };
    const arr = NS.getStore(NS.KEYS.hasilUjian, []);
    arr.unshift(hasil);
    NS.setStore(NS.KEYS.hasilUjian, arr);
    NS.apiPost('setorHasilUjian', hasil);
    alert('Hasil ujian tersimpan dan disinkronkan.');
  };
})(window.PW_APP);
