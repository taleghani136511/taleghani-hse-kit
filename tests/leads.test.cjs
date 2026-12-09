const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const net = require('node:net');

function reservePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(error => error ? reject(error) : resolve(port));
    });
  });
}

async function waitForHealth(url, child) {
  const deadline = Date.now() + 5000;
  let lastError;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`Server exited early with code ${child.exitCode}`);
    try {
      const response = await fetch(`${url}/api/health`);
      if (response.ok) return;
      lastError = new Error(`Health check returned ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  throw lastError || new Error('Server did not become ready');
}

async function main() {
  const port = await reservePort();
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'taleghani-hse-leads-test-'));
  const dataFile = path.join(tempDir, 'leads.json');
  const serverPath = path.join(__dirname, '..', 'server.js');
  const child = spawn(process.execPath, [serverPath], {
    env: { ...process.env, PORT: String(port), LEADS_DATA_FILE: dataFile },
    stdio: ['ignore', 'ignore', 'pipe']
  });
  const baseUrl = `http://127.0.0.1:${port}`;
  let stderr = '';
  child.stderr.setEncoding('utf8');
  child.stderr.on('data', chunk => { stderr += chunk; });

  try {
    await waitForHealth(baseUrl, child);

    const health = await fetch(`${baseUrl}/api/health`);
    assert.equal(health.status, 200);
    assert.deepEqual(await health.json(), { ok: true, service: 'nuvex-hse-leads' });

    const spam = await fetch(`${baseUrl}/api/leads`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ website: 'filled by a bot' })
    });
    assert.equal(spam.status, 400);
    assert.equal((await spam.json()).error, 'spam');
    assert.equal(fs.existsSync(dataFile), false, 'Honeypot requests must not create a lead file');

    const invalidPhone = await fetch(`${baseUrl}/api/leads`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'آزمون', phone: 'not-a-phone', requestType: 'سایر درخواست‌ها' })
    });
    assert.equal(invalidPhone.status, 422);
    assert.match((await invalidPhone.json()).error, /شماره تماس/);
    assert.equal(fs.existsSync(dataFile), false, 'Invalid requests must not be stored');

    const invalidType = await fetch(`${baseUrl}/api/leads`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'آزمون', phone: '+982112345678', requestType: 'unknown' })
    });
    assert.equal(invalidType.status, 422);
    assert.match((await invalidType.json()).error, /موضوع درخواست/);

    const malformed = await fetch(`${baseUrl}/api/leads`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{invalid json'
    });
    assert.equal(malformed.status, 400);
    assert.match((await malformed.json()).error, /بدنهٔ درخواست/);

    const accepted = await fetch(`${baseUrl}/api/leads`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'دادهٔ آزمایشی',
        phone: '+982112345678',
        requestType: 'سایر درخواست‌ها',
        message: 'تست خودکار؛ بدون دادهٔ شخصی واقعی.'
      })
    });
    assert.equal(accepted.status, 201);
    const acceptedBody = await accepted.json();
    assert.equal(acceptedBody.ok, true);
    assert.match(acceptedBody.id, /^[0-9a-f-]{36}$/i);

    const saved = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    assert.equal(saved.length, 1);
    assert.equal(saved[0].name, 'دادهٔ آزمایشی');
    assert.equal(saved[0].status, 'new');
    assert.equal(saved[0].source, 'وب‌سایت NUVEX HSE');
    assert.equal(typeof saved[0].createdAt, 'string');

    console.log('PASS: health check, honeypot, input validation, malformed JSON, and temporary lead storage.');
  } catch (error) {
    if (stderr) error.message += `\nServer stderr:\n${stderr}`;
    throw error;
  } finally {
    child.kill('SIGTERM');
    await new Promise(resolve => {
      if (child.exitCode !== null) return resolve();
      child.once('exit', resolve);
      setTimeout(() => { child.kill('SIGKILL'); resolve(); }, 2000).unref();
    });
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
