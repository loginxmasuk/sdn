(function(NS) {
  NS.renderMading = function(user) {
    const sec = NS.byId('sec-mading');
    if (!sec) return;
    const list = NS.getStore(NS.KEYS.mading, []);
    sec.innerHTML = `
      <div class="pw-card">
        <h2 class="pw-card-title">Mading Digital</h2>
        <div class="pw-grid pw-grid-2" style="margin-bottom:10px;">
          <input class="pw-input" id="madJudul" placeholder="Judul karya / informasi">
          <input type="file" class="pw-input" id="madFile" accept="image/*" onchange="window.__pwBacaFotoMading(this)">
        </div>
        <input type="hidden" id="madBase64">
        <img id="madPreview" class="pw-img-preview" style="display:none;" alt="Pratinjau">
        <div style="margin-top:10px;"><button type="button" class="pw-btn pw-btn-primary" onclick="window.__pwSimpanMading()">Simpan Mading</button></div>
        <div class="pw-mading-grid">${list.map(m => `<div class="pw-mading-item">${m.foto ? `<img src="${m.foto}" alt="">` : ''}<div class="pw-mading-body"><strong>${NS.esc(m.judul)}</strong><div class="pw-subtext" style="margin:4px 0 0;">${NS.esc(m.author || '')}</div></div></div>`).join('')}</div>
      </div>`;
  };

  window.__pwBacaFotoMading = function(inp) {
    const f = inp.files && inp.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = e => {
      NS.byId('madBase64').value = e.target.result;
      const p = NS.byId('madPreview');
      p.src = e.target.result;
      p.style.display = 'block';
    };
    r.readAsDataURL(f);
  };

  window.__pwSimpanMading = function() {
    const user = NS.getStore(NS.KEYS.session, {});
    const judul = (NS.byId('madJudul')?.value || '').trim();
    const foto = NS.byId('madBase64')?.value || '';
    if (!judul) return alert('Isi judul mading.');
    const item = { id: Date.now(), judul, foto, author: user.nama || user.username };
    const list = NS.getStore(NS.KEYS.mading, []);
    list.unshift(item);
    NS.setStore(NS.KEYS.mading, list);
    NS.apiPost('simpanMading', item);
    NS.renderMading(user);
  };
})(window.PW_APP);
