/* 🧪 Laboratório HTML — 06-ia.js · 🤖 a IA (opcional)
   Serve para "a IA muda SÓ este pedaço" no 🎯 Tocar e mudar e para explicar erro do ⚛️ React.
   A chave fica SÓ neste aparelho. Nunca mande chave para ninguém (nem para chat). */
(function (L) {
  'use strict';
  const CH = 'lab-html:ia';
  const PADRAO = { gemini: 'gemini-2.5-flash', claude: 'claude-haiku-4-5', groq: 'llama-3.3-70b-versatile' };
  L.iaCfg = () => { try { return Object.assign({ prov: 'gemini', chave: '', modelo: '' }, JSON.parse(localStorage.getItem(CH) || '{}')); } catch (e) { return { prov: 'gemini', chave: '', modelo: '' }; } };
  L.iaGuardar = (c) => { try { localStorage.setItem(CH, JSON.stringify(c)); } catch (e) {} };
  L.iaLigada = () => !!L.iaCfg().chave;
  L.iaChat = async (msgs, sistema) => {
    const c = L.iaCfg(); if (!c.chave) throw new Error('Ponha a chave da IA em ⚙️ IA (a do Gemini é grátis).');
    const modelo = c.modelo || PADRAO[c.prov];
    const texto = msgs.map((m) => m.content).join('\n\n');
    let r, j;
    if (c.prov === 'gemini') {
      r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(modelo) + ':generateContent?key=' + encodeURIComponent(c.chave), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ systemInstruction: sistema ? { parts: [{ text: sistema }] } : undefined, contents: [{ role: 'user', parts: [{ text: texto }] }] }) });
      j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error('Gemini: ' + ((j.error && j.error.message) || r.status));
      return ((((j.candidates || [])[0] || {}).content || {}).parts || []).map((x) => x.text || '').join('');
    }
    if (c.prov === 'claude') {
      r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-api-key': c.chave, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify({ model: modelo, max_tokens: 4000, system: sistema || undefined, messages: [{ role: 'user', content: texto }] }) });
      j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error('Claude: ' + ((j.error && j.error.message) || r.status));
      return (j.content || []).map((x) => x.text || '').join('');
    }
    r = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + c.chave }, body: JSON.stringify({ model: modelo, messages: (sistema ? [{ role: 'system', content: sistema }] : []).concat([{ role: 'user', content: texto }]) }) });
    j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error('Groq: ' + ((j.error && j.error.message) || r.status));
    return ((j.choices || [])[0] || {}).message ? j.choices[0].message.content : '';
  };
})(window.LAB);
