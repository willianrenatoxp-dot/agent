// /api/analyze.js
// Recebe o prompt já montado pelo frontend e chama a API do Claude
// com a chave protegida nas variáveis de ambiente da Vercel.
// O navegador do usuário NUNCA vê a chave de API.

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Use POST' });
  }

  const { prompt, maxTokens } = req.body || {};
  if (!prompt) {
    return res.status(400).json({ ok: false, error: 'Campo "prompt" é obrigatório' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ ok: false, error: 'ANTHROPIC_API_KEY não configurada no servidor. Configure em Project Settings → Environment Variables na Vercel.' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: maxTokens || 2000,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ ok: false, error: data.error?.message || 'Erro na API do Claude' });
    }

    const text = (data.content || []).map(b => b.text || '').join('').trim();
    return res.status(200).json({ ok: true, text });

  } catch (e) {
    return res.status(500).json({ ok: false, error: e.message });
  }
}
