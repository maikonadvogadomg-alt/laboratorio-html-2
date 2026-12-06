/* =========================================================================
   🧪 Laboratório HTML — 05-react.js · ⚛️ VER UM PROJETO REACT FUNCIONANDO
   Sem instalar nada, sem servidor, sem "npm":
   1) acha a entrada (o <script type="module" src="/src/main.tsx"> do index.html,
      ou src/main.tsx, src/index.jsx…);
   2) traduz cada .tsx/.jsx/.ts/.js do projeto com o Babel (vem da internet uma vez);
   3) peças de fora (react, lucide-react, axios…) vêm do esm.sh, na versão do package.json;
   4) .css do projeto entra como estilo; imagens viram dados; Tailwind liga sozinho.
   Limites (honesto): não roda servidor (Express), nem "process.env" de verdade.
   ========================================================================= */
(function (L) {
  'use strict';
  const BABEL = 'https://cdn.jsdelivr.net/npm/@babel/standalone@7.26.4/babel.min.js';
  const EXT = ['', '.tsx', '.ts', '.jsx', '.js', '.mjs', '/index.tsx', '/index.ts', '/index.jsx', '/index.js'];
  const CODIGO = /\.(tsx|ts|jsx|js|mjs)$/i;
  let babelP = null;
  const carregarBabel = () => window.Babel ? Promise.resolve(window.Babel) : (babelP = babelP || new Promise((ok, erro) => {
    const s = document.createElement('script'); s.src = BABEL; s.onload = () => ok(window.Babel); s.onerror = () => { babelP = null; erro(new Error('Não consegui baixar o tradutor de React (precisa de internet na primeira vez).')); }; document.head.appendChild(s);
  }));

  function pacote() { try { return JSON.parse(L.ler('package.json') || '{}'); } catch (e) { return {}; } }
  function versoes() { const p = pacote(); return Object.assign({}, p.devDependencies || {}, p.dependencies || {}); }
  const limpaV = (v) => String(v || '').replace(/^[\^~>=<\s]+/, '').split(/\s/)[0];
  function urlDePacote(esp, V, reactV) {
    const m = /^(@[^/]+\/[^/]+|[^/]+)(\/.*)?$/.exec(esp); if (!m) return null;
    const nome = m[1], sub = m[2] || ''; let v = limpaV(V[nome]);
    if (!/^\d/.test(v)) v = '';
    if (nome === 'react' || nome === 'react-dom') v = reactV;
    const deps = nome === 'react' ? '' : '?deps=react@' + reactV + ',react-dom@' + reactV;
    return 'https://esm.sh/' + nome + (v ? '@' + v : '') + sub + deps;
  }
  function acharArquivo(base) { for (const e of EXT) { const p = base + e; if (L.existe(p)) return p; } return null; }
  function resolverImport(de, esp) {
    let alvo = null;
    if (esp.startsWith('.')) { const pasta = de.split('/').slice(0, -1); for (const x of esp.split('/')) { if (x === '..') pasta.pop(); else if (x !== '.') pasta.push(x); } alvo = pasta.join('/'); }
    else if (esp.startsWith('@/')) alvo = (L.existe('src/' + esp.slice(2)) || acharArquivo('src/' + esp.slice(2)) ? 'src/' : 'client/src/') + esp.slice(2);
    else if (esp.startsWith('/')) alvo = esp.slice(1);
    else if (esp.startsWith('~/')) alvo = 'src/' + esp.slice(2);
    if (alvo == null) return null;
    return acharArquivo(alvo) || (L.existe(alvo) ? alvo : 'FALTA:' + alvo);
  }
  function entrada() {
    for (const idx of ['index.html', 'client/index.html', 'public/index.html']) {
      const h = L.ler(idx); if (!h) continue;
      const m = /<script[^>]*type=["']module["'][^>]*src=["']([^"']+)["']/i.exec(h) || /<script[^>]*src=["']([^"']+)["'][^>]*type=["']module["']/i.exec(h);
      if (m) { const base = idx.includes('/') ? idx.split('/').slice(0, -1).join('/') + '/' : ''; const p = acharArquivo((m[1].startsWith('/') ? base + m[1].slice(1) : base + m[1].replace(/^\.\//, ''))); if (p) return { p, html: h }; }
    }
    for (const c of ['src/main', 'src/index', 'client/src/main', 'src/App', 'App']) { const p = acharArquivo(c); if (p) return { p, html: L.ler('index.html') || '' }; }
    return null;
  }

  /** Monta a página que roda o React. Devolve { html, avisos, entrada, n } */
  L.montarReact = async () => {
    const B = await carregarBabel();
    const ent = entrada(); if (!ent) throw new Error('Não achei a entrada do React (src/main.tsx, src/index.jsx…).');
    const V = versoes(), reactV = limpaV(V.react) && /^\d/.test(limpaV(V.react)) ? limpaV(V.react) : '18.3.1';
    const mapa = {}, estilos = [], avisos = [], feitos = new Set(), fila = [ent.p];
    const chave = (p) => '@lab/' + p;
    while (fila.length) {
      const p = fila.shift(); if (feitos.has(p)) continue; feitos.add(p);
      let codigo = L.ler(p) || '';
      let saida;
      try {
        saida = B.transform(codigo, { filename: p, sourceType: 'module', presets: [['typescript', { isTSX: /\.tsx$/.test(p), allExtensions: true, onlyRemoveTypeImports: false }], ['react', { runtime: 'automatic' }]], retainLines: true }).code;
      } catch (e) { throw new Error('Erro no arquivo ' + p + ':\n' + String(e.message).split('\n').slice(0, 4).join('\n')); }
      saida = saida.replace(/(\bimport\s*(?:[\w*{}\s,$]+\s*from\s*)?|\bexport\s*[\w*{}\s,$]*\s*from\s*|\bimport\s*\()\s*(["'])([^"']+)\2/g, (todo, antes, q, esp) => {
        const r = resolverImport(p, esp);
        if (r === null) { const u = urlDePacote(esp, V, reactV); return u ? antes + q + u + q : todo; }
        if (r.startsWith('FALTA:')) { avisos.push('❌ ' + p + ' importa "' + esp + '", mas não achei o arquivo.'); return antes + q + 'data:text/javascript,export default {}' + q; }
        if (/\.css$/i.test(r)) { if (!feitos.has(r)) { feitos.add(r); estilos.push('/* ' + r + ' */\n' + (L.ler(r) || '').replace(/@tailwind[^;]*;/g, '').replace(/@import\s+["']tailwindcss[^;]*;/g, '')); } return /^\s*import\s*$/.test(antes) ? '/* css: ' + r + ' */ void 0' : antes + q + 'data:text/javascript,export default {}' + q; }
        if (/\.json$/i.test(r)) { mapa[chave(r)] = URL.createObjectURL(new Blob(['export default ' + (L.ler(r) || '{}')], { type: 'text/javascript' })); return antes + q + chave(r) + q; }
        if (!CODIGO.test(r)) { const u = L.dataURL(r); mapa[chave(r)] = URL.createObjectURL(new Blob(['export default ' + JSON.stringify(u)], { type: 'text/javascript' })); return antes + q + chave(r) + q; }
        fila.push(r); return antes + q + chave(r) + q;
      });
      saida = saida.replace(/\bimport\.meta\.env\b/g, '({MODE:"development",DEV:true,PROD:false,BASE_URL:"/"})').replace(/\bprocess\.env\.NODE_ENV\b/g, '"development"');
      mapa[chave(p)] = URL.createObjectURL(new Blob([saida], { type: 'text/javascript' }));
    }
    const tailwind = /tailwind/.test(L.ler('package.json') || '') || L.listar().some((p) => /tailwind\.config/.test(p));
    let corpo = '<div id="root"></div>';
    const mb = /<body[^>]*>([\s\S]*)<\/body>/i.exec(ent.html || ''); if (mb) corpo = mb[1].replace(/<script[\s\S]*?<\/script>/gi, '');
    if (!/id=["']root["']/.test(corpo) && !/id=["']app["']/.test(corpo)) corpo += '<div id="root"></div>';
    const html = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">' +
      '<style>html,body,*{overscroll-behavior:none}html,body{max-width:100%;overflow-x:hidden}</style>' +
      '<script>window.process={env:{NODE_ENV:"development"}};window.addEventListener("error",function(e){parent.postMessage({lab:"erro",t:String(e.message||e)},"*")});window.addEventListener("unhandledrejection",function(e){parent.postMessage({lab:"erro",t:String((e.reason&&e.reason.message)||e.reason)},"*")});<\/script>' +
      (tailwind ? '<script src="https://cdn.tailwindcss.com"><\/script>' : '') +
      '<script type="importmap">' + JSON.stringify({ imports: mapa }) + '<\/script>' +
      '<style>' + estilos.join('\n').replace(/<\/style/gi, '<\\/style') + '</style></head><body>' + corpo +
      '<script type="module">import "' + chave(ent.p) + '";<\/script></body></html>';
    return { html, avisos, entrada: ent.p, n: feitos.size };
  };
})(window.LAB);
