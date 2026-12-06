/* =========================================================================
   🧪 Laboratório HTML — 03-consertar.js · 🔧 CONSERTAR SOZINHO
   Olha o projeto inteiro e conserta o que dá sem perguntar nada técnico:
   🧷 tela firme (sem zoom, sem escorregar, sem chiclete) em cada HTML
   🔤 acentos (charset) e língua (pt-BR) que faltam
   🧹 restos da Replit (faixa, selo, scripts deles)
   🛣️ caminhos que começam com "/" (quebram no GitHub Pages) → caminho certo
   E AVISA (sem mexer): arquivo que falta, senha no projeto, HTML grande, React.
   Antes de mexer tira uma foto: ↩ Desfazer volta tudo.
   ========================================================================= */
(function (L) {
  'use strict';
  const VP = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no';
  const FIRME = '<style id="tela-firme">html,body{max-width:100%;overflow-x:hidden;touch-action:pan-x pan-y}html,body,*{overscroll-behavior:none}</style>';
  const REPLIT = [
    /<script[^>]*replit\.com\/public\/js\/replit-(dev-banner|badge)[^>]*>\s*<\/script>\s*/gi,
    /<script[^>]*src=["'][^"']*replit[^"']*(banner|badge|cartographer|devtools)[^"']*["'][^>]*>\s*<\/script>\s*/gi,
    /<div[^>]*id=["']replit-[^"']*["'][^>]*>\s*<\/div>\s*/gi,
  ];
  const ehReact = () => { const pk = L.ler('package.json') || ''; return /"react"\s*:/.test(pk) || L.listar().some((p) => /\.(jsx|tsx)$/.test(p) && !/node_modules/.test(p)); };
  L.ehReact = ehReact;

  function cabeca(s) { const h = /<head[^>]*>/i.exec(s); const e = s.toLowerCase().indexOf('</head>'); return h && e > h.index ? { ini: h.index + h[0].length, fim: e } : null; }
  function resolver(base, ref) {
    const pasta = base.includes('/') ? base.split('/').slice(0, -1).join('/') + '/' : '';
    const pt = []; for (const x of ((ref.startsWith('/') ? '' : pasta) + ref.split(/[?#]/)[0]).split('/')) { if (x === '..') pt.pop(); else if (x && x !== '.') pt.push(x); }
    try { return decodeURIComponent(pt.join('/')); } catch (e) { return pt.join('/'); }
  }
  L.resolver = resolver;

  /** Olha e conserta. Devolve { feitos:[], avisos:[] }. Com so=true, só olha (não muda nada). */
  L.consertar = (so) => {
    const feitos = [], avisos = [], react = ehReact();
    if (!so) L.foto('Antes do 🔧 Consertar');
    const html = L.listar().filter((p) => /\.html?$/i.test(p));
    let firme = 0, charset = 0, lingua = 0, replit = 0, barras = 0;
    for (const p of html) {
      let s = L.ler(p), antes = s;
      // 🧹 Replit
      for (const r of REPLIT) s = s.replace(r, () => { replit++; return ''; });
      const c = cabeca(s);
      if (c) {
        let cab = s.slice(c.ini, c.fim);
        if (!/<meta[^>]*charset/i.test(cab)) { cab = '\n<meta charset="utf-8">' + cab; charset++; }
        if (!/id=["']tela-firme["']/.test(cab)) {
          const m = /<meta[^>]*name=["']viewport["'][^>]*>/i.exec(cab);
          if (m) { const fit = /viewport-fit=cover/.test(m[0]) ? ', viewport-fit=cover' : ''; cab = cab.slice(0, m.index) + m[0].replace(/content=["'][^"']*["']/i, 'content="' + VP + fit + '"') + '\n' + FIRME + cab.slice(m.index + m[0].length); }
          else cab = '\n<meta name="viewport" content="' + VP + '">\n' + FIRME + cab;
          firme++;
        }
        s = s.slice(0, c.ini) + cab + s.slice(c.fim);
      } else avisos.push('⚠ ' + p + ': não tem a parte <head> — não dá para pôr a tela firme nele.');
      if (/<html(?![^>]*\blang=)[^>]*>/i.test(s)) { s = s.replace(/<html(?![^>]*\blang=)([^>]*)>/i, '<html lang="pt-BR"$1>'); lingua++; }
      // 🛣️ caminhos com "/" na frente (só em projeto HTML simples; no React/Vite é normal)
      if (!react) s = s.replace(/(\s(?:src|href)=["'])\/(?!\/)([^"'#?]+)([^"']*["'])/gi, (t, a, cam, b) => { if (L.existe(cam)) { barras++; return a + cam + b; } return t; });
      // ❌ arquivos que faltam
      const refs = [...s.matchAll(/\s(?:src|href)=["']([^"'#?]+)/gi)].map((m) => m[1]).filter((r) => !/^(https?:|data:|mailto:|tel:|javascript:|\/\/|blob:)/i.test(r) && !/^\{|\$\{/.test(r));
      for (const r of refs) { const alvo = resolver(p, r); if (alvo && !L.existe(alvo) && !(react && /^(src\/|\/src\/)/.test(r))) avisos.push('❌ ' + p + ' chama "' + r + '", mas esse arquivo não está no projeto.'); }
      if (!so && s !== antes) L.escrever(p, s, true);
    }
    if (firme) feitos.push('🧷 Tela firme (sem zoom, sem escorregar para o lado, sem chiclete) em ' + firme + ' página(s).');
    if (charset) feitos.push('🔤 Acentos certos (charset) em ' + charset + ' página(s).');
    if (lingua) feitos.push('🇧🇷 Língua português (lang) em ' + lingua + ' página(s).');
    if (replit) feitos.push('🧹 Tirei ' + replit + ' resto(s) da Replit (faixa/selo).');
    if (barras) feitos.push('🛣️ Corrigi ' + barras + ' caminho(s) que começavam com "/" (quebrava no GitHub Pages).');
    // avisos gerais
    L.listar().filter(L.ehSegredo).forEach((p) => avisos.push('🔒 ' + p + ' tem senhas/chaves. Ele NÃO vai junto quando você baixar o zip.'));
    html.filter((p) => L.tamanhoDe(p) > 150 * 1024).forEach((p) => avisos.push('✂️ ' + p + ' é grande (' + L.tam(L.tamanhoDe(p)) + '). Na aba ✂️ Dividir ele vira módulos.'));
    if (react) avisos.push('⚛️ É um projeto React: veja funcionando na aba ⚛️ React.');
    if (!html.length && !react) avisos.push('⚠ Não achei nenhum HTML neste projeto.');
    if (!so) { if (feitos.length) L.mudou('consertar'); }
    return { feitos, avisos };
  };
})(window.LAB);
