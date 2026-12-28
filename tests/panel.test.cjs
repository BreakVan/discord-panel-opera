'use strict';

const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');
const root = path.resolve(__dirname, '../extension');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const manifest = JSON.parse(read('manifest.json'));
const html = read(manifest.sidebar_action.default_panel);

async function panel(locale, deny = false) {
  const elements = {};
  const listeners = {};
  const state = {};
  const element = selector => elements[selector] ??= {
    style: {}, clientWidth: 456, clientHeight: 800, options: [],
    add(option) { this.options.push(option); },
    setAttribute(key, value) { this[key] = value; }
  };
  const ctx = vm.createContext({ URL,
    document: { documentElement: {}, querySelector: element },
    window: { addEventListener(key, fn) { listeners[key] = fn; } },
    Option: class { constructor(text, value) { this.textContent = text; this.value = value; } },
    localStorage: {
      getItem(key) { return this[key] ?? null; },
      setItem(key, value) { this[key] = value; },
      removeItem(key) { delete this[key]; }
    },
    ResizeObserver: class { observe() {} },
    setTimeout(fn) { state.timeout = fn; },
    clearTimeout() {},
    chrome: {
      i18n: { getUILanguage: () => locale },
      runtime: { id: 'test', onMessage: { addListener(fn) { state.ready = fn; } } },
      windows: { create(opts) { state.window = opts; } },
      declarativeNetRequest: {
        async updateSessionRules(opts) {
          if (deny) throw Error('denied');
          state.rule = opts.addRules[0];
        }
      }
    }
  });
  for (const [, file] of html.matchAll(/<script defer src="([^"]+)"/g)) {
    vm.runInContext(read(file), ctx, { filename: file });
  }
  await new Promise(resolve => setImmediate(resolve));
  return { element, state, ctx, catalog: vm.runInContext('languages', ctx) };
}

test('Package resources and manifest translations', async () => {
  const { catalog } = await panel('en');
  for (const file of [...Object.values(manifest.icons), 'panel.css',
    manifest.background.service_worker, ...manifest.content_scripts[0].js]) {
    assert.ok(read(file).length);
  }
  assert.equal(manifest.default_locale, 'en');
  assert.equal(Object.keys(catalog).length, 10);
  for (const [code, messages] of Object.entries(catalog)) {
    const meta = JSON.parse(read('_locales/' + code + '/messages.json'));
    assert.equal(meta.popup.message, messages.popup);
    assert.ok(meta.description.message.length <= 132);
    assert.deepEqual(Object.keys(messages).sort(), Object.keys(catalog.en).sort());
    assert.ok(Object.values(messages).every(text => text.trim() && !text.includes('�')));
    const { ctx, element } = await panel(code + '-XX');
    assert.equal(ctx.document.documentElement.lang, code);
    for (const id of ['home','language','less','reset','more','reload','tab']) {
      assert.ok(html.includes('id="' + id + '"'));
      assert.equal(element('#' + id)['aria-label'], messages[id]);
    }
  }
});

test('Regional variants, fallback and switching without reloading Discord', async () => {
  const { element, ctx, state } = await panel('BE_by');
  assert.equal(element('#home').title, 'Асабістыя паведамленні');
  const picker = element('#language');
  state.timeout();
  picker.value = 'ru';
  picker.onchange();
  assert.equal(element('h1').textContent, 'Не удалось загрузить Discord');
  assert.equal(ctx.localStorage.language, 'ru');
  picker.value = 'auto';
  picker.onchange();
  assert.equal(ctx.document.documentElement.lang, 'be');
  assert.equal((await panel('ja-JP')).element('#home').title, 'Direct messages');
  assert.equal((await panel('ru', true)).element('p').textContent,
    (await panel('ru')).catalog.ru.permissions);
});

test('Frame scope, popup and zoom limits', async () => {
  const { state, element } = await panel('en-US');
  const frame = element('iframe');
  assert.equal(frame.src, 'https://discord.com/channels/@me');
  const { condition } = state.rule;
  assert.equal(condition.initiatorDomains.join(), 'test');
  assert.equal(condition.resourceTypes.join(), 'sub_frame');
  const route = new RegExp(condition.regexFilter);
  assert.ok(route.test(frame.src));
  for (const url of ['https://discord.com/api','https://discord.com.fake/login','https://other.com/login']) {
    assert.ok(!route.test(url));
  }
  element('#popup').onclick();
  assert.equal(state.window.type, 'popup');
  const ready = origin => state.ready({type:'panel-document-ready'}, {id:'test', origin});
  ready('https://other.com');
  assert.ok(frame.hidden);
  ready('https://discord.com');
  assert.ok(!frame.hidden);
  for (const [key, expected] of [['more','120%'],['less','40%'],['reset','60%']]) {
    for (let i=0; i<20; i++) element('#' + key).onclick();
    assert.equal(element('#reset').textContent, expected);
  }
});

