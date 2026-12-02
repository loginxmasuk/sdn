(function(NS) {
  NS.renderPerpustakaan = function(user) {
    const sec = NS.byId('sec-perpustakaan');
    if (!sec) return;
    const books = NS.getStore(NS.KEYS.perpusBuku, [
      { id: 1, judul: 'Literasi & Numerasi Dasar', penulis: 'SDN Pancawati', isi: 'Membaca pemahaman dan operasi hitung dasar untuk peserta didik.' }
    ]);
    NS.setStore(NS.KEYS.perpusBuku, books);
    sec.innerHTML = `
      <div class="pw-card">
        <h2 class="pw-card-title">Perpustakaan Digital</h2>
        <div class="pw-mading-grid">
          ${books.map(b => `<div class="pw-mading-item"><div class="pw-mading-body"><strong>${NS.esc(b.judul)}</strong><div class="pw-subtext" style="margin:4px 0 8px;">${NS.esc(b.penulis)}</div><button type="button" class="pw-btn pw-btn-primary pw-btn-sm" onclick="window.bacaBukuPerpus(${b.id})">Baca Buku</button></div></div>`).join('')}
        </div>
      </div>`;
  };

  window.bacaBukuPerpus = function(id) {
    const books = NS.getStore(NS.KEYS.perpusBuku, []);
    const b = books.find(x => Number(x.id) === Number(id));
    if (!b) return;
    NS.byId('readerModalTitle').textContent = b.judul;
    NS.byId('readerModalBody').innerHTML = `<p style="white-space:pre-line;">${NS.esc(b.isi)}</p>`;
    NS.byId('pwReaderModal').classList.add('is-open');
  };

  window.tutupBacaBuku = function() {
    NS.byId('pwReaderModal').classList.remove('is-open');
  };
})(window.PW_APP);
