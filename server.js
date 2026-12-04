const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT || 8787);
const ROOT = __dirname;
const DATA_FILE = process.env.LEADS_DATA_FILE || path.join(ROOT, 'data', 'leads.json');
const MAX_BODY = 32 * 1024;
const allowedTypes = new Set([
  'خرید تجهیزات ایمنی',
  'تدوین HSE Plan',
  'مشاوره و ممیزی HSE',
  'اپلیکیشن و ابزار دیجیتال',
  'طراحی سایت و منوی QR',
  'سایر درخواست‌ها'
]);

function ensureDataFile() {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]\n', 'utf8');
}

function send(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(payload);
}

function validate(input) {
  const name = String(input.name || '').trim();
  const phone = String(input.phone || '').trim();
  const requestType = String(input.requestType || '').trim();
  const message = String(input.message || '').trim();
  if (!name || name.length > 100) return 'نام الزامی است و باید حداکثر ۱۰۰ کاراکتر باشد.';
  if (!phone || phone.length > 30) return 'شماره تماس الزامی است و باید حداکثر ۳۰ کاراکتر باشد.';
  if (!/^[+()\d\s-]{7,30}$/.test(phone)) return 'فرمت شماره تماس معتبر نیست.';
  if (!allowedTypes.has(requestType)) return 'موضوع درخواست معتبر نیست.';
  if (message.length > 1500) return 'شرح درخواست باید حداکثر ۱۵۰۰ کاراکتر باشد.';
  return null;
}

function saveLead(input) {
  ensureDataFile();
  const current = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '[]');
  const lead = {
    id: crypto.randomUUID(),
    name: String(input.name).trim(),
    phone: String(input.phone).trim(),
    requestType: String(input.requestType).trim(),
    message: String(input.message || '').trim(),
    source: 'وب‌سایت NUVEX HSE',
    createdAt: new Date().toISOString(),
    status: 'new'
  };
  current.push(lead);
  fs.writeFileSync(DATA_FILE, JSON.stringify(current, null, 2) + '\n', 'utf8');
  return lead;
}

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/api/health') return send(res, 200, { ok: true, service: 'nuvex-hse-leads' });
  if (req.method === 'POST' && req.url === '/api/leads') {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > MAX_BODY) req.destroy();
    });
    req.on('end', () => {
      try {
        const input = JSON.parse(raw || '{}');
        if (input.website) return send(res, 400, { ok: false, error: 'spam' });
        const error = validate(input);
        if (error) return send(res, 422, { ok: false, error });
        const lead = saveLead(input);
        return send(res, 201, { ok: true, id: lead.id, message: 'درخواست با موفقیت ثبت شد.' });
      } catch {
        return send(res, 400, { ok: false, error: 'بدنهٔ درخواست معتبر نیست.' });
      }
    });
    return;
  }
  if (req.method !== 'GET') return send(res, 405, { ok: false, error: 'روش درخواست پشتیبانی نمی‌شود.' });
  const requested = req.url === '/' ? '/index.html' : req.url.split('?')[0];
  let decoded;
  try { decoded = decodeURIComponent(requested); }
  catch { return send(res, 400, { ok: false, error: 'مسیر نامعتبر است.' }); }
  if (decoded.split('/').some(part => part.startsWith('.') || part === 'data') || /\.(?:zip|md|txt)$/i.test(decoded)) return send(res, 404, { ok: false, error: 'یافت نشد.' });
  const file = path.resolve(ROOT, '.' + requested);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return send(res, 404, { ok: false, error: 'یافت نشد.' });
  const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
  res.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

server.listen(PORT, '0.0.0.0', () => console.log(`NUVEX HSE backend listening on http://0.0.0.0:${PORT}`));
