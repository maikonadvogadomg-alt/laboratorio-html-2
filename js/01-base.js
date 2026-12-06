/* =========================================================================
   🧪 Laboratório HTML — 01-base.js (05/12)
   O projeto aberto fica aqui: uma lista de arquivos (caminho → conteúdo).
   Guarda SÓ o projeto aberto no aparelho (para não perder se fechar);
   🗑 Fechar o projeto apaga tudo do aparelho.
   ========================================================================= */
(function () {
  'use strict';
  const L = (window.LAB = window.LAB || {});
  const TEXTO = /\.(html?|css|js|mjs|cjs|jsx|tsx|ts|json|md|txt|svg|xml|yml|yaml|env|gitignore|map|vue|svelte)$/i;
  const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', ico: 'image/x-icon', mp3: 'audio/mpeg', mp4: 'video/mp4', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', pdf: 'application/pdf' };
  L.ehTexto = (p) => TEXTO.test(p) || !/\.[a-z0-9]+$/i.test(p.split('/').pop());
  L.mime = (p) => MIME[(p.split('.').pop() || '').toLowerCase()] || 'application/octet-stream';
  L.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  L.tam = (n) => n < 1024 ? n + ' B' : n < 1048576 ? Math.round(n / 1024) + ' KB' : (n / 1048576).toFixed(1).replace('.', ',') + ' MB';

  // ── o projeto ──
  const P = (L.P = { nome: '', arquivos: new Map() }); // caminho → string | Uint8Array
  const ouvintes = [];
  L.aoMudar = (fn) => ouvintes.push(fn);
  let salvarDepois = null;
  function mudou(tipo) { ouvintes.forEach((fn) => { try { fn(tipo); } catch (e) { console.error(e); } }); clearTimeout(salvarDepois); if (tipo === 'escrever') salvarDepois = setTimeout(guardar, 400); else guardar(); }
  L.mudou = mudou;
  L.listar = () => [...P.arquivos.keys()].sort((a, b) => a.localeCompare(b));
  L.ler = (p) => { const v = P.arquivos.get(p); return v == null ? null : typeof v === 'string' ? v : new TextDecoder().decode(v); };
  L.lerBytes = (p) => { const v = P.arquivos.get(p); return v == null ? null : typeof v === 'string' ? new TextEncoder().encode(v) : v; };
  L.escrever = (p, conteudo, quieto) => { P.arquivos.set(p, conteudo); if (!quieto) mudou('escrever'); };
  L.apagar = (p) => { P.arquivos.delete(p); mudou('apagar'); };
  L.existe = (p) => P.arquivos.has(p);
  L.dataURL = (p) => {
    const v = P.arquivos.get(p); if (v == null) return null;
    const m = L.mime(p);
    if (typeof v === 'string') return 'data:' + m + ';charset=utf-8,' + encodeURIComponent(v);
    let s = ''; for (let i = 0; i < v.length; i += 0x8000) s += String.fromCharCode.apply(null, v.subarray(i, i + 0x8000));
    return 'data:' + m + ';base64,' + btoa(s);
  };
  L.tamanhoDe = (p) => { const v = P.arquivos.get(p); return v == null ? 0 : typeof v === 'string' ? new Blob([v]).size : v.length; };

  // ── ↩ desfazer do app todo (antes de consertar / dividir) ──
  const fotos = [];
  L.foto = (rotulo) => { fotos.push({ rotulo, arquivos: new Map(P.arquivos) }); if (fotos.length > 8) fotos.shift(); };
  L.temFoto = () => fotos.length > 0;
  L.voltarFoto = () => { const f = fotos.pop(); if (!f) return null; P.arquivos = f.arquivos; mudou('voltar'); return f.rotulo; };

  // ── guardar no aparelho só o projeto aberto (IndexedDB) ──
  const abrirDB = () => new Promise((ok, erro) => { const r = indexedDB.open('laboratorio-html', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error); });
  async function guardar() {
    try { const db = await abrirDB(); const t = db.transaction('p', 'readwrite'); t.objectStore('p').put(P.nome ? { nome: P.nome, arquivos: [...P.arquivos.entries()] } : null, 'atual'); } catch (e) {}
  }
  L.recuperar = async () => {
    try {
      const db = await abrirDB();
      const v = await new Promise((ok) => { const g = db.transaction('p').objectStore('p').get('atual'); g.onsuccess = () => ok(g.result); g.onerror = () => ok(null); });
      if (v && v.nome) { P.nome = v.nome; P.arquivos = new Map(v.arquivos); mudou('abrir'); return true; }
    } catch (e) {}
    return false;
  };
  window.addEventListener('pagehide', () => { clearTimeout(salvarDepois); guardar(); });
  L.fechar = async () => { P.nome = ''; P.arquivos = new Map(); fotos.length = 0; mudou('fechar'); await guardar(); };

  // ── avisos ──
  L.aviso = (t, tipo) => {
    let el = document.getElementById('aviso'); if (!el) return;
    el.textContent = t; el.className = 'aviso ' + (tipo || ''); el.hidden = false;
    clearTimeout(el._t); el._t = setTimeout(() => { el.hidden = true; }, tipo === 'erro' ? 7000 : 3500);
  };
  L.baixar = (nome, blob) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); };
})();
