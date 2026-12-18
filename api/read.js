// Optional: reads a page of handwriting with an OpenAI vision model, for "Read with AI" on the
// hosted site. Off unless OPENAI_API_KEY is set. The page only sends strips of the photo here
// after the person presses the button; nothing is stored.
//   GET  /api/read                       -> { enabled, provider, maxImages }
//   POST /api/read { prompt, images[] }  -> { text }   images: JPEG/PNG data URLs, in reading order
const MODEL = process.env.OPENAI_READ_MODEL || 'gpt-6-astra';
const MAX_IMAGES = 8, MAX_IMAGE_CHARS = 700000, MAX_PROMPT = 2000;

const sameSite = req => {
  const origin = req.headers.origin || req.headers.referer || '';
  try { return new URL(origin).host === req.headers.host; } catch { return false; }
};

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const key = process.env.OPENAI_API_KEY;
  if (req.method === 'GET') return res.status(200).json({ enabled: !!key, provider: 'OpenAI', maxImages: MAX_IMAGES });
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!key) return res.status(404).json({ error: 'disabled' });
  if (!sameSite(req)) return res.status(403).json({ error: 'origin' });

  const { prompt, images } = req.body || {};
  if (typeof prompt !== 'string' || !prompt || prompt.length > MAX_PROMPT) return res.status(400).json({ error: 'prompt' });
  if (!Array.isArray(images) || !images.length || images.length > MAX_IMAGES) return res.status(400).json({ error: 'images' });
  if (!images.every(u => typeof u === 'string' && u.length <= MAX_IMAGE_CHARS && /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(u))) return res.status(400).json({ error: 'images' });

  try {
    const r = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
      body: JSON.stringify({
        model: MODEL,
        max_output_tokens: 4000,
        store: false,
        input: [{ role: 'user', content: [{ type: 'input_text', text: prompt }, ...images.map(image_url => ({ type: 'input_image', image_url, detail: 'high' }))] }],
      }),
    });
    if (!r.ok) return res.status(r.status === 429 ? 429 : 502).json({ error: 'upstream' });
    const data = await r.json();
    const text = typeof data.output_text === 'string' ? data.output_text
      : (data.output || []).flatMap(o => o.content || []).filter(c => c.type === 'output_text').map(c => c.text).join('');
    return res.status(200).json({ text: String(text || '').slice(0, 20000) });
  } catch {
    return res.status(502).json({ error: 'upstream' });
  }
};
