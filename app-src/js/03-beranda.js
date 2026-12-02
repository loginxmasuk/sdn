(function(NS) {
  NS.renderBeranda = function(user) {
    const sec = NS.byId('sec-beranda');
    if (!sec) return;
    const soalCount = NS.getStore(NS.KEYS.paketList, []).reduce((a, p) => a + ((p.soal && p.soal.length) || 0), 0);
    const bukuCount = NS.getStore(NS.KEYS.perpusBuku, []).length;
    const fotoCount = NS.getStore(NS.KEYS.mading, []).length;
    const hasilCount = NS.getStore(NS.KEYS.hasilUjian, []).length;

    sec.innerHTML = `
      <div class="pw-card">
        <h2 class="pw-card-title">Beranda — ${NS.esc(NS.CONFIG.SCHOOL_NAME)}</h2>
        <p class="pw-subtext">Masuk sebagai <strong>${NS.esc(user.nama || user.username)}</strong> (${NS.esc(user.role || 'Pengguna')})</p>
        <div class="pw-grid pw-grid-4">
          <div class="pw-card" style="margin:0;"><div class="pw-subtext" style="margin:0;">BANK SOAL</div><div style="font-size:1.3rem;font-weight:800;color:var(--pw-primary);">${soalCount} Soal</div></div>
          <div class="pw-card" style="margin:0;"><div class="pw-subtext" style="margin:0;">PERPUSTAKAAN</div><div style="font-size:1.3rem;font-weight:800;color:var(--pw-accent);">${bukuCount} Buku</div></div>
          <div class="pw-card" style="margin:0;"><div class="pw-subtext" style="margin:0;">MADING</div><div style="font-size:1.3rem;font-weight:800;color:#7c3aed;">${fotoCount} Foto</div></div>
          <div class="pw-card" style="margin:0;"><div class="pw-subtext" style="margin:0;">HASIL UJIAN</div><div style="font-size:1.3rem;font-weight:800;color:var(--pw-success);">${hasilCount} Setoran</div></div>
        </div>
      </div>`;
  };
})(window.PW_APP);
