/* 🧪 Laboratório HTML — 07-procurar.js · 🔎 PROCURAR E TROCAR em todos os arquivos
   Escreve o que procurar → vê onde aparece (arquivo, linha, um pedacinho) → escreve
   pelo que trocar → "Trocar todos". Antes tira uma foto: ↩ Desfazer volta. */
(function (L) {
  'use strict';
  const E = L.esc;
  function achar(termo, so, maiusc) {
    const res = []; if (!termo) return res;
    const t = maiusc ? termo : termo.toLowerCase();
    for (const p of L.listar()) {
      if (!L.ehTexto(p) || L.ehSegredo(p) || (so && p !== so)) continue;
      const linhas = (L.ler(p) || '').split('\n');
      linhas.forEach((ln, i) => { const a = maiusc ? ln : ln.toLowerCase(); let k = a.indexOf(t); while (k >= 0) { res.push({ p, n: i + 1, ln, k }); k = a.indexOf(t, k + t.length); } });
    }
    return res;
  }
  L.pintarProcurar = (sec) => {
    const htmls = L.listar().filter((p) => L.ehTexto(p) && !L.ehSegredo(p));
    sec.innerHTML = '<div class="cx"><h3>🔎 Procurar e trocar</h3><p class="mut">Procura em todos os arquivos de texto do projeto (menos o .env). Ex.: procure <b>#2563eb</b> e troque por <b>#16a34a</b> para mudar uma cor no app todo.</p>' +
      '<input class="campo" id="pq-t" placeholder="o que procurar" autocomplete="off">' +
      '<input class="campo" id="pq-n" placeholder="trocar por (pode deixar vazio para apagar)" autocomplete="off">' +
      '<select class="campo" id="pq-so"><option value="">em todos os arquivos</option>' + htmls.map((p) => '<option>' + E(p) + '</option>').join('') + '</select>' +
      '<label class="mut"><input type="checkbox" id="pq-m"> diferenciar MAIÚSCULA de minúscula</label>' +
      '<div class="linha" style="border:0"><button class="bt f" id="pq-ir">🔎 Procurar</button><button class="bt" id="pq-trocar" disabled>🔁 Trocar todos</button></div><div id="pq-res"></div></div>';
    const $ = (id) => sec.querySelector('#' + id);
    let ultimo = [];
    const procurar = () => {
      const t = $('pq-t').value; ultimo = achar(t, $('pq-so').value, $('pq-m').checked);
      $('pq-trocar').disabled = !ultimo.length;
      if (!t) { $('pq-res').innerHTML = ''; return; }
      const porArq = {}; ultimo.forEach((r) => { porArq[r.p] = (porArq[r.p] || 0) + 1; });
      $('pq-res').innerHTML = !ultimo.length ? '<p class="mut">Não achei "' + E(t) + '".</p>' :
        '<p><b>' + ultimo.length + '</b> vez(es) em <b>' + Object.keys(porArq).length + '</b> arquivo(s):</p>' +
        ultimo.slice(0, 150).map((r) => { const ini = Math.max(0, r.k - 40), pd = r.ln.slice(ini, r.k + t.length + 40); const kk = r.k - ini; return '<div class="linha"><span class="nome"><small class="mut">' + E(r.p) + ' · linha ' + r.n + '</small><br><code>' + E(pd.slice(0, kk)) + '<mark>' + E(pd.slice(kk, kk + t.length)) + '</mark>' + E(pd.slice(kk + t.length)) + '</code></span></div>'; }).join('') +
        (ultimo.length > 150 ? '<p class="mut">…e mais ' + (ultimo.length - 150) + '.</p>' : '');
    };
    $('pq-ir').onclick = procurar;
    $('pq-t').onkeydown = (e) => { if (e.key === 'Enter') procurar(); };
    $('pq-trocar').onclick = () => {
      const t = $('pq-t').value, n = $('pq-n').value, so = $('pq-so').value, m = $('pq-m').checked; if (!t) return;
      L.foto('Antes de trocar "' + t + '"');
      const re = new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), m ? 'g' : 'gi');
      let total = 0, arqs = 0;
      for (const p of L.listar()) {
        if (!L.ehTexto(p) || L.ehSegredo(p) || (so && p !== so)) continue;
        const s = L.ler(p) || ''; let c = 0; const novo = s.replace(re, () => { c++; return n; });
        if (c) { L.escrever(p, novo, true); total += c; arqs++; }
      }
      L.mudou('trocar');
      L.aviso('🔁 Troquei ' + total + ' vez(es) em ' + arqs + ' arquivo(s). ↩ Desfazer volta.', 'ok');
      procurar();
    };
  };
})(window.LAB);
