(function(NS) {
  NS.renderBelajar = function(user) {
    const sec = NS.byId('sec-belajar');
    if (!sec) return;
    const canPost = NS.isMainAdmin(user) || ['Wali Kelas', 'Guru Mata Pelajaran'].includes(user.role);
    const list = NS.getStore(NS.KEYS.belajar, []);
    sec.innerHTML = `
      <div class="pw-card">
        <h2 class="pw-card-title">Belajar Daring</h2>
        ${canPost ? `<div class="pw-grid pw-grid-3" style="margin-bottom:10px;">
          <select class="pw-select" id="belKelas"><option>Kelas 1</option><option>Kelas 2</option><option>Kelas 3</option><option>Kelas 4</option><option>Kelas 5</option><option>Kelas 6</option></select>
          <input class="pw-input" id="belMapel" placeholder="Mata pelajaran">
          <input class="pw-input" id="belTopik" placeholder="Topik / materi">
        </div><button type="button" class="pw-btn pw-btn-accent" onclick="window.__pwSimpanBelajar()">Simpan Materi</button>` : ''}
        <div style="margin-top:12px;">${list.map(m => `<div class="pw-feed-box"><span class="pw-pill">${NS.esc(m.kelas)}</span> <strong>${NS.esc(m.mapel)}</strong> — ${NS.esc(m.topik)}</div>`).join('') || '<p class="pw-subtext">Belum ada materi.</p>'}</div>
      </div>`;
  };

  window.__pwSimpanBelajar = function() {
    const mapel = (NS.byId('belMapel')?.value || '').trim();
    const topik = (NS.byId('belTopik')?.value || '').trim();
    if (!mapel || !topik) return alert('Lengkapi mapel dan topik.');
    const item = { id: Date.now(), kelas: NS.byId('belKelas').value, mapel, topik };
    const list = NS.getStore(NS.KEYS.belajar, []);
    list.unshift(item);
    NS.setStore(NS.KEYS.belajar, list);
    NS.apiPost('simpanBelajar', item);
    NS.renderBelajar(NS.getStore(NS.KEYS.session, {}));
  };
})(window.PW_APP);
