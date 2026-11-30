#!/usr/bin/env python3
"""把抖音卡服务端的逐年事件池转成静态 HTML 可直接用的 assets/life-engine.js。

来源（只读）：
  shinian-card/server/src/life/events.ts
  shinian-card/server/src/life/data/country-events.ts
  shinian-card/server/src/life/data/culture-events.ts

只剥离 TypeScript 类型标注，文案逐字保留，保证官网十分钟版与卡面说的同一句话。
用法：python tools/build_life_engine.py
"""
import io
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.normpath(os.path.join(ROOT, "..", "shinian-card", "server", "src", "life"))


def read(path):
    with io.open(path, encoding="utf-8") as fh:
        return fh.read()


def strip_common(text):
    # 注释头与 import 不需要进浏览器
    text = re.sub(r"(?m)^import .*$", "", text)
    text = re.sub(r"(?m)^export\s+", "", text)
    text = re.sub(r"(?m)^export type YearLine = .*$", "", text)
    text = re.sub(r"(?m)^type YearLine = .*$", "", text)
    text = re.sub(r"(?m)^type Seg = .*$", "", text)
    text = re.sub(r"(?m)^const pct = .*$", "", text)
    text = re.sub(r"\bconst (\w+): YearLine\[\] =", r"const \1 =", text)
    text = re.sub(r"\b(?:export )?function (\w+)\(\): Record<string, YearLine\[\]> \{", r"function \1() {", text)
    text = re.sub(r"\b(?:export )?function (\w+)\((\w+): string\): Seg \{", r"function \1(\2) {", text)
    text = re.sub(r"\b(?:export )?function countryPool\(iso3: string\): Record<string, YearLine\[\]> \| undefined \{",
                  "function countryPool(iso3) {", text)
    text = re.sub(r"\bconst POOLS: Record<string, \(\) => Record<string, YearLine\[\]>> =",
                  "const POOLS =", text)
    text = re.sub(r"\bconst BANKS: Record<string, \(c: CountryRow\) => Seg> =", "const BANKS =", text)
    # 兜底：清掉少量剩余的简单参数标注
    text = re.sub(r"\b(\w+): (?:BirthProfile|CountryRow|string|number|Seg)\b", r"\1", text)
    text = re.sub(r"\b(\w+)\?:\s*(?:BirthProfile|CountryRow|string|number)\b", r"\1", text)
    text = re.sub(r"\s+as YearLine\[\]", "", text)
    text = re.sub(r"\s+as CountryRow\b", "", text)
    text = re.sub(r"\)\s*:\s*(?:string|number|YearLine\[\]|Seg)\s*\{", ") {", text)
    text = re.sub(r"new Map<.*?>\(\)", "new Map()", text, flags=re.S)
    return text


def generic_block():
    src = read(os.path.join(SRC, "events.ts"))
    idx = src.index("type YearLine = (p: BirthProfile")
    block = src[idx:]
    block = strip_common(block)
    block = re.sub(r"\bfunction (\w+)\(age: number\): YearLine\[\] \{", r"function \1(age) {", block)
    block = re.sub(r"\bfunction segmentKey\(age: number\): string \{", "function segmentKey(age) {", block)
    block = re.sub(r"\bfunction yearPool\(age: number, country\?: CountryRow\): YearLine\[\] \{",
                   "function yearPool(age, country) {", block)
    return block


