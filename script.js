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

  /* Global dataset (approximate recent figures, illustrative only) */
  var countries = [
    { code: "CHN", name: "中国", region: "东亚 · 发展中国家", pop: 14.1, gdp: 12600, youth: 15.2, median: 39, school: 13.9, urban: 66 },
    { code: "IND", name: "印度", region: "南亚 · 发展中国家", pop: 14.4, gdp: 2500, youth: 17.8, median: 28, school: 12.0, urban: 36 },
    { code: "USA", name: "美国", region: "北美 · 发达经济体", pop: 3.35, gdp: 81000, youth: 8.8, median: 38, school: 16.0, urban: 84 },
    { code: "JPN", name: "日本", region: "东亚 · 发达经济体", pop: 1.24, gdp: 33000, youth: 4.6, median: 49, school: 15.2, urban: 92 },
    { code: "DEU", name: "德国", region: "欧洲 · 发达经济体", pop: 0.84, gdp: 52000, youth: 6.2, median: 46, school: 16.5, urban: 78 },
    { code: "GBR", name: "英国", region: "欧洲 · 发达经济体", pop: 0.68, gdp: 49000, youth: 9.4, median: 41, school: 16.0, urban: 84 },
    { code: "BRA", name: "巴西", region: "南美 · 发展中国家", pop: 2.13, gdp: 8500, youth: 18.5, median: 34, school: 14.0, urban: 87 },
    { code: "KEN", name: "肯尼亚", region: "东非 · 发展中国家", pop: 0.55, gdp: 2100, youth: 14.0, median: 20, school: 11.0, urban: 29 },
    { code: "NGA", name: "尼日利亚", region: "西非 · 发展中国家", pop: 2.24, gdp: 2200, youth: 15.0, median: 19, school: 10.5, urban: 53 },
    { code: "IDN", name: "印度尼西亚", region: "东南亚 · 发展中国家", pop: 2.78, gdp: 4900, youth: 12.5, median: 30, school: 13.0, urban: 59 },
    { code: "KOR", name: "韩国", region: "东亚 · 发达经济体", pop: 0.52, gdp: 34000, youth: 7.5, median: 45, school: 16.0, urban: 82 },
    { code: "MEX", name: "墨西哥", region: "北美 · 发展中国家", pop: 1.29, gdp: 11000, youth: 10.0, median: 29, school: 13.5, urban: 81 }
  ];

  var stages = [
    {
      name: "桃李之年", age: 20,
      context: "{name}人口约 {pop} 亿，人均 GDP ${gdp}，青年失业率 {youth}%，预期受教育 {school} 年，城市化率 {urban}%。",
      question: "20 岁，站在成年的入口。你先做什么？",
      options: ["继续深造，拿一张更硬的文凭", "尽早工作，先积累身份资本", "去陌生城市，找弱连接"],
      outcomes: [
        "你进入教育体系。{name}的 {school} 年教育期待，让你又读了几年书——那是你推迟进入劳动力市场的缓冲，也是资本的第一笔存款。",
        "你早早进入职场。青年失业率 {youth}% 意味着机会并不宽裕，但你比同龄人更早攒下第一笔身份资本。",
        "你去了陌生城市。弱连接开始发挥作用——此后的贵人往往来自这里，而不是死党。"
      ],
      delta: [{ capital: 2, career: 1 }, { career: 2, capital: 1 }, { relation: 2, capital: 1 }]
    },
    {
      name: "而立之年", age: 30,
      context: "{name}的中位年龄是 {median} 岁，人均 GDP ${gdp}。社会开始问你：立住了吗？",
      question: "30 岁，而立之年。你要先把什么立起来？",
      options: ["把事业放在第一位", "把关系与家庭放在第一位", "换一条路，重新出发"],
      outcomes: [
        "你选择立业。头十年的工资增长已发生大半，{name}的薪资曲线开始奖励你的坚持。",
        "你选择立家。关系成为你最大的身份资本，但它从来不以工资计算。",
        "你换了赛道。三十岁不是新的二十岁，但你用之前的资本买了第二次入场券。"
      ],
      delta: [{ career: 2, capital: 1 }, { relation: 2, happy: 1 }, { capital: 2, career: 1 }]
    },
    {
      name: "不惑之年", age: 40,
      context: "{name}的城市化率已达 {urban}%，你身边的世界和二十岁时完全不同。",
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
      context: "{name}的中位年龄为 {median} 岁，你已经走过了人生刻度的一半。",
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
      context: "在 {name}，人均 GDP ${gdp}。你已走到花甲，开始盘点一生。",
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
      context: "70 岁，古稀之年。镜头再次架起，你已走过七个十年。",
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
      .replace(/\{gdp\}/g, c.gdp.toLocaleString())
      .replace(/\{youth\}/g, c.youth)
      .replace(/\{school\}/g, c.school)
      .replace(/\{median\}/g, c.median)
      .replace(/\{urban\}/g, c.urban)
      .replace(/\{pop\}/g, c.pop);
  }

  function flavor(c) {
    if (c.gdp >= 40000) return "在" + c.name + "这样的高收入经济体，制度更能托住你的选择。";
    if (c.gdp <= 3000) return "在" + c.name + "，你更早学会：选择大多要自己兜底。";
    return "在" + c.name + "，机会与约束并存，选择的分量刚刚好。";
  }

  function clamp(v) {
    return Math.max(0, Math.min(10, v));
  }

  function adjustDelta(delta, c) {
    var d = {};
    var income = c.gdp >= 40000 ? 1.15 : (c.gdp <= 3000 ? 0.85 : 1);
    Object.keys(delta).forEach(function (key) {
      var v = delta[key];
      if (key === "career" && c.youth > 15) v = v * 0.8;
      if (key === "capital") v = v * income;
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

  function pickCountry() {
    var total = countries.reduce(function (sum, c) { return sum + c.pop; }, 0);
    var r = Math.random() * total;
    for (var i = 0; i < countries.length; i++) {
      r -= countries[i].pop;
      if (r <= 0) return countries[i];
    }
    return countries[countries.length - 1];
  }

  function renderCountry(c) {
    countryCode.textContent = c.code;
    countryName.textContent = c.name;
    countryRegion.textContent = c.region;
    countryStats.innerHTML =
      "<div><dt>人口</dt><dd>" + c.pop + " 亿</dd></div>" +
      "<div><dt>人均 GDP</dt><dd>$" + c.gdp.toLocaleString() + "</dd></div>" +
      "<div><dt>青年失业率</dt><dd>" + c.youth + "%</dd></div>" +
      "<div><dt>中位年龄</dt><dd>" + c.median + " 岁</dd></div>" +
      "<div><dt>受教育年限</dt><dd>" + c.school + " 年</dd></div>" +
      "<div><dt>城市化率</dt><dd>" + c.urban + "%</dd></div>";
    countryFlavor.textContent = flavor(c) + " " + (c.youth > 15 ? "青年失业率偏高，起步阶段会更拥挤。" : "就业市场相对宽松，试错成本更低。");
    if (expHint) expHint.textContent = "本局起点：" + c.name + "。点击按钮可重新随机。";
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

    var text = fill(s.outcomes[index], c) + " " + flavor(c) + " 本次所得已按" + c.name + "的收入与就业水平调整。";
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

    expReport.innerHTML =
      "<h3>人生回访报告 · " + c.name + "</h3>" +
      "<p>你从 20 岁出发，走过桃李、而立、不惑、知命、花甲、古稀六个阶段。起点是" + c.name + "，人均 GDP $" + c.gdp.toLocaleString() + "，青年失业率 " + c.youth + "%。</p>" +
      '<p class="report-path">' + pathText + "</p>" +
      chips(state) +
      '<p class="report-note">「' + note + "」</p>" +
      '<button type="button" class="btn btn-ghost next-btn" id="restartLife">换一个国家重来</button>';
    expReport.hidden = false;
    document.getElementById("restartLife").addEventListener("click", startLife);
    updateTrack();
  }

  function startLife() {
    currentCountry = pickCountry();
    stageIndex = 0;
    state = { career: 1, relation: 1, capital: 1, happy: 1 };
    path = [];
    renderCountry(currentCountry);
    renderStage();
  }

  if (randomBtn && countryCard && stageTrack && expPanel && expReport) {
    randomBtn.addEventListener("click", startLife);
  }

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
