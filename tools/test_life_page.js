/* 无浏览器环境下的最小 DOM 桩：跑通 card.html 的十分钟逐年版交互。
 * 用法：node tools/test_life_page.js
 */
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const ROOT = path.dirname(__dirname);
const html = fs.readFileSync(path.join(ROOT, 'card.html'), 'utf8');
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)]
  .map(m => m[1]).filter(s => s.trim());

/* ---- 虚拟时钟 ---- */
let now = 0, seq = 0;
const timers = new Map();
function setTimeoutStub(fn, ms) {
  const id = ++seq;
  timers.set(id, { at: now + (Number(ms) || 0), fn });
  return id;
}
function clearTimeoutStub(id) { timers.delete(id); }
function advance(ms) {
  now += ms;
  for (;;) {
    const due = [...timers.entries()].filter(([, t]) => t.at <= now).sort((a, b) => a[1].at - b[1].at);
    if (!due.length) break;
    const [id, t] = due[0];
    timers.delete(id);
    now = Math.max(now, t.at);
    t.fn();
  }
}

/* ---- DOM 桩 ---- */
function makeEl(id) {
  const e = {
    id, textContent: '', innerHTML: '', value: '', disabled: false, hidden: false,
    scrollTop: 0, offsetWidth: 100, style: {}, _listeners: {}, children: [],
    classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } },
    addEventListener(type, fn) { (this._listeners[type] ||= []).push(fn); },
    removeEventListener() {},
    getAttribute(k) { return (this._attrs && this._attrs[k]) ?? null; },
    setAttribute(k, v) { (this._attrs ||= {})[k] = v; },
    querySelector() { return makeEl('inner'); },
    querySelectorAll() { return []; },
    closest(sel) { return sel.includes('data-focus') && this.getAttribute('data-focus') ? this : null; },
    appendChild() {}, insertAdjacentHTML() {}, focus() {},
    getBoundingClientRect() { return { x: 0, y: 0, width: 300, height: 200 }; },
    fire(type, ev) { (this._listeners[type] || []).forEach(fn => fn(ev || { target: this })); }
  };
  return e;
}
const nodes = new Map();
function byId(id) {
  if (!nodes.has(id)) nodes.set(id, makeEl(id));
  return nodes.get(id);
}
// 四颗活法按钮，renderAdvance 会遍历 children
const focusBox = byId('advFocus');
focusBox.children = ['career', 'steady', 'family', 'health'].map(k => {
  const b = makeEl('focus-' + k);
  b.setAttribute('data-focus', k);
  return b;
});

const ctx = {
  console, Math, Date, JSON, String, Number, Object, Array, RegExp, parseInt, parseFloat, isNaN,
  setTimeout: setTimeoutStub, clearTimeout: clearTimeoutStub,
  setInterval() { return 0; }, clearInterval() {},
  requestAnimationFrame() {}, cancelAnimationFrame() {},
  location: { search: '?iso=CHN', href: 'https://example.test/card.html' },
  navigator: { userAgent: 'node' },
  document: {
    getElementById: byId,
    querySelector: () => makeEl('q'), querySelectorAll: () => [],
    createElement: () => makeEl('created'),
    addEventListener() {}, body: makeEl('body'), documentElement: makeEl('html'),
    title: ''
  },
  Image: function () { return makeEl('img'); },
  alert() {}, confirm() { return true; }
};
ctx.window = ctx;
ctx.globalThis = ctx;
vm.createContext(ctx);

/* ---- 载入 3 段脚本（countries_v2 / life-engine 是外链，手工 require） ---- */
global.window = {};
require(path.join(ROOT, 'assets', 'countries_v2.js'));
require(path.join(ROOT, 'assets', 'life-engine.js'));
ctx.window.COUNTRIES_V2 = global.window.COUNTRIES_V2;
ctx.window.LifeEngine = global.window.LifeEngine;
ctx.COUNTRIES_V2 = global.window.COUNTRIES_V2;
ctx.LifeEngine = global.window.LifeEngine;

scripts.forEach((code, i) => {
  try { vm.runInContext(code, ctx, { filename: 'card-inline-' + i + '.js' }); }
  catch (e) { console.error('SCRIPT', i, 'ERROR', e.message); process.exit(1); }
});

/* ---- 驱动 ---- */
function assert(cond, msg) { if (!cond) { console.error('FAIL:', msg); process.exit(1); } console.log('OK:', msg); }

byId('lifeBtn').fire('click');
assert(byId('advAge').textContent === 0 || byId('advAge').textContent === '0', '点开启人生后进入 0 岁');
assert(/稳着来/.test(byId('advNow').textContent), '默认路径为稳着来');
assert(byId('advLines').innerHTML.includes('class="adv-line"'), '0 岁有事件');
assert(byId('advLeft').textContent.includes('还有'), '显示剩余年数');

// 手动下一年
const speed0 = byId('advSpeedVal').textContent;
byId('advNext').fire('click');
assert(byId('advAge').textContent === 1, '下一年推进到 1 岁');
assert(byId('advLines').innerHTML.includes('class="adv-line"'), '1 岁有事件');

// 滑杆切到 4×
byId('advSpeed').value = '3';
byId('advSpeed').fire('input');
assert(byId('advSpeedVal').textContent === '4.0×', '滑杆切到 4.0×（默认 ' + speed0 + '）');

// 四颗路径按钮
focusBox.fire('click', { target: focusBox.children[0] });
assert(/多拼一点/.test(byId('advNow').textContent), '路径可切换到多拼一点');

// 连推到十年小结，检查小结是否列出整十年的事件
for (let i = 0; i < 9; i++) byId('advNext').fire('click');
assert(byId('recapEvents').innerHTML.includes('class="recap-ev"'), '十年小结有事件列表');
const evCount = (byId('recapEvents').innerHTML.match(/class="recap-ev"/g) || []).length;
assert(evCount >= 10, '十年小结列出整十年事件（' + evCount + ' 条）');
assert(byId('recapBars').innerHTML.includes('class="bar"'), '十年小结有四维变化');

// 小结继续
byId('recapNext').fire('click');
assert(byId('advAge').textContent === 10, '续走后回到 10 岁逐年页');
assert(byId('advSpeedVal').textContent === '4.0×', '续走后速度保持 4.0×');

// 自动计时：4× 下每年约 1–2 秒，推进 3 年
const before = Number(byId('advAge').textContent);
advance(8000);
const after = Number(byId('advAge').textContent);
assert(after > before, '自动计时在 4× 下推进（' + before + ' → ' + after + '）');

console.log('ALL PASS');
