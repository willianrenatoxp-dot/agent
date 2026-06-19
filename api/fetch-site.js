// /api/fetch-site.js
// Busca o HTML real do site direto do servidor da Vercel — sem CORS,
// sem depender de proxies públicos de terceiros.

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { url } = req.query;
  if (!url) {
    return res.status(400).json({ ok: false, error: 'Parâmetro "url" é obrigatório' });
  }

  let targetUrl;
  try {
    targetUrl = new URL(url);
    if (!['http:', 'https:'].includes(targetUrl.protocol)) {
      throw new Error('Protocolo inválido');
    }
  } catch (e) {
    return res.status(400).json({ ok: false, error: 'URL inválida' });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(targetUrl.toString(), {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        // User-Agent de navegador real evita bloqueios triviais de anti-bot
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
      }
    });

    clearTimeout(timeout);

    if (!response.ok) {
      return res.status(200).json({
        ok: false,
        httpStatus: response.status,
        error: `O site respondeu com status HTTP ${response.status}`
      });
    }

    const html = await response.text();

    // Verifica llms.txt e robots.txt em paralelo (mesma origem, mesma chamada)
    const [llmsTxtRes, robotsTxtRes] = await Promise.allSettled([
      fetch(targetUrl.origin + '/llms.txt', { signal: AbortSignal.timeout(5000) }),
      fetch(targetUrl.origin + '/robots.txt', { signal: AbortSignal.timeout(5000) }),
    ]);

    const llmsTxtExists = llmsTxtRes.status === 'fulfilled' && llmsTxtRes.value.ok;
    const robotsTxtContent = robotsTxtRes.status === 'fulfilled' && robotsTxtRes.value.ok
      ? await robotsTxtRes.value.text()
      : null;

    return res.status(200).json({
      ok: true,
      html: html.slice(0, 50000), // limite de segurança no payload
      finalUrl: response.url,
      httpStatus: response.status,
      llmsTxtExists,
      robotsTxtContent: robotsTxtContent ? robotsTxtContent.slice(0, 2000) : null,
    });

  } catch (e) {
    clearTimeout(timeout);
    const isTimeout = e.name === 'AbortError';
    return res.status(200).json({
      ok: false,
      error: isTimeout ? 'Timeout ao acessar o site (10s)' : e.message
    });
  }
}