ENGINE = r"""
/* ============================================================
   逐年引擎：与抖音卡 server/src/life 同一套事件文案与推进规则
   ============================================================ */
var f1 = function (v) { return v == null || isNaN(v) ? '—' : Number(v).toFixed(1); };
var pct = function (v) { return v == null || isNaN(v) ? '—' : f1(v) + '%'; };
var pctLocal = pct;
var WORLD_LIFE_EXPECTANCY = 73.0;

/* --- 国家/文化专属池（由 TS 剥离生成，文案逐字保留） --- */
__COUNTRY_EVENTS__

__CULTURE_EVENTS__

/* --- 通用池 + yearPool（三级回退） --- */
__GENERIC_EVENTS__

/* --- 数据适配：v2 紧凑列名 → 引擎字段名 --- */
function adaptCountry(r) {
  return {
    iso3: r.iso3, name_zh: r.zh, region_zh: r.region, income_zh: r.income,
    capital: r.capital, culture: r.culture,
    population: r.pop, life_exp_total: r.le, life_exp_male: r.leM, life_exp_female: r.leF,
    infant_mortality: r.imr, under5_mortality: r.u5, gdp_ppp_current: r.gdp,
    gini_index: r.gini, tertiary_enrollment: r.tert, agri_employment_pct: r.agri,
    fertility_rate: r.fert, maternal_mortality: r.mmr, smoking_total_pct: r.smk,
    suicide_per_100k: r.suic, life_satisfaction: r.happy, mean_schooling_years: r.school,
    annual_births: r.births, urban_pct: r.urban, internet_pct: r.net,
    road_death_per_100k: r.road, under5_pct: (r.u5 || 0) / 10,
    child_marriage_fe_pct: null, health_oop_pct: r.oop
  };
}

function adaptProfile(p, c) {
  return {
    seed: p.seed, iso3: c.iso3, birthYear: 2026, birthMonth: p.month,
    name: p.name, gender: p.gender, regNo: p.regNo,
    urban: !!p.birthPlace.urban, city: '', province: '', place: p.birthPlace.phrase,
    quintile: p.quintile, quintileText: p.quintileText, religion: p.religion,
    fatherJob: p.fatherJob, motherJob: p.motherJob,
    fatherAge: p.fatherAge, motherAge: p.motherAge,
    siblings: (p.siblings || []).map(function (s) { return { age: s.age, gender: s.gender }; }),
    birthOrder: p.birthOrder, weightKg: String(p.weight), heightCm: String(p.height),
    housing: p.house, peers: []
  };
}

var FOCUS_OPTIONS = [
  { key: 'career', label: '多拼一点', note: '把时间押在往上走' },
  { key: 'steady', label: '稳着来', note: '不冒险，先过稳' },
  { key: 'family', label: '多陪家人', note: '把人放在前面' },
  { key: 'health', label: '顾着身体', note: '戒烟、体检、早睡' }
];
var FOCUS_DEFS = {
  career: { label: '多拼一点', bars: { career: 1.05, capital: -0.35, relation: -0.2, happy: -0.1 }, life: -0.02 },
  steady: { label: '稳着来', bars: { capital: 0.6, happy: 0.45, career: 0.2 }, life: 0.01 },
  family: { label: '多陪家人', bars: { relation: 1.0, happy: 0.55, career: -0.15, capital: 0.15 }, life: 0.03 },
  health: { label: '顾着身体', bars: { capital: 0.85, happy: 0.3, career: -0.1 }, life: 0.08 }
};
var BAR_NAMES = [
  { key: 'career', label: '知识' }, { key: 'relation', label: '人际' },
  { key: 'capital', label: '健康' }, { key: 'happy', label: '幸福' }
];
function focusLabel(f) { return (FOCUS_DEFS[f] || FOCUS_DEFS.steady).label; }
function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
function lifespanOf(c, seed) {
  var base = c.life_exp_total || WORLD_LIFE_EXPECTANCY;
  var jitter = ((seed % 997) / 997 - 0.5) * 7;
  return Math.round(clamp(base + jitter, 58, 100));
}

/** 往前走一年：四维增量、跨十年标签、寿终判断 */
function advanceYear(state, focus) {
  var def = FOCUS_DEFS[focus] || FOCUS_DEFS.steady;
  var year = (state.year || 0) + 1;
  var bars = {};
  Object.keys(state.bars).forEach(function (k) { bars[k] = state.bars[k]; });
  Object.keys(def.bars).forEach(function (k) { bars[k] = clamp((bars[k] || 0) + def.bars[k], 0, 100); });
  var ended = year >= state.lifespan;
  var crossed = !ended && year > 0 && year % 10 === 0;
  var decadeBars = crossed ? bars : (state.decadeBars || state.bars);
  var next = {
    year: year, bars: bars, decadeBars: decadeBars, focus: focus,
    lifeAdj: (state.lifeAdj || 0) + def.life, lifespan: state.lifespan,
    ended: ended, crossed: crossed, decisions: state.decisions || []
  };
  if (crossed) {
    var from = state.decadeBars || state.bars;
    var top = BAR_NAMES.map(function (n) { return { key: n.key, label: n.label, diff: bars[n.key] - from[n.key] }; })
      .sort(function (a, b) { return b.diff - a.diff; })[0];
    var gain = Math.round(top.diff);
    next.decisions = next.decisions.concat([{
      age: year, key: focus,
      label: gain >= 1 ? def.label + ' · ' + top.label + '+' + gain : def.label
    }]);
  }
  return next;
}

/** 与卡面同一套取模规则：年龄 + 十年偏移，相邻年份不撞句 */
function yearEvents(profile, country, age) {
  var pool = yearPool(age, country);
  if (!pool || !pool.length) return [];
  var len = pool.length;
  var base = Math.abs((profile.seed + age * 3 + Math.floor(age / 10) * 4) % len);
  var texts = [];
  var rows = [];
  for (var k = 0; k < len && rows.length < 2; k++) {
    var line = pool[(base + k * 5) % len](profile, country, age);
    if (!line || !line.text || texts.indexOf(line.text) >= 0) continue;
    texts.push(line.text);
    rows.push({ age: age, text: line.text, src: line.src || '' });
  }
  return rows;
}

/** 十年小结：四维差额 + 一句聚焦路径 + 国家真实指标 */
function decadeRecap(from, to, ageFrom, ageTo, focus, c) {
  var lines = BAR_NAMES.map(function (item) {
    var diff = Math.round(to[item.key] - from[item.key]);
    return { label: item.label, delta: (diff > 0 ? '+' : diff < 0 ? '-' : '±') + Math.abs(diff) };
  });
  var top = BAR_NAMES.map(function (item) {
    return { label: item.label, diff: to[item.key] - from[item.key] };
  }).sort(function (a, b) { return b.diff - a.diff; })[0];
  var headline = top.diff >= 1
    ? '这十年，你把力气放在' + focusLabel(focus) + '，「' + top.label + '」涨得最多。'
    : '这十年没什么大变化，日子按原来的样子往前走。';
  var fact = ageTo >= 60
    ? '活到 ' + ageTo + ' 岁，已经越过了世界平均寿命 ' + WORLD_LIFE_EXPECTANCY.toFixed(1) + ' 岁。'
    : ageTo >= 40 ? ageTo + ' 岁，剩下的大多是选择过之后的结果。'
      : ageTo + ' 岁，前面还有很长的路可以改。';
  var tagline = null;
  if (c) {
    var leGap = (c.life_exp_total || WORLD_LIFE_EXPECTANCY) - WORLD_LIFE_EXPECTANCY;
    if (focus === 'career') tagline = {
      text: ageTo + ' 岁，' + c.name_zh + (c.tertiary_enrollment > 70 ? '的高等教育毛入学率 ' + pctLocal(c.tertiary_enrollment) : '的人均 GDP ' + f1(c.gdp_ppp_current) + ' 国际元') + '，你选择先把力气押在往上走。',
      src: c.tertiary_enrollment > 70 ? 'World Bank · 高等教育毛入学率' : 'World Bank · GDP per capita PPP'
    };
    if (focus === 'steady') tagline = {
      text: ageTo + ' 岁，' + c.name_zh + '人均寿命 ' + f1(c.life_exp_total) + ' 岁，和世界平均' + (leGap >= 1 ? '高出' : leGap <= -1 ? '低了' : '持平于') + ' ' + f1(Math.abs(leGap)) + ' 岁；你走得稳，也走得久。',
      src: 'World Bank · 出生时预期寿命'
    };
    if (focus === 'family') tagline = {
      text: ageTo + ' 岁，' + c.name_zh + '平均家庭规模受' + (c.fertility_rate > 2.5 ? '高' : '低') + '生育率（' + f1(c.fertility_rate) + '）影响；你选的那条路，人比事重要。',
      src: 'World Bank · 总和生育率'
    };
    if (focus === 'health') tagline = {
      text: ageTo + ' 岁，' + c.name_zh + '医疗自费占' + pctLocal(c.health_oop_pct) + '，你比别人更早开始注意身体。',
      src: 'World Bank · 医疗自费支出占比'
    };
  }
  return { label: ageFrom + '–' + (ageTo - 1) + ' 岁', headline: headline, lines: lines, fact: fact, tagline: tagline };
}

/** 寿终报告：判词 + 数值对照 */
function buildReport(st, c) {
  var pairs = BAR_NAMES.map(function (n) { return { key: n.key, label: n.label, value: Math.round(st.bars[n.key]) }; });
  var sorted = pairs.slice().sort(function (a, b) { return b.value - a.value; });
  var verdict = '这一生，你把力气主要花在「' + sorted[0].label + '」上。';
  var own = st.lifespan + st.lifeAdj;
  return {
    bars: pairs, verdict: verdict,
    life: own.toFixed(1), countryLe: f1(c.life_exp_total), worldLe: WORLD_LIFE_EXPECTANCY.toFixed(1),
    decisions: (st.decisions || []).slice()
  };
}

/* ============================================================
   出生天赋签：参考 VickScarlet/lifeRestart 的分级权重 + 互斥 + 条件触发
   ============================================================ */
var TALENTS = [
  { id: 'tough', name: '韧性强', good: true, grade: 0, w: 1.2, bars: { happy: 2 }, life: 0.4 },
  { id: 'solid', name: '底子好', good: true, grade: 0, w: 1.0, need: function (r) { return (r.u5 || 3) < 12; }, bars: { capital: 3 }, life: 0.6 },
  { id: 'openmind', name: '心宽', good: true, grade: 0, w: 1.0, need: function (r) { return (r.happy || 5) >= 5.5; }, bars: { happy: 3 } },
  { id: 'weak', name: '先天体弱', good: false, grade: 0, w: 1.1, exclude: 'solid', need: function (r) { return (r.u5 || 3) >= 25; }, bars: { capital: -5 }, life: -1.6 },
  { id: 'poor', name: '家境清寒', good: false, grade: 0, w: 1.2, exclude: 'wealthy', need: function (p) { return p.quintile <= 2; }, bars: { capital: -4, career: -2 } },
  { id: 'earlymind', name: '早慧', good: true, grade: 1, w: 1.0, exclude: 'slowstart', need: function (r) { return (r.tert || 0) > 30 || (r.school || 0) > 8; }, bars: { career: 4, happy: -1 } },
  { id: 'network', name: '人脉广', good: true, grade: 1, w: 1.0, need: function (p) { return !!p.urban; }, bars: { relation: 4 } },
  { id: 'wealthy', name: '家底厚', good: true, grade: 1, w: 0.9, exclude: 'poor', need: function (p) { return p.quintile >= 4; }, bars: { capital: 5, career: 1 } },
  { id: 'strain', name: '慢性劳损', good: false, grade: 1, w: 1.0, need: function (r) { return (r.gdp || 0) >= 25000; } },
  { id: 'earlyloss', name: '早年失怙', good: false, grade: 1, w: 0.7, bars: { relation: -3, happy: -2 } },
  { id: 'blindbox', name: '命运盲盒', good: true, grade: 2, w: 0.6, replacement: ['lucky', 'swing'] },
  { id: 'lucky', name: '小幸运', good: true, grade: 2, w: 0.5, exclude: 'swing', bars: { happy: 4, capital: 2 }, life: 0.5 },
  { id: 'swing', name: '大起大落', good: false, grade: 2, w: 0.5, exclude: 'lucky', bars: { career: -3, happy: 3 } },
  { id: 'slowstart', name: '大器晚成', good: true, grade: 2, w: 0.5, exclude: 'earlymind', bars: { career: -2, capital: 2 } }
];
function talentPull(row, seed, simpleProfile) {
  var rnd = (seed >>> 0) || 1;
  function next() { rnd = (rnd * 1664525 + 1013904223) >>> 0; return rnd / 4294967296; }
  var harsh = (row.u5 || 3) >= 25;
  var rich = (row.gdp || 0) >= 25000;
  var rates = [harsh ? 0.72 : rich ? 0.53 : 0.58, harsh ? 0.23 : 0.30, rich ? 0.20 : harsh ? 0.05 : 0.12];
  var picked = [];
  for (var slot = 0; slot < 2; slot++) {
    var roll = next(), grade = roll < rates[0] ? 0 : roll < rates[0] + rates[1] ? 1 : 2;
    var pool = TALENTS.filter(function (t) {
      if (t.replacement || picked.indexOf(t.id) >= 0) return false;
      if (picked.some(function (id) { var o = TALENTS.filter(function (x) { return x.id === id; })[0]; return t.exclude === id || (o && o.exclude === t.id); })) return false;
      if (t.need && !t.need(simpleProfile || {}, row)) return false;
      return true;
    });
    var byGrade = pool.filter(function (t) { return t.grade === grade; });
    var list = byGrade.length ? byGrade : pool;
    if (!list.length) continue;
    var total = list.reduce(function (a, t) { return a + t.w; }, 0), point = next() * total, chosen = list[0];
    for (var i = 0; i < list.length; i++) { point -= list[i].w; if (point <= 0) { chosen = list[i]; break; } }
    if (chosen.replacement) {
      var chain = chosen.replacement.map(function (id) { return TALENTS.filter(function (t) { return t.id === id; })[0]; }).filter(Boolean);
      if (chain.length) chosen = chain[Math.floor(next() * chain.length) % chain.length];
    }
    picked.push(chosen.id);
  }
  return picked;
}
function talentNames(ids) {
  return (ids || []).map(function (id) { var t = TALENTS.filter(function (x) { return x.id === id; })[0]; return t ? t.name : ''; }).filter(Boolean);
}
function talentStart(ids) {
  var bars = {}, life = 0;
  (ids || []).forEach(function (id) {
    var t = TALENTS.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    Object.keys(t.bars || {}).forEach(function (k) { bars[k] = (bars[k] || 0) + t.bars[k]; });
    life += t.life || 0;
  });
  return { bars: bars, life: life };
}

/* 今日主题：同一天所有玩家共享一个词，隔天换一个 */
var THEME_WORDS = ['家人','故乡','童年','路上','选择','机会','错过','重逢','离别','身体','名字','天气','城市','乡村','工作','休息','病','老','海','雨','风','黎明','黄昏','记忆'];
function dailyTheme(d) {
  var date = d || new Date();
  var key = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate();
  var hash = 7;
  for (var i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) % 2147483647;
  return THEME_WORDS[hash % THEME_WORDS.length];
}

/* 死因推演：按年龄段基础权重，再用国家真实指标修正；由 seed + 寿数确定性得到 */
function causeOfDeath(row, seed, age, gender) {
  var w;
  if (age < 1) w = { 围产期问题: 50, 先天异常: 20, 感染性疾病: 20, 事故: 10 };
  else if (age < 5) w = { 感染性疾病: 35, 事故: 25, 营养不良: 20, 先天异常: 20 };
  else if (age < 15) w = { 事故: 35, 感染性疾病: 30, 癌症: 12, 其他: 23 };
  else if (age < 30) w = { 事故: 38, 自杀: 14, 感染性疾病: 12, 其他: 36 };
  else if (age < 50) w = { 慢性病: 24, 事故: 20, 自杀: 12, 感染性疾病: 12, 其他: 32 };
  else if (age < 70) w = { 心血管病: 32, 癌症: 28, 糖尿病: 10, 呼吸系统病: 8, 其他: 22 };
  else w = { 心血管病: 38, 癌症: 24, 呼吸系统病: 12, 中风: 10, 其他: 16 };
  var u5 = row.u5 || 3, road = row.road || 10, smk = row.smk || 20, suic = row.suic || 10;
  if (u5 > 25 && w['感染性疾病']) w['感染性疾病'] *= Math.min(2.5, u5 / 20);
  if (road > 15 && w['事故']) w['事故'] *= Math.min(2.2, road / 15);
  if (smk > 25 && w['癌症']) w['癌症'] *= Math.min(2, smk / 22);
  if (suic > 10 && w['自杀']) w['自杀'] *= Math.min(2, suic / 10);
  if (gender === '女' && age >= 20 && age < 45 && (row.mmr || 0) > 100) w['孕产并发症'] = Math.min(16, row.mmr / 60);
  var keys = Object.keys(w), total = 0, i;
  for (i = 0; i < keys.length; i++) total += w[keys[i]];
  var point = (((seed >>> 0) + age * 97) % 100000) / 100000 * total;
  for (i = 0; i < keys.length; i++) { point -= w[keys[i]]; if (point <= 0) return keys[i]; }
  return keys[keys.length - 1];
}

window.LifeEngine = {
  FOCUS_OPTIONS: FOCUS_OPTIONS, FOCUS_DEFS: FOCUS_DEFS,
  adaptCountry: adaptCountry, adaptProfile: adaptProfile,
  lifespanOf: lifespanOf, advanceYear: advanceYear,
  yearEvents: yearEvents, decadeRecap: decadeRecap, buildReport: buildReport,
  talentPull: talentPull, talentNames: talentNames, talentStart: talentStart,
  dailyTheme: dailyTheme, causeOfDeath: causeOfDeath
};
"""


def main():
    country = strip_common(read(os.path.join(SRC, "data", "country-events.ts")))
    culture = strip_common(read(os.path.join(SRC, "data", "culture-events.ts")))
    culture = re.sub(r"\bcache\b", "cultureCache", culture)
    generic = generic_block()
    js = ENGINE.replace("__COUNTRY_EVENTS__", country)
    js = js.replace("__CULTURE_EVENTS__", culture)
    js = js.replace("__GENERIC_EVENTS__", generic)
    js = "(function () {\n" + js + "\n})();\n"
    out = os.path.join(ROOT, "assets", "life-engine.js")
    with io.open(out, "w", encoding="utf-8") as fh:
        fh.write(js)
    print("wrote", out, len(js), "bytes")
    # 残留类型标注检查
    leftovers = re.findall(r"\b(?:BirthProfile|CountryRow|YearLine\[\]|: number|: string)\b", js)
    if leftovers:
        print("WARNING leftovers:", sorted(set(leftovers))[:8])


if __name__ == "__main__":
    main()
