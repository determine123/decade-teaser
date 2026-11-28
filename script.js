/* 人生十年 · THE DEFINING DECADE — interactive experience */

(function () {
  "use strict";

  /* Countdown to submission deadline (GMT+8) */
  var deadline = new Date("2026-12-10T23:59:59+08:00").getTime();
  var cdDays = document.getElementById("cdDays");
  var cdHours = document.getElementById("cdHours");
  var cdMins = document.getElementById("cdMins");
  var cdSecs = document.getElementById("cdSecs");

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function updateCountdown() {
    var remaining = deadline - Date.now();
    if (remaining <= 0) {
      cdDays.textContent = "00";
      cdHours.textContent = "00";
      cdMins.textContent = "00";
      cdSecs.textContent = "00";
      return false;
    }
    var days = Math.floor(remaining / 86400000);
    var hours = Math.floor((remaining % 86400000) / 3600000);
    var mins = Math.floor((remaining % 3600000) / 60000);
    var secs = Math.floor((remaining % 60000) / 1000);
    cdDays.textContent = pad(days);
    cdHours.textContent = pad(hours);
    cdMins.textContent = pad(mins);
    cdSecs.textContent = pad(secs);
    return true;
  }

  if (cdDays && cdHours && cdMins && cdSecs) {
    if (updateCountdown()) {
      var timer = window.setInterval(function () {
        if (!updateCountdown()) window.clearInterval(timer);
      }, 1000);
    }
  }

  /* Ambient ticker */
  var tickerText = document.getElementById("tickerText");
  var tickerLines = [
    "此刻，有 1,024 个二十岁的人正站在定义期的入口",
    "三十岁不是新的二十岁——有些事，不要拖到 30 岁",
    "一生的工资增长，约三分之二发生在工作的头十年",
    "此生的贵人，往往不是死党，而是二十几岁的弱连接",
    "从志学之年到古稀之年，时间是最正确的批评者"
  ];
  var tickerIndex = 0;
  if (tickerText) {
    window.setInterval(function () {
      tickerIndex = (tickerIndex + 1) % tickerLines.length;
      tickerText.textContent = tickerLines[tickerIndex];
    }, 6000);
  }

  /* ---- Real country data: World Bank / WHO / Our World in Data ---- */
  var REGION_ZH = {
    "East Asia & Pacific": "东亚与太平洋",
    "Europe & Central Asia": "欧洲与中亚",
    "Latin America & Caribbean": "拉丁美洲与加勒比",
    "Middle East & North Africa": "中东与北非",
    "North America": "北美",
    "South Asia": "南亚",
    "Sub-Saharan Africa": "撒哈拉以南非洲"
  };
  var INCOME_ZH = {
    "High income": "高收入经济体",
    "Upper middle income": "中高收入经济体",
    "Lower middle income": "中低收入经济体",
    "Low income": "低收入经济体"
  };

  var displayNames = null;
  try {
    if (typeof Intl !== "undefined" && Intl.DisplayNames) {
      displayNames = new Intl.DisplayNames(["zh-CN"], { type: "region" });
    }
  } catch (e) {
    displayNames = null;
  }

  function zhName(row) {
    if (!displayNames || !row.iso2) return row.nameEn;
    try {
      var name = displayNames.of(row.iso2.toUpperCase());
      return name && name !== row.iso2.toUpperCase() ? name : row.nameEn;
    } catch (e) {
      return row.nameEn;
    }
  }

  function fmtInt(v) {
    return v === null || v === undefined ? "—" : Math.round(v).toLocaleString("zh-CN");
  }

  function fmt1(v) {
    return v === null || v === undefined ? "—" : Number(v).toFixed(1);
  }

  function fmtPop(v) {
    if (v === null || v === undefined) return "—";
    if (v >= 1e8) return (v / 1e8).toFixed(2) + " 亿";
    return Math.round(v / 1e4).toLocaleString("zh-CN") + " 万";
  }

  function normalize(row) {
    var gdpIntl = row.gdpIntl || 0;
    var gdpText = row.gdpFeel
      ? "¥" + fmtInt(row.gdpFeel)
      : (gdpIntl ? "$" + fmtInt(gdpIntl) : "暂无数据");
    return {
      code: row.iso3,
      name: zhName(row),
      nameEn: row.nameEn,
      region: (REGION_ZH[row.region] || row.region || "") + " · " + (INCOME_ZH[row.income] || row.income || ""),
      population: row.population,
      popText: fmtPop(row.population),
      births: row.births,
      weight: row.weight || row.population || 1,
      life: row.life,
      lifeText: fmt1(row.life),
      gdpIntl: gdpIntl,
      gdpText: gdpText,
      school: row.school,
      schoolText: fmt1(row.school),
      happy: row.happy,
      happyText: fmt1(row.happy),
      fertility: row.fertility,
      fertilityText: fmt1(row.fertility),
      dataYear: row.dataYear || "—"
    };
  }

  /* Fallback only if the data assets cannot be loaded (kept for resilience). */
  var FALLBACK_ROWS = [
    ["CHN", "中国", "CN", 14.1, 12600, 78.0, 13.9, 6.1, 2.3],
    ["IND", "印度", "IN", 14.4, 2500, 72.0, 12.0, 4.0, 2.0],
    ["USA", "美国", "US", 3.35, 81000, 77.0, 16.0, 6.9, 1.7],
    ["JPN", "日本", "JP", 1.24, 33000, 84.0, 15.2, 5.9, 1.2],
    ["DEU", "德国", "DE", 0.84, 52000, 81.0, 16.5, 6.7, 1.5],
    ["GBR", "英国", "GB", 0.68, 49000, 81.0, 16.0, 6.8, 1.7],
    ["BRA", "巴西", "BR", 2.13, 8500, 76.0, 14.0, 6.4, 1.6],
    ["KEN", "肯尼亚", "KE", 0.55, 2100, 63.0, 11.0, 4.3, 3.3],
    ["NGA", "尼日利亚", "NG", 2.24, 2200, 53.0, 10.5, 4.2, 5.4],
    ["IDN", "印度尼西亚", "ID", 2.78, 4900, 71.0, 13.0, 5.6, 2.2],
    ["KOR", "韩国", "KR", 0.52, 34000, 83.0, 16.0, 6.1, 0.8],
    ["MEX", "墨西哥", "MX", 1.29, 11000, 75.0, 13.5, 6.7, 1.8]
  ];

  var countries = window.COUNTRY_DATA || [];
  var dataMeta = null;
  var usingFallback = false;
  var dataReady = false;

  function useMaster(master) {
    if (!master || !Array.isArray(master.countries) || !master.countries.length) return false;
    dataMeta = master;
    countries = master.countries.map(normalize);
    usingFallback = false;
    dataReady = true;
    return true;
  }

  function useFallback() {
    countries = FALLBACK_ROWS.map(function (r) {
      return normalize({
        iso3: r[0], nameEn: r[1], iso2: r[2],
        region: "", income: "", population: r[3] * 1e8,
        weight: r[3], life: r[5], gdpIntl: r[4], gdpFeel: null,
        school: r[6], happy: r[7], fertility: r[8], dataYear: "近似"
      });
    });
    usingFallback = true;
    dataReady = true;
  }

  var stages = [
    {
      name: "桃李之年", age: 20,
      context: "{name}人口约 {popText}，人均 GDP（PPP）{gdpIntl} 国际元，按中国物价体感约 {gdpText}；平均受教育 {school} 年，预期寿命 {life} 岁。",
      question: "20 岁，站在成年的入口。你先做什么？",
      options: ["继续深造，拿一张更硬的文凭", "尽早工作，先积累身份资本", "去陌生城市，找弱连接"],
      outcomes: [
        "你进入教育体系。{name}的平均受教育年限是 {school} 年——那是你推迟进入劳动力市场的缓冲，也是资本的第一笔存款。",
        "你早早进入职场。在人均 GDP（PPP）{gdpIntl} 国际元的地方，机会的多寡并不由口号决定；你比同龄人更早攒下第一笔身份资本。",
        "你去了陌生城市。弱连接开始发挥作用——此后的贵人往往来自这里，而不是死党。"
      ],
      delta: [{ capital: 2, career: 1 }, { career: 2, capital: 1 }, { relation: 2, capital: 1 }]
    },
    {
      name: "而立之年", age: 30,
      context: "{name}的平均预期寿命是 {life} 岁，人均 GDP（体感）{gdpText}。社会开始问你：立住了吗？",
      question: "30 岁，而立之年。你要先把什么立起来？",
      options: ["把事业放在第一位", "把关系与家庭放在第一位", "换一条路，重新出发"],
      outcomes: [
        "你选择立业。头十年的工资增长已发生大半，这里的薪资曲线开始奖励你的坚持。",
        "你选择立家。关系成为你最大的身份资本，但它从来不以工资计算。",
        "你换了赛道。三十岁不是新的二十岁，但你用之前的资本买了第二次入场券。"
      ],
      delta: [{ career: 2, capital: 1 }, { relation: 2, happy: 1 }, { capital: 2, career: 1 }]
    },
    {
      name: "不惑之年", age: 40,
      context: "{name}的总和生育率为 {fertility}，生活满意度 {happy}/10。你身边的世界和二十岁时完全不同。",
      question: "40 岁，不惑之年。你开始分清什么能改，什么是时代给的。",
      options: ["守住已经得到的东西", "投资一个新的技能或领域", "把时间还给家人和自己"],
      outcomes: [
        "守成让你稳定，但时间从不停止。",
        "你重新学习。可塑性虽不如二十几岁，但这一次你更清楚为何而学。",
        "你把时间还给人。回看二十岁，你终于明白哪些账单不必结算。"
      ],
      delta: [{ happy: 1 }, { capital: 2, career: 1 }, { relation: 2, happy: 1 }]
    },
    {
      name: "知命之年", age: 50,
      context: "{name}的平均预期寿命为 {life} 岁，你已经走过了人生刻度的一半。",
      question: "50 岁，知命之年。你想把接下来的十年交给什么？",
      options: ["接受现状，做长期主义者", "再赌一次，做年轻时没敢做的事", "把经验传给更年轻的人"],
      outcomes: [
        "你接受了自己的边界，也接受了时代给的牌。长期主义开始给出回报。",
        "你再赌一次。这一次不是为了证明，而是不想在古稀之年后悔。",
        "你成了别人的路标。你终于明白，弱连接也曾这样照亮过你。"
      ],
      delta: [{ happy: 1, relation: 1 }, { capital: 1, career: 1 }, { relation: 2, capital: 1 }]
    },
    {
      name: "花甲之年", age: 60,
      context: "在 {name}，人均 GDP（按中国物价体感）约 {gdpText}。你已走到花甲，开始盘点一生。",
      question: "60 岁，花甲之年。回顾一生，你最想留下什么？",
      options: ["一份还在运转的事业", "一段被好好经营的关系", "一个关于自己的故事"],
      outcomes: [
        "事业还在运转，它替你记住了那些没有被说出口的决定。",
        "关系被好好经营。你发现它才是二十岁时最该存下的身份资本。",
        "你把一生写成了故事。故事不一定宏大，但足够诚实。"
      ],
      delta: [{ career: 1, capital: 1 }, { relation: 2, happy: 1 }, { capital: 2, happy: 1 }]
    },
    {
      name: "古稀之年", age: 70,
      context: "70 岁，古稀之年。{name}的平均预期寿命是 {life} 岁，你已走在统计曲线之外。镜头再次架起。",
      question: "如果现在对二十岁的自己说一句话，你会说什么？",
      options: ["别怕，选择没有那么重", "早一点开始，早一点犯错", "你不必成为谁期待的样子"],
      outcomes: [
        "你说完这句，镜头沉默了几秒。时间给了最宽容的回答。",
        "你笑了：有些事确实不该拖到三十岁，但新模式也是从错误里长出来的。",
        "你说完这句，终于和二十岁的自己和解。"
      ],
      delta: [{ happy: 2 }, { capital: 1, happy: 1 }, { happy: 2, relation: 1 }]
    }
  ];

  function fill(str, c) {
    return str
      .replace(/\{name\}/g, c.name)
      .replace(/\{gdpIntl\}/g, fmtInt(c.gdpIntl))
      .replace(/\{gdpText\}/g, c.gdpText)
      .replace(/\{life\}/g, c.lifeText)
      .replace(/\{school\}/g, c.schoolText)
      .replace(/\{fertility\}/g, c.fertilityText)
      .replace(/\{happy\}/g, c.happyText)
      .replace(/\{popText\}/g, c.popText);
  }

  function flavor(c) {
    var g = c.gdpIntl || 0;
    var base;
    if (g >= 40000) base = "在" + c.name + "这样的高收入经济体，制度更能托住你的选择。";
    else if (g > 0 && g <= 6000) base = "在" + c.name + "，你更早学会：选择大多要自己兜底。";
    else base = "在" + c.name + "，机会与约束并存，选择的分量刚刚好。";
    if (c.happy !== null && c.happy !== undefined) base += " 当地生活满意度 " + fmt1(c.happy) + "/10。";
    return base;
  }

  function clamp(v) {
    return Math.max(0, Math.min(10, v));
  }

  function adjustDelta(delta, c) {
    var d = {};
    var income = c.gdpIntl >= 40000 ? 1.15 : (c.gdpIntl > 0 && c.gdpIntl <= 6000 ? 0.85 : 1);
    Object.keys(delta).forEach(function (key) {
      var v = delta[key];
      if (key === "career" && c.gdpIntl > 0 && c.gdpIntl <= 6000) v = v * 0.8;
      if (key === "capital") v = v * income;
      if (key === "relation" && c.fertility >= 4) v = v * 1.1;
      if (key === "happy" && c.happy !== null && c.happy !== undefined) v = v * (c.happy >= 6 ? 1.1 : 0.9);
      d[key] = Math.max(1, Math.round(v));
    });
    return d;
  }

  function chips(state) {
    return '<div class="state-chips">' +
      '<span>事业 ' + state.career + '</span>' +
      '<span>关系 ' + state.relation + '</span>' +
      '<span>身份资本 ' + state.capital + '</span>' +
      '<span>幸福感 ' + state.happy + '</span>' +
      '</div>';
  }

  var randomBtn = document.getElementById("randomCountry");
  var expHint = document.getElementById("expHint");
  var countryCard = document.getElementById("countryCard");
  var countryCode = document.getElementById("countryCode");
  var countryName = document.getElementById("countryName");
  var countryRegion = document.getElementById("countryRegion");
  var countryStats = document.getElementById("countryStats");
  var countryFlavor = document.getElementById("countryFlavor");
  var stageTrack = document.getElementById("stageTrack");
  var expPanel = document.getElementById("expPanel");
  var stageName = document.getElementById("stageName");
  var stageAge = document.getElementById("stageAge");
  var expContext = document.getElementById("expContext");
  var expQuestion = document.getElementById("expQuestion");
  var expOptions = document.getElementById("expOptions");
  var expResult = document.getElementById("expResult");
  var expReport = document.getElementById("expReport");

  var currentCountry = null;
  var stageIndex = 0;
  var state = { career: 1, relation: 1, capital: 1, happy: 1 };
  var path = [];

  /* State carried over from the interest card: ?country=ISO3 */
  var presetCode = "";
  try {
    if (typeof URLSearchParams !== "undefined") {
      presetCode = (new URLSearchParams(location.search).get("country") || "").toUpperCase();
    }
  } catch (e) {
    presetCode = "";
  }
  var presetUsed = false;

  /* Weighted by real annual births: more newborns, higher chance of being drawn. */
  function pickCountry() {
    var total = countries.reduce(function (sum, c) { return sum + (c.weight || 0); }, 0);
    var r = Math.random() * total;
    for (var i = 0; i < countries.length; i++) {
      r -= countries[i].weight || 0;
      if (r <= 0) return countries[i];
    }
    return countries[countries.length - 1];
  }

  function renderCountry(c) {
    countryCode.textContent = c.code;
    countryName.textContent = c.name;
    countryRegion.textContent = c.region;
    countryStats.innerHTML =
      "<div><dt>人口</dt><dd>" + c.popText + "</dd></div>" +
      "<div><dt>年出生人口</dt><dd>" + fmtInt(c.births) + "</dd></div>" +
      "<div><dt>人均 GDP · 体感</dt><dd>" + c.gdpText + "</dd></div>" +
      "<div><dt>人均 GDP · PPP</dt><dd>" + fmtInt(c.gdpIntl) + " 国际元</dd></div>" +
      "<div><dt>平均预期寿命</dt><dd>" + c.lifeText + " 岁</dd></div>" +
      "<div><dt>平均受教育</dt><dd>" + c.schoolText + " 年</dd></div>" +
      "<div><dt>总和生育率</dt><dd>" + c.fertilityText + "</dd></div>" +
      "<div><dt>生活满意度</dt><dd>" + c.happyText + " / 10</dd></div>";
    var rhythm = c.fertility >= 4
      ? "高生育率社会，年轻世代的起跑线更拥挤。"
      : (c.fertility > 0 && c.fertility <= 1.5
        ? "低生育率社会，你要更早规划自己的支持网络。"
        : "家庭与人口的节奏相对平稳。");
    countryFlavor.textContent = flavor(c) + " " + rhythm + " 指标年份：" + c.dataYear + "。";
    if (expHint) {
      expHint.textContent = usingFallback
        ? "本局起点：" + c.name + "（离线兜底数据）。点击按钮可重新随机。"
        : "本局按 " + countries.length + " 国真实年出生人口加权随机抽取：" + c.name + "。点击按钮可重新随机。";
    }
    countryCard.hidden = false;
  }

  function updateTrack() {
    var buttons = stageTrack.querySelectorAll("button");
    buttons.forEach(function (button, i) {
      button.disabled = true;
      button.classList.toggle("is-locked", i > stageIndex);
      button.classList.toggle("is-current", i === stageIndex);
      button.classList.toggle("is-done", i < stageIndex);
    });
  }

  function renderStage() {
    var s = stages[stageIndex];
    var c = currentCountry;
    stageName.textContent = s.name;
    stageAge.textContent = s.age + " 岁";
    expContext.textContent = fill(s.context, c);
    expQuestion.textContent = s.question;
    expOptions.innerHTML = "";
    s.options.forEach(function (label, i) {
      var button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.addEventListener("click", function () { choose(i); });
      expOptions.appendChild(button);
    });
    expPanel.hidden = false;
    expResult.hidden = true;
    expReport.hidden = true;
    updateTrack();
  }

  function choose(index) {
    var s = stages[stageIndex];
    var c = currentCountry;
    var label = s.options[index];
    var delta = adjustDelta(s.delta[index], c);

    Object.keys(delta).forEach(function (key) {
      state[key] = clamp(state[key] + delta[key]);
    });
    path.push({ stage: s.name, age: s.age, choice: label });

    var buttons = expOptions.querySelectorAll("button");
    buttons.forEach(function (b) { b.disabled = true; });

    var text = fill(s.outcomes[index], c) + " " + flavor(c) + " 本次所得已按" + c.name + "的收入、生育率与生活满意度调整。";
    var isLast = stageIndex === stages.length - 1;
    expResult.innerHTML =
      "<strong>十年后 · " + (s.age + 10) + " 岁回访</strong>" +
      "<p>" + text + "</p>" + chips(state) +
      '<button type="button" class="btn btn-primary next-btn" id="nextStage">' +
      (isLast ? "生成回访报告" : "进入下一个十年") + "</button>";
    expResult.hidden = false;
    document.getElementById("nextStage").addEventListener("click", function () {
      if (isLast) {
        renderReport();
      } else {
        stageIndex += 1;
        renderStage();
      }
    });
    updateTrack();
  }

  function renderReport() {
    expPanel.hidden = true;
    expResult.hidden = true;
    var c = currentCountry;
    var pathText = path.map(function (p) { return p.age + "岁 " + p.stage + "：" + p.choice; }).join("　→　");
    var note;
    if (state.happy >= 8) note = "这一生未必最耀眼，但你学会了和时间做朋友。";
    else if (state.capital >= 8) note = "你把选择存成了资本，时间最终给出了利息。";
    else if (state.relation >= 8) note = "你最在意的不是履历，而是那些愿意接住你的人。";
    else note = "你把一生走成了自己的单行道，没有标准答案。";

    var source = usingFallback
      ? "<p class=\"report-source\">当前使用离线兜底数据；人物、访谈与模拟结果均为演示内容。</p>"
      : "<p class=\"report-source\">数据来源：World Bank Open Data（CC BY-4.0）、WHO Global Health Observatory、Our World in Data / World Happiness Report；采集于 " +
        (dataMeta && dataMeta.generatedAt ? dataMeta.generatedAt.slice(0, 10) : "2026-11-28") +
        "。人物、访谈与模拟结果均为演示内容。</p>";

    expReport.innerHTML =
      "<h3>人生回访报告 · " + c.name + "</h3>" +
      "<p>你从 20 岁出发，走过桃李、而立、不惑、知命、花甲、古稀六个阶段。起点是" + c.name +
      "，人均 GDP（PPP）" + fmtInt(c.gdpIntl) + " 国际元（体感 " + c.gdpText + "），预期寿命 " + c.lifeText + " 岁。</p>" +
      '<p class="report-path">' + pathText + "</p>" +
      chips(state) +
      '<p class="report-note">「' + note + "」</p>" +
      source +
      '<button type="button" class="btn btn-ghost next-btn" id="restartLife">换一个国家重来</button>';
    expReport.hidden = false;
    document.getElementById("restartLife").addEventListener("click", startLife);
    updateTrack();
  }

  function startLife() {
    if (!dataReady || !countries.length) return;
    var preset = null;
    if (!presetUsed && presetCode) {
      for (var i = 0; i < countries.length; i++) {
        if (countries[i].code === presetCode) { preset = countries[i]; presetUsed = true; break; }
      }
    }
    currentCountry = preset || pickCountry();
    stageIndex = 0;
    state = { career: 1, relation: 1, capital: 1, happy: 1 };
    path = [];
    renderCountry(currentCountry);
    renderStage();
  }

  function initData(done) {
    if (useMaster(window.COUNTRIES_MASTER)) { done(); return; }
    if (typeof fetch === "function" && location.protocol !== "file:") {
      fetch("assets/countries_master.json")
        .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .then(function (master) { if (!useMaster(master)) useFallback(); })
        .catch(function () { useFallback(); })
        .then(done);
      return;
    }
    useFallback();
    done();
  }

  if (randomBtn && countryCard && stageTrack && expPanel && expReport) {
    randomBtn.addEventListener("click", startLife);
  }

  initData(function () {
    if (expHint && !usingFallback) {
      expHint.textContent = "已载入 " + countries.length + " 国官方公开数据，按真实年出生人口加权随机。";
    }
    if (presetCode && !presetUsed) {
      var found = false;
      for (var i = 0; i < countries.length; i++) {
        if (countries[i].code === presetCode) { found = true; break; }
      }
      if (found) {
        startLife();
        if (expHint) expHint.textContent = "已承接兴趣卡抽到的出生地：" + currentCountry.name + "。点击按钮可重新随机。";
      }
    }
  });

  /* Scroll reveal */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }
})();
