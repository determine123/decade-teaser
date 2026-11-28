/* 坤年之后 · KUNYEAR — teaser interactions */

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
    "此刻，有 1,024 个十八岁正站在人生的第一个路口",
    "一个坤年前的选择，正在今天被重新讲述",
    "同一个问题：你活成了当年想象的样子吗？",
    "下一段人生回访，将在 913 天后开始",
    "一坤年 = 两年半，四个坤年才等于一个十年",
    "来自 6 个国家的毕业生，在同一道题目前停下脚步"
  ];
  var tickerIndex = 0;
  if (tickerText) {
    window.setInterval(function () {
      tickerIndex = (tickerIndex + 1) % tickerLines.length;
      tickerText.textContent = tickerLines[tickerIndex];
    }, 6000);
  }

  /* Kun-year teaser demo */
  var demoAge = document.getElementById("demoAge");
  var demoOrigin = document.getElementById("demoOrigin");
  var demoQuestion = document.getElementById("demoQuestion");
  var demoOptions = document.getElementById("demoOptions");
  var demoResult = document.getElementById("demoResult");
  var demoReset = document.getElementById("demoReset");

  var scenarios = [
    {
      origin: "中国 · 杭州",
      question: "重点大学的录取通知和一间小画室，你先去哪一个？",
      options: ["去大学，选一个稳妥的专业", "去画室，赌自己真的喜欢", "先替家里考虑一个坤年"],
      outcomes: [
        "你选了稳妥。20.5 岁那年你说：稳定是真的，空白也是真的。",
        "画室没能养活你，但那一年你第一次知道自己想要什么。20.5 岁的你还在画。",
        "你把选择推迟了一个坤年，结果推迟了四个坤年。回访时你说：那一段不算浪费，只是太长。"
      ]
    },
    {
      origin: "日本 · 京都",
      question: "家里的店面等着你接班，而你想去东京学设计。",
      options: ["留下来，接手店面", "去东京，先租一间小房间", "两边都不选，先打工看看"],
      outcomes: [
        "你把面包做成了手艺。20.5 岁的你说：原来守着一处地方，也算一种远方。",
        "东京没有给你答案，但给了你问问题的勇气。你开始做城市里的独立设计。",
        "你打了很多份工，最后在便利店夜班想清楚：自己想做的其实是食物，不是设计。"
      ]
    },
    {
      origin: "美国 · 底特律",
      question: "全额奖学金在另一个州，而母亲需要你留在城里。",
      options: ["去拿奖学金", "留下来，先照顾家人", "申请本地社区大学"],
      outcomes: [
        "你离开了，也回来了。20.5 岁的你带着第一份工作回到这座城市。",
        "你没有离开。23 岁的你接受回访时说：有些人生是被留下的，但不属于失败。",
        "你用更久的时间走到同一个地方。你学会了一句话：慢，不等于没到。"
      ]
    },
    {
      origin: "印度 · 班加罗尔",
      question: "程序员Offer就在眼前，但你想先做一个坤年的社区志愿。",
      options: ["接下 Offer", "去做志愿", "先回家，等下个坤年再说"],
      outcomes: [
        "你进了那家公司，一个坤年后离职去做教育产品。你说：第一份工作教会我的，是想离开它。",
        "那一年让你看见了另一半城市。20.5 岁的你正在把技术带进那间乡村教室。",
        "你在家待了十一个月，后来还是走了。你说：那十一个月不是停顿，是准备。"
      ]
    },
    {
      origin: "巴西 · 累西腓",
      question: "天文社的夏令营要交一笔费用，而你家里正缺钱。",
      options: ["去，哪怕借一笔钱", "不去，把钱留给家里", "先找一份暑假工"],
      outcomes: [
        "你去了，也欠了一笔债。20.5 岁的你在研究所里说：那笔钱早还清了，那晚的星空没还。",
        "你没有去。但一个坤年后你成了那个带孩子看星星的人。你说：我替当年的自己去了。",
        "你打了三份暑假工，还是没凑够。但你说：那是我第一次知道，想要的东西要自己挣。"
      ]
    },
    {
      origin: "肯尼亚 · 纳库鲁",
      question: "奖学金可以让你继续读书，但家里的田需要人手。",
      options: ["去读书", "留在家乡", "先读夜校，白天帮家里"],
      outcomes: [
        "你成了村里第一个大学生。20.5 岁的你说：我带走的是一个人的机会，带回的是一群人的路。",
        "你留下来了。回访时你说：我不觉得自己错过，只是把问题换了一道。",
        "夜校读了一个坤年。20.5 岁的你在给更年轻的孩子讲题，说：慢一点也没关系。"
      ]
    }
  ];

  var currentScenario = -1;

  function pickScenario() {
    var next = Math.floor(Math.random() * scenarios.length);
    if (next === currentScenario) next = (next + 1) % scenarios.length;
    currentScenario = next;
    var s = scenarios[next];
    demoOrigin.textContent = "你的起点：" + s.origin;
    demoQuestion.textContent = s.question;
    var buttons = demoOptions.querySelectorAll("button");
    buttons.forEach(function (button, index) {
      button.textContent = s.options[index];
      button.disabled = false;
    });
    demoResult.hidden = true;
    demoResult.textContent = "";
  }

  if (demoOptions && demoResult && demoReset) {
    var buttons = demoOptions.querySelectorAll("button");
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var index = Number(button.getAttribute("data-choice"));
        buttons.forEach(function (b) {
          b.disabled = true;
        });
        demoResult.hidden = false;
        demoResult.innerHTML = "<strong>坤年后 · 20.5 岁回访</strong><br>" + scenarios[currentScenario].outcomes[index];
        demoAge.textContent = "20.5 岁 · 第一次回访";
      });
    });

    demoReset.addEventListener("click", function () {
      demoAge.textContent = "18 岁 · 毕业这一年";
      pickScenario();
    });

    pickScenario();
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
