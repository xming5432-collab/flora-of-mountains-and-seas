import { before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

let browser;
before(async () => {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
});
after(() => browser?.close());

async function openSite(t, width, lang, initial = {}, failures = []) {
  const page = await browser.newPage({ viewport: { width, height: 810 }, isMobile: true, hasTouch: true });
  t.after(() => page.close());
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  t.after(() => assert.deepEqual(errors, []));
  await page.clock.install();
  await page.addInitScript(seed => {
    window.mock = { count: 10, member: false, attempts: 0, popups: 0, subscriptions: 0, ...seed };
  }, initial);
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  let blockSdk = initial.blockSdk;
  // Allow only repository assets and synthetic responses. No outbound network.
  await page.route('**/*', async route => {
    const { hostname, pathname } = new URL(route.request().url());
    if (hostname === 'www.gstatic.com' && pathname.startsWith('/firebasejs/')) {
      if (blockSdk && pathname.endsWith('/firebase-app.js')) {
        blockSdk = false;
        return route.abort();
      }
      return route.fulfill({ path: 'tests/firebase.mock.js', headers: { 'Access-Control-Allow-Origin': '*' } });
    }
    if (hostname !== 'localhost') return route.abort();
    if (pathname === '/firebase-applet-config.json') {
      const failure = failures.shift();
      if (failure === 'hold') await gate;
      if (failure === 'http') return route.fulfill({ status: 503 });
      if (failure === 'bad') return route.fulfill({ json: {} });
      return route.fulfill({ json: { apiKey: 'fake', projectId: 'fake', authDomain: 'fake', appId: 'fake' } });
    }
    if (['/', '/styles.css', '/app.js'].includes(pathname) || pathname.startsWith('/images/')) {
      return route.fulfill({ path: pathname === '/' ? 'public/index.html' : 'public' + pathname });
    }
    return route.abort();
  });
  await page.goto('http://localhost/?lang=' + lang, { waitUntil: 'domcontentloaded' });
  const btn = page.locator('#waitlistBtn');
  const status = page.locator('#waitlistStatus');
  const ready = () => page.locator('#waitlistBtn:not(:disabled)').waitFor();
  const update = values => page.evaluate(v => { Object.assign(window.mock, v); }, values);
  const metrics = () => page.evaluate(() => {
    const { count, attempts, popups, subscriptions } = window.mock;
    return { count, attempts, popups, subscriptions };
  });
  return { page, btn, status, ready, update, metrics, release };
}

for (const width of [360, 390]) for (const lang of ['zh', 'en']) {
  const name = width + ' ' + lang;
  const zh = lang === 'zh';
  test(name + ' | slow config, timeout, invalid responses and reconnect', async t => {
    const { page, btn, status, ready, release, metrics } =
      await openSite(t, width, lang, {}, ['hold', 'http', 'bad']);
    assert.equal(await btn.isDisabled(), true);
    assert.match(await btn.innerText(), zh ? /正在连接/ : /Connecting/);
    await page.locator('#langToggle').click();
    assert.match(await btn.innerText(), zh ? /Connecting/ : /正在连接/);
    await page.locator('#langToggle').click();
    await page.clock.fastForward(13000);
    await ready();
    release();
    for (let i = 0; i < 3; i++) {
      assert.match(await btn.innerText(), zh ? /重新连接/ : /Reconnect/);
      assert.match(await status.innerText(), zh ? /检查网络/ : /connection/);
      await btn.click();
      await ready();
    }
    assert.match(await btn.innerText(), zh ? /加入预约/ : /Join Waitlist/);
    assert.equal(await status.innerText(), '');
    assert.equal((await metrics()).subscriptions, 1);
  });

  test(name + ' | CDN failure, bilingual recovery and fresh SDK load', async t => {
    const { page, btn, status, ready, metrics } = await openSite(t, width, lang, { blockSdk: true });
    await ready();
    assert.match(await btn.innerText(), zh ? /重新连接/ : /Reconnect/);
    await page.locator('#langToggle').click();
    assert.match(await status.innerText(), zh ? /connection/ : /检查网络/);
    await Promise.all([page.waitForEvent('domcontentloaded'), btn.click()]);
    await ready();
    assert.match(await btn.innerText(), zh ? /Join Waitlist/ : /加入预约/);
    assert.equal((await metrics()).subscriptions, 1);
  });

  test(name + ' | blocked popup, user cancellation, sign-in retry and double tap', async t => {
    const { page, btn, status, ready, metrics, update } =
      await openSite(t, width, lang, { error: 'auth/popup-blocked' });
    await ready();
    await btn.click();
    await ready();
    const help = page.locator('#signinHelp');
    assert.equal(await help.isVisible(), true);
    assert.match(await status.innerText(), zh ? /允许/ : /allow/);
    for (const error of ['auth/popup-closed-by-user', 'auth/cancelled-popup-request']) {
      await update({ error });
      await btn.click();
      await ready();
      await page.clock.fastForward(5000);
      assert.equal(await help.isVisible(), false);
      assert.match(await status.innerText(), zh ? /已取消/ : /canceled/);
    }
    await update({ error: null, holdLogin: true, holdWrite: true });
    await btn.click();
    await page.waitForFunction(() => !!window.mock.continueLogin);
    assert.match(await btn.innerText(), zh ? /正在登录/ : /Signing in/);
    await page.evaluate(() => window.mock.continueLogin());
    await page.waitForFunction(() => !!window.mock.finish);
    assert.equal(await btn.getAttribute('aria-busy'), 'true');
    assert.match(await btn.innerText(), zh ? /正在预约/ : /Joining/);
    await btn.dispatchEvent('click');
    await page.clock.fastForward(11000);
    assert.match(await status.innerText(), zh ? /无需重复/ : /submit again/);
    await page.evaluate(() => window.mock.finish());
    await ready();
    assert.match(await btn.innerText(), zh ? /已加入/ : /on the waitlist/);
    await btn.click();
    assert.deepEqual(await metrics(), { attempts: 1, popups: 4, count: 11, subscriptions: 1 });
    assert.equal(await page.locator('#waitlistCount').innerText(), '11');
  });

  test(name + ' | returning member has no extra writes', async t => {
    const { btn, ready, metrics } = await openSite(t, width, lang, { member: true });
    await ready();
    await btn.click();
    await ready();
    assert.match(await btn.innerText(), zh ? /已加入/ : /on the waitlist/);
    assert.equal((await metrics()).attempts, 0);
    assert.equal((await metrics()).count, 10);
  });

  test(name + ' | offline and rejected write, persistent localized recovery', async t => {
    const { page, btn, status, ready, metrics, update } =
      await openSite(t, width, lang, { reject: true });
    await ready();
    await page.context().setOffline(true);
    await btn.click();
    await ready();
    assert.match(await status.innerText(), zh ? /离线/ : /offline/);
    assert.equal((await metrics()).popups, 0);
    await page.context().setOffline(false);
    await btn.click();
    await ready();
    await page.clock.fastForward(5000);
    assert.match(await btn.innerText(), zh ? /重新预约/ : /Try joining again/);
    assert.ok(await status.innerText());
    const original = await status.innerText();
    await page.locator('#langToggle').click();
    assert.notEqual(await status.innerText(), original);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await update({ reject: false });
    await btn.click();
    await ready();
    assert.equal((await metrics()).count, 11);
  });
}
