import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { preview } from 'vite';

// Exercise the production bundle and same-origin API on disposable local data.
const server = spawn(process.env.JAVA || 'java', [
  '-jar', '../backend/target/bank-management-system-1.0.0.jar',
  '--spring.profiles.active=demo', '--server.address=127.0.0.1', '--server.port=18081',
  '--spring.datasource.url=jdbc:h2:mem:smoke', '--spring.jpa.hibernate.ddl-auto=create-drop',
  '--logging.level.root=WARN'
], {
  stdio: 'inherit',
  env: { ...process.env, ADMIN_EMAIL: 'operator@example.invalid', ADMIN_PASSWORD: randomUUID() }
});
let frontend;
try {
  for (let i = 0; i < 120; i++) {
    assert.equal(server.exitCode, null, 'Demo server exited early');
    await new Promise(resolve => setTimeout(resolve, 1000));
    if (await fetch('http://127.0.0.1:18081/api/auth/csrf').then(r => r.ok, () => false)) break;
  }
  frontend = await preview({
    preview: { host: '127.0.0.1', port: 14173, strictPort: true,
      proxy: { '/api': { target: 'http://127.0.0.1:18081', changeOrigin: true } } }
  });
  const base = 'http://127.0.0.1:14173';
  assert.match(await (await fetch(base)).text(), /AuraBank/);
  let cookie = '';
  async function call(path, expected, data) {
    const token = data && (await call('/auth/csrf', 200)).token;
    const response = await fetch(base + '/api' + path, {
      method: data ? 'POST' : 'GET',
      headers: { cookie, ...(data && { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': token }) },
      body: JSON.stringify(data)
    });
    for (const header of response.headers.getSetCookie()) {
      if (header.startsWith('JSESSIONID=')) cookie = header.split(';')[0];
    }
    assert.equal(response.status, expected, path + ' returned ' + response.status);
    const text = await response.text();
    assert.doesNotMatch(text, /"password"/i);
    return text && JSON.parse(text);
  }
  await call('/auth/me', 401);
  const login = { email: 'tester@example.invalid', password: randomUUID() };
  const customer = await call('/customers', 201, {
    ...login, name: 'Portfolio Tester', address: 'Demo Street', phoneNumber: '9000000012'
  });
  assert.equal((await call('/auth/login', 200, login)).role, 'CUSTOMER');
  assert.equal((await call('/auth/me', 200)).customer.id, customer.id);
  await call('/customers/' + customer.id, 200);
  await call('/accounts', 403);
  const own = '/accounts/customer/' + customer.id;
  const { accountNumber } = await call(own, 201, { accountType: 'SAVINGS', balance: 50 });
  const path = '/accounts/' + accountNumber;
  await call(path + '/deposit', 200, { amount: 15.25 });
  await call(path + '/withdraw', 200, { amount: 5 });
  assert.equal((await call(own, 200))[0].balance, 60.25);
  assert.ok((await call(path + '/transactions', 200)).length >= 2);
  await call('/auth/logout', 204, {});
  await call('/auth/me', 401);
  console.log('Preview proxy, session, authorization, balance, history and logout passed.');
} finally {
  server.kill();
  await frontend?.close();
}
