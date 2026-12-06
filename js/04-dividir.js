/* =========================================================================
   🧪 Laboratório HTML — 04-dividir.js · ✂️ HTML GRANDE → MÓDULOS
   Tira de dentro do HTML, na MESMA ordem:
   - cada <style> → css/<nome>-N.css  (e põe <link> no lugar)
   - cada <script> comum → js/<nome>-N.js  (e põe <script src> no lugar)
   Não mexe em: <script type="module">, importmap, JSON, scripts minúsculos.
   O app continua igual — só fica em pedaços que dá para mexer e mandar para a IA.
   Antes tira uma foto: ↩ Desfazer volta o HTML inteiro.
   ========================================================================= */
(function (L) {
  'use strict';
  L.dividir = (caminho) => {
    const s = L.ler(caminho); if (s == null) throw new Error('Não achei ' + caminho);
    const base = caminho.split('/').pop().replace(/\.html?$/i, '').replace(/[^\w-]+/g, '-') || 'pagina';
    const pasta = caminho.includes('/') ? caminho.split('/').slice(0, -1).join('/') + '/' : '';
    let nCss = 0, nJs = 0; const novos = [];
    const livre = (p) => { let q = p, i = 2; while (L.existe(q) || novos.includes(q)) q = p.replace(/(\.\w+)$/, '-' + i++ + '$1'); return q; };
    L.foto('Antes do ✂️ Dividir ' + caminho);
    // uma passada só, na ordem da página: um <style> escrito DENTRO de um script fica onde está
    const saida = s.replace(/<(script|style)(\s[^>]*)?>([\s\S]*?)<\/\1>/gi, (todo, tag, attrs, corpo) => {
      attrs = attrs || '';
      if (/^style$/i.test(tag)) {
        if (corpo.trim().length < 300 || /id=["']tela-firme["']/.test(attrs)) return todo;
        const p = livre(pasta + 'css/' + base + '-' + (++nCss) + '.css'); novos.push(p); L.escrever(p, corpo.replace(/^\n/, ''), true);
        const media = /media=["'][^"']*["']/i.exec(attrs);
        return '<link rel="stylesheet" href="' + p.slice(pasta.length) + '"' + (media ? ' ' + media[0] : '') + '>';
      }
      if (/\ssrc=/i.test(attrs) || corpo.trim().length < 300) return todo;
      const tipo = /type=["']([^"']+)["']/i.exec(attrs); if (tipo && !/^(text|application)\/javascript$/i.test(tipo[1])) return todo;
      const p = livre(pasta + 'js/' + base + '-' + (++nJs) + '.js'); novos.push(p);
      L.escrever(p, corpo.replace(/^\n/, ''), true);
      return '<script src="' + p.slice(pasta.length) + '"' + attrs.replace(/\s+$/, '') + '></script>';
    });
    if (!novos.length) { L.voltarFoto(); return { novos: [], antes: s.length, depois: s.length }; }
    L.escrever(caminho, saida, true); L.mudou('dividir');
    return { novos, antes: s.length, depois: saida.length };
  };
})(window.LAB);
