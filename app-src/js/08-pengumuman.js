(function(NS) {
  NS.renderPengumuman = function(user) {
    const sec = NS.byId('sec-pengumuman');
    if (!sec) return;
    const canPost = NS.isMainAdmin(user) || ['Wali Kelas', 'Guru Mata Pelajaran', 'Staf / Tendik'].includes(user.role);
    const list = NS.getStore(NS.KEYS.pengumuman, []);
    sec.innerHTML = `
      <div class="pw-card">
        <h2 class="pw-card-title">Pengumuman &amp; Sarpras</h2>
        ${canPost ? `<div class="pw-grid pw-grid-2" style="margin-bottom:10px;">
          <input class="pw-input" id="pengJudul" placeholder="Judul pengumuman">
          <input class="pw-input" id="pengIsi" placeholder="Isi pengumuman">
        </div><button type="button" class="pw-btn pw-btn-primary" onclick="window.__pwSimpanPengumuman()">Terbitkan</button>` : ''}
        <div style="margin-top:12px;">${list.map(p => `<div class="pw-feed-box"><strong>${NS.esc(p.judul)}</strong><div>${NS.esc(p.isi)}</div></div>`).join('') || '<p class="pw-subtext">Belum ada pengumuman.</p>'}</div>
      </div>`;
  };

  window.__pwSimpanPengumuman = function() {
    const judul = (NS.byId('pengJudul')?.value || '').trim();
    const isi = (NS.byId('pengIsi')?.value || '').trim();
    if (!judul || !isi) return alert('Lengkapi judul dan isi.');
    const item = { id: Date.now(), judul, isi };
    const list = NS.getStore(NS.KEYS.pengumuman, []);
    list.unshift(item);
    NS.setStore(NS.KEYS.pengumuman, list);
    NS.apiPost('simpanPengumuman', item);
    NS.renderPengumuman(NS.getStore(NS.KEYS.session, {}));
  };
})(window.PW_APP);
