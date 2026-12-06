/* 🧪 Laboratório HTML — 02-abrir.js: 📥 abrir (HTML, vários arquivos ou ZIP) e ⬇ baixar o ZIP.
   - Do ZIP saem sozinhos: node_modules, .git, dist/build e "zips dentro do zip".
   - Ao baixar, o .env (senhas) NUNCA vai junto. */
(function (L) {
  'use strict';
  const LIXO = /(^|\/)(node_modules|\.git|\.cache|\.next|dist|build|\.upm|\.pythonlibs|__pycache__)\//;
  const SEGREDO = /(^|\/)\.env(\.|$)|(^|\/)(credentials|service-account)[^/]*\.json$/i;
  L.ehSegredo = (p) => SEGREDO.test(p);

  async function deZip(arq) {
    const z = await JSZip.loadAsync(arq);
    const nomes = Object.keys(z.files).filter((n) => !z.files[n].dir && !LIXO.test(n) && !/\.zip$/i.test(n) && !/(^|\/)(__MACOSX|\.DS_Store)/.test(n));
    // se tudo estiver dentro de uma pasta só, tira essa pasta do caminho
    const raiz = nomes.length && nomes.every((n) => n.includes('/') && n.split('/')[0] === nomes[0].split('/')[0]) ? nomes[0].split('/')[0] + '/' : '';
    const m = new Map(); let pulados = Object.keys(z.files).filter((n) => !z.files[n].dir).length - nomes.length;
    for (const n of nomes) {
      const p = n.slice(raiz.length);
      m.set(p, L.ehTexto(p) ? await z.files[n].async('string') : await z.files[n].async('uint8array'));
    }
    return { m, nome: (raiz.replace(/\/$/, '') || arq.name.replace(/\.zip$/i, '')), pulados };
  }
  L.abrirArquivos = async (lista) => {
    const arqs = [...lista]; if (!arqs.length) return;
    let m = new Map(), nome = '', pulados = 0;
    if (arqs.length === 1 && /\.zip$/i.test(arqs[0].name)) { const r = await deZip(arqs[0]); m = r.m; nome = r.nome; pulados = r.pulados; }
    else {
      for (const a of arqs) { const p = (a.webkitRelativePath || a.name).split('/').slice(a.webkitRelativePath ? 1 : 0).join('/') || a.name; if (LIXO.test(p)) { pulados++; continue; } m.set(p, L.ehTexto(p) ? await a.text() : new Uint8Array(await a.arrayBuffer())); }
      nome = arqs[0].webkitRelativePath ? arqs[0].webkitRelativePath.split('/')[0] : arqs[0].name.replace(/\.[^.]+$/, '');
      // um HTML solto vira index.html se não tiver outro
      if (m.size === 1) { const [p, v] = [...m][0]; if (/\.html?$/i.test(p) && p !== 'index.html') { m = new Map([['index.html', v]]); } }
    }
    if (!m.size) throw new Error('Não achei arquivos para abrir.');
    L.P.nome = nome; L.P.arquivos = m; L.mudou('abrir');
    L.aviso('📥 Abri "' + nome + '": ' + m.size + ' arquivo(s)' + (pulados ? ' · deixei de fora ' + pulados + ' de lixo (node_modules, .git, zips…)' : '') + '.', 'ok');
  };

  L.montarZip = async () => {
    const z = new JSZip(), base = (L.P.nome || 'projeto').replace(/[^\w.\- ()]+/g, '_');
    let tirados = 0;
    for (const p of L.listar()) { if (L.ehSegredo(p)) { tirados++; continue; } z.file(base + '/' + p, L.P.arquivos.get(p)); }
    const blob = await z.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
    return { blob, nome: base + '-lab.zip', tirados };
  };
  L.baixarZip = async () => { const r = await L.montarZip(); L.baixar(r.nome, r.blob); L.aviso('⬇ ' + r.nome + ' (' + L.tam(r.blob.size) + ')' + (r.tirados ? ' · o .env (senhas) ficou de fora' : ''), 'ok'); };
  L.mandarZip = async () => {
    const r = await L.montarZip(), f = new File([r.blob], r.nome, { type: 'application/zip' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: r.nome }); } catch (e) { if (e.name !== 'AbortError') L.baixar(r.nome, r.blob); } }
    else { L.baixar(r.nome, r.blob); L.aviso('Este aparelho não manda direto: baixei o ' + r.nome + '.', 'ok'); }
  };
})(window.LAB);
