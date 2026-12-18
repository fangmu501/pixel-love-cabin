(() => {
  "use strict";

  /* =========================================================
     数据与常量
     ========================================================= */

  const STORAGE_KEY = "girl-pixel-cabin-state-v1";
  const SEED_VERSION_KEY = "girl-pixel-cabin-seed-version";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const MOODS = {
    day: {
      label: "晴光像素",
      hint: "阳光一格一格，落进你的小屋",
      symbol: "☀",
      noteTitle: "今天也要闪闪发光",
      noteText: "晴天的像素块格外明亮。把嵌墙窗擦干净，让好心情和阳光一起住进来。",
      order: ["day", "sunset", "night", "rain", "meteor"]
    },
    sunset: {
      label: "黄昏微醺",
      hint: "夕阳刚好，想你的心情也是",
      symbol: "◒",
      noteTitle: "今晚也要好好宠你",
      noteText: "夕阳把像素小屋染成橘子汽水色。轻点房间里的任意角落，听它说一句只给你的话。",
      order: ["sunset", "night", "rain", "meteor", "day"]
    },
    night: {
      label: "星夜漫漫",
      hint: "月亮值班，小屋只为你留灯",
      symbol: "☾",
      noteTitle: "月光值班，小屋留灯",
      noteText: "星星已经按像素点排好队。放一张唱片，或者把幕布放下来，选一部安静的小电影。",
      order: ["night", "rain", "meteor", "day", "sunset"]
    },
    rain: {
      label: "听雨入眠",
      hint: "雨落在窗外，安心留在屋里",
      symbol: "☂",
      noteTitle: "听雨落在嵌墙窗外",
      noteText: "雨声把世界调成轻音量。热一杯牛奶，逗一逗白色仓鼠嘬嘬，把时间过得慢一点。",
      order: ["rain", "meteor", "day", "sunset", "night"]
    },
    meteor: {
      label: "流星划过",
      hint: "再点一下窗户，跳进整片流星雨里许愿",
      symbol: "☄",
      noteTitle: "流星今晚只为你降落",
      noteText: "窗外的流星已经准备好了。再轻点一下窗户，跳进满是流星的许愿夜，把愿望认真写下来。",
      order: ["meteor", "day", "sunset", "night", "rain"]
    }
  };

  const FILMS = [
    { title: "日落之前", quote: "日落不是结束，是一起回家的信号。" },
    { title: "海边的风", quote: "海风很大，但我会一直站在你这边。" },
    { title: "屋顶上的月亮", quote: "城市有千万盏灯，这间小屋只为你留着。" }
  ];

  const BUILTIN_MEMORIES = [
    { id: "builtin-sunset", title: "第一次一起看日落", date: "2025.08.16", meta: "日落", art: "art-sunset" },
    { id: "builtin-sea", title: "海边的风和两杯汽水", date: "2025.10.03", meta: "旅行", art: "art-sea" },
    { id: "builtin-rooftop", title: "屋顶上的像素月亮", date: "2026.05.20", meta: "日常", art: "art-rooftop" }
  ];

  const MEMORY_ARTS = ["art-sunset", "art-sea", "art-rooftop", "art-garden"];
  const WISH_COLORS = ["sunny", "pink", "green", "blue", "cream"];
  const PARTICLE_COLORS = ["#ff7f9e", "#ffd166", "#72d6b5", "#fff5df", "#b8a6eb", "#ff9f79"];
  const SECRET_ORDER = ["letter", "dino", "tulip", "dance"];
  const SECRET_META = {
    letter: {
      icon: "✎",
      title: "可以编辑的像素情书",
      foundTitle: "翻开桌上的像素情书",
      description: "茶几上放着一本有四页的像素情书，每页的标题和正文都能修改，并会自动保存在这台设备里。",
      hint: "茶几的杯子旁放着一本粉色小书，里面好像写满了想对你说的话…"
    },
    dino: {
      icon: "▲",
      title: "小绿恐龙的三句话",
      foundTitle: "听见小绿恐龙的悄悄话",
      description: "“嗷呜~”“很抱歉还是没有找到你丢的那个小恐龙挂件同款。”“希望它陪着你每次的好梦。”",
      hint: "床上的小绿恐龙玩偶，好像正等着对你说三句话…"
    },
    tulip: {
      icon: "✿",
      title: "红色郁金香语录",
      foundTitle: "听见红色郁金香的花语",
      description: "“爱你这件事，干净却烧的认真。”——这是藏在右下角红色郁金香里的悄悄话。",
      hint: "右下角的红色郁金香开得正认真，花瓣里好像藏着一句只对你说的话…"
    },
    dance: {
      icon: "✦",
      title: "嘬嘬的转圈舞",
      foundTitle: "解锁嘬嘬的隐藏舞步",
      description: "连续逗白色仓鼠嘬嘬 5 次，它就会踩着跑轮为你表演一段秘密转圈舞。",
      hint: "白色仓鼠嘬嘬好像很喜欢被逗，试试连续逗它 5 次？"
    }
  };
  const DINO_LINES = [
    "嗷呜~",
    "很抱歉还是没有找到你丢的那个小恐龙挂件同款。",
    "希望它陪着你每次的好梦。"
  ];

  function makeDefaultWishes() {
    return [
      {
        id: "wish-seed-1",
        text: "乖乖今天有没有自信一些呢",
        author: "from",
        authorName: "翟小狗",
        color: "pink",
        done: false
      }
    ];
  }

  function normalizeWishList(sourceWishes, baseWishes) {
    if (!Array.isArray(sourceWishes)) return baseWishes;
    const filtered = sourceWishes
      .filter((wish) => wish && !["wish-seed-2", "wish-seed-3"].includes(wish.id))
      .map((wish) => {
        if (wish.id !== "wish-seed-1") return wish;
        return {
          ...wish,
          text: "乖乖今天有没有自信一些呢",
          author: "from",
          authorName: "翟小狗",
          color: "pink",
          done: false
        };
      });
    if (sourceWishes.length > 0 && filtered.length === 0) return baseWishes;
    return filtered;
  }

  function makeDefaultLovePages() {
    return [
      {
        title: "见字如面",
        content: "亲爱的{{her}}：\n\n见字如面。平时总有一些话，说出口怕太轻，写下来又觉得刚刚好。\n\n谢谢你愿意走进我的生活，也愿意收下这间小小的像素屋。"
      },
      {
        title: "想和你做的事",
        content: "以后想把很多普通的小事都和你一起过：\n\n一起吃饭、散步、看电影，一起把愿望清单上的事情慢慢划掉。\n\n你不需要时时刻刻都很勇敢，在我这里，做个被偏爱的小朋友就好。"
      },
      {
        title: "想对你说",
        content: "这里没有很厉害的东西，只有一盏会一直亮着的灯、一张可以安心赖着的小床，还有一只叫“嘬嘬”的白色仓鼠。\n\n希望你不开心的时候，能想起这里永远有一个位置留给你。"
      },
      {
        title: "写给你，也写给以后",
        content: "愿我们有很多很多个普通又闪光的明天。\n\n永远站你这边的\n{{from}}\n写于这间只为你亮灯的小屋"
      }
    ];
  }

  function makeBuiltinState() {
    return {
      names: { her: "宝宝", from: "你的男孩" },
      anniversary: "2025-05-20",
      mood: "sunset",
      lampOn: true,
      sound: true,
      hamsterPets: 0,
      film: 0,
      memories: [],
      wishes: makeDefaultWishes(),
      loveBook: makeDefaultLovePages(),
      wallPhotos: [null, null, null],
      secrets: { letter: false, dino: false, tulip: false, dance: false },
      interacted: false,
      cinema: false,
      musicPlaying: false
    };
  }

  function normalizeState(parsed, base) {
    const source = parsed && typeof parsed === "object" ? parsed : {};
    return {
      ...base,
      ...source,
      names: {
        her: sanitizeName(source?.names?.her, base.names.her),
        from: sanitizeName(source?.names?.from, base.names.from)
      },
      anniversary: /^\d{4}-\d{2}-\d{2}$/.test(String(source.anniversary || ""))
        ? source.anniversary
        : base.anniversary,
      mood: MOODS[source.mood] ? source.mood : base.mood,
      lampOn: typeof source.lampOn === "boolean" ? source.lampOn : base.lampOn,
      sound: source.sound !== false,
      hamsterPets: Math.max(0, Number.parseInt(source.hamsterPets, 10) || 0),
      film: Number.isInteger(source.film) ? ((source.film % FILMS.length) + FILMS.length) % FILMS.length : 0,
      memories: Array.isArray(source.memories) ? source.memories : base.memories,
      wishes: normalizeWishList(source.wishes, base.wishes),
      loveBook: Array.isArray(source.loveBook) && source.loveBook.length
        ? source.loveBook.slice(0, 8).map((page, index) => ({
            title: String(page?.title ?? base.loveBook[index]?.title ?? "未命名的一页").slice(0, 22),
            content: String(page?.content ?? base.loveBook[index]?.content ?? "").slice(0, 600)
          }))
        : base.loveBook,
      wallPhotos: Array.isArray(source.wallPhotos)
        ? [0, 1, 2].map((index) => {
            const photo = source.wallPhotos[index];
            if (!photo || typeof photo !== "object") return null;
            const image = typeof photo.image === "string" && photo.image.startsWith("data:image/")
              ? photo.image
              : "";
            const title = String(photo.title || "").replace(/[<>]/g, "").trim().slice(0, 24);
            const date = /^\d{4}-\d{2}-\d{2}$/.test(String(photo.date || "")) ? photo.date : "";
            if (!image && !title && !date) return null;
            return {
              image,
              title: title || BUILTIN_MEMORIES[index]?.title || `最美的瞬间 ${index + 1}`,
              date
            };
          })
        : [null, null, null],
      secrets: Object.fromEntries(SECRET_ORDER.map((id) => [id, Boolean(source?.secrets?.[id])])),
      interacted: Boolean(source.interacted),
      cinema: false,
      musicPlaying: false
    };
  }

  function makeDefaultState() {
    const base = makeBuiltinState();
    const seed = window.CABIN_SEED_STATE;
    if (!seed || typeof seed !== "object") return base;
    try {
      return normalizeState(JSON.parse(JSON.stringify(seed)), base);
    } catch (error) {
      return base;
    }
  }

  function sanitizeName(value, fallback) {
    const cleaned = String(value || "").replace(/[<>]/g, "").trim().slice(0, 8);
    return cleaned || fallback;
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char]));
  }

  function hashText(value) {
    let hash = 2166136261;
    for (let index = 0; index < value.length; index += 1) {
      hash ^= value.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(36);
  }

  function stableStringify(value) {
    if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
    if (value && typeof value === "object") {
      return `{${Object.keys(value).sort().map((key) => (
        `${JSON.stringify(key)}:${stableStringify(value[key])}`
      )).join(",")}}`;
    }
    return JSON.stringify(value);
  }

  function getSeedVersion() {
    if (!window.CABIN_SEED_STATE || typeof window.CABIN_SEED_STATE !== "object") return "";
    try {
      const media = window.CABIN_SEED_MEDIA && typeof window.CABIN_SEED_MEDIA === "object"
        ? window.CABIN_SEED_MEDIA
        : {};
      const mediaMeta = Object.keys(media).sort().map((key) => (
        `${key}:${media[key]?.name || ""}:${media[key]?.size || 0}:${media[key]?.type || ""}`
      )).join("|");
      return hashText(`${JSON.stringify(window.CABIN_SEED_STATE)}|${mediaMeta}`);
    } catch (error) {
      return "";
    }
  }

  function hasVisitorPersonalContent(source, builtin) {
    const normalized = normalizeState(source, builtin);
    const content = (stateValue) => stableStringify({
      names: stateValue.names,
      memories: stateValue.memories,
      wishes: stateValue.wishes,
      loveBook: stateValue.loveBook,
      wallPhotos: stateValue.wallPhotos
    });
    return content(normalized) !== content(builtin);
  }

  function loadState() {
    const base = makeDefaultState();
    const seedVersion = getSeedVersion();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        if (seedVersion) {
          try {
            localStorage.setItem(SEED_VERSION_KEY, seedVersion);
          } catch (error) {
            // 浏览器禁用本地存储时，本次会话仍可直接使用分享默认内容。
          }
        }
        return base;
      }
      const parsed = JSON.parse(raw);
      const storedSeedVersion = localStorage.getItem(SEED_VERSION_KEY) || "";
      if (seedVersion && storedSeedVersion !== seedVersion) {
        const builtin = makeBuiltinState();
        if (!hasVisitorPersonalContent(parsed, builtin)) {
          const seeded = normalizeState(JSON.parse(JSON.stringify(window.CABIN_SEED_STATE)), builtin);
          try {
            localStorage.setItem(SEED_VERSION_KEY, seedVersion);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
          } catch (error) {
            // 存储空间不足时仍让当前页面展示固定内容。
          }
          return seeded;
        }
        try {
          localStorage.setItem(SEED_VERSION_KEY, seedVersion);
        } catch (error) {
          // 忽略版本标记写入失败，保留访客的个性化内容。
        }
      }
      return normalizeState(parsed, base);
    } catch (error) {
      return base;
    }
  }

  let state = loadState();

  function snapshotState() {
    return {
      names: state.names,
      anniversary: state.anniversary,
      mood: state.mood,
      lampOn: Boolean(state.lampOn),
      sound: state.sound !== false,
      hamsterPets: state.hamsterPets,
      film: state.film,
      memories: state.memories,
      wishes: state.wishes,
      loveBook: state.loveBook,
      wallPhotos: state.wallPhotos,
      secrets: state.secrets,
      interacted: Boolean(state.interacted)
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshotState()));
      return true;
    } catch (error) {
      return false;
    }
  }

  /* =========================================================
     DOM 元素
     ========================================================= */

  const els = {
    body: document.body,
    welcome: $("#welcome"),
    welcomeForm: $("#welcomeForm"),
    setupGirl: $("#setupGirl"),
    setupBoy: $("#setupBoy"),
    welcomeNoteTo: $("#welcomeNoteTo"),
    welcomeNoteFrom: $("#welcomeNoteFrom"),
    enterBtn: $("#enterBtn"),
    app: $("#app"),
    brandTitle: $("#brandTitle"),
    brandSub: $("#brandSub"),
    clockTime: $("#clockTime"),
    clockDate: $("#clockDate"),
    soundToggle: $("#soundToggle"),
    moodButtons: $$(".mood-btn"),
    stage: $("#stage"),
    roomSvg: $("#roomSvg"),
    fxLayer: $("#fxLayer"),
    speechBubble: $("#speechBubble"),
    speechText: $("#speechText"),
    daysCount: $("#daysCount"),
    secretChip: $("#secretChip"),
    secretCount: $("#secretCount"),
    settingsBtn: $("#settingsBtn"),
    sceneCaptionIcon: $("#sceneCaptionIcon"),
    sceneMoodLabel: $("#sceneMoodLabel"),
    sceneMoodHint: $("#sceneMoodHint"),
    hotspotTip: $("#hotspotTip"),
    cinemaControls: $("#cinemaControls"),
    prevFilm: $("#prevFilm"),
    nextFilm: $("#nextFilm"),
    closeCinema: $("#closeCinema"),
    lampBtn: $("#lampBtn"),
    lampBtnLabel: $("#lampBtnLabel"),
    recordBtn: $("#recordBtn"),
    recordBtnLabel: $("#recordBtnLabel"),
    cinemaBtn: $("#cinemaBtn"),
    cinemaBtnLabel: $("#cinemaBtnLabel"),
    hamsterBtn: $("#hamsterBtn"),
    hamsterCountLabel: $("#hamsterCountLabel"),
    galleryBtn: $("#galleryBtn"),
    galleryCountLabel: $("#galleryCountLabel"),
    wishBtn: $("#wishBtn"),
    wishCountLabel: $("#wishCountLabel"),
    mobileDaysCount: $("#mobileDaysCount"),
    mobileNoteTitle: $("#mobileNoteTitle"),
    mobileNoteText: $("#mobileNoteText"),
    mobileMoodTag: $("#mobileMoodTag"),
    mobileHamsterTag: $("#mobileHamsterTag"),
    windowGroup: $("#windowGroup"),
    photoWall: $("#photoWall"),
    recordPlayer: $("#recordPlayer"),
    lampGroup: $("#lampGroup"),
    bed: $("#bed"),
    hamster: $("#hamster"),
    letter: $("#letter"),
    dino: $("#dino"),
    coffeeTable: $("#coffeeTable"),
    bigPlant: $("#bigPlant"),
    projectorScreen: $("#projectorScreen"),
    filmCaption: $("#filmCaption"),
    modalRoot: $("#modalRoot"),
    modalCard: $(".modal-card"),
    modalBody: $("#modalBody"),
    toastRegion: $("#toastRegion")
  };

  let activeModal = null;
  let lastFocusedElement = null;
  let speechTimer = null;
  let entering = false;
  const reactionCounters = { bed: 0, table: 0, plant: 0, kettle: 0 };
  let dinoStep = 0;
  let loveBookPage = 0;
  let meteorJumping = false;
  const wallPendingImages = [null, null, null];
  const wallDrafts = [null, null, null];

  /* =========================================================
     Web Audio：像素小屋的轻量合成音效与黑胶唱片
     ========================================================= */

  class CabinAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.musicGain = null;
      this.noiseBuffer = null;
      this.musicTimer = null;
      this.musicStep = 0;
      this.muted = false;
      this.customAudio = null;
      this.customUrl = null;
      this.customName = "";
    }

    ensure() {
      try {
        if (!this.ctx) {
          const AudioCtor = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtor) return false;
          this.ctx = new AudioCtor();
          this.master = this.ctx.createGain();
          this.master.gain.value = this.muted ? 0.0001 : 0.7;
          this.master.connect(this.ctx.destination);
          this.musicGain = this.ctx.createGain();
          this.musicGain.gain.value = 0.0001;
          this.musicGain.connect(this.master);

          const length = Math.floor(this.ctx.sampleRate * 1);
          this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
          const data = this.noiseBuffer.getChannelData(0);
          for (let index = 0; index < length; index += 1) {
            data[index] = Math.random() * 2 - 1;
          }
        }
        if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
        return true;
      } catch (error) {
        return false;
      }
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
      if (this.customAudio) this.customAudio.muted = this.muted;
      if (!this.ctx || !this.master) return;
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(this.muted ? 0.0001 : 0.7, now, 0.03);
    }

    setCustomRecording(blob, name = "我的录音") {
      this.clearCustomRecording();
      this.customUrl = URL.createObjectURL(blob);
      this.customAudio = new Audio(this.customUrl);
      this.customAudio.loop = true;
      this.customAudio.preload = "auto";
      this.customAudio.volume = 0.92;
      this.customAudio.muted = this.muted;
      this.customName = name;
    }

    clearCustomRecording() {
      if (this.customAudio) {
        try {
          this.customAudio.pause();
          this.customAudio.removeAttribute("src");
          this.customAudio.load();
        } catch (error) {
          // 忽略已释放音频元素的异常。
        }
      }
      if (this.customUrl) {
        URL.revokeObjectURL(this.customUrl);
        this.customUrl = null;
      }
      this.customAudio = null;
      this.customName = "";
    }

    hasCustomRecording() {
      return Boolean(this.customAudio);
    }

    midi(note) {
      return 440 * (2 ** ((note - 69) / 12));
    }

    tone(frequency, duration, type = "sine", gain = 0.04, when = 0, target = null, slideTo = null) {
      if (!this.ctx) return;
      const start = Math.max(this.ctx.currentTime, when || this.ctx.currentTime);
      const oscillator = this.ctx.createOscillator();
      const envelope = this.ctx.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(Math.max(20, frequency), start);
      if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + duration);
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), start + Math.min(0.025, duration * 0.22));
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(envelope);
      envelope.connect(target || this.master);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.04);
    }

    noise(when, duration = 0.05, gain = 0.008, frequency = 4800, target = null) {
      if (!this.ctx || !this.noiseBuffer) return;
      const start = Math.max(this.ctx.currentTime, when || this.ctx.currentTime);
      const source = this.ctx.createBufferSource();
      const filter = this.ctx.createBiquadFilter();
      const envelope = this.ctx.createGain();
      source.buffer = this.noiseBuffer;
      filter.type = "highpass";
      filter.frequency.value = frequency;
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), start + 0.008);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      source.connect(filter);
      filter.connect(envelope);
      envelope.connect(target || this.master);
      source.start(start, Math.random() * 0.7, Math.min(duration + 0.015, 0.2));
    }

    chime(kind = "tap") {
      if (!this.ensure()) return;
      const now = this.ctx.currentTime + 0.012;
      const patterns = {
        tap: [[520, 0.065, 0.038, "triangle"], [700, 0.085, 0.03, "triangle"]],
        toggle: [[392, 0.09, 0.034, "square"], [587.33, 0.13, 0.028, "triangle"]],
        heart: [[523.25, 0.17, 0.032, "triangle"], [659.25, 0.17, 0.032, "triangle"], [783.99, 0.32, 0.036, "triangle"]],
        film: [[392, 0.23, 0.03, "triangle"], [523.25, 0.23, 0.03, "triangle"], [659.25, 0.23, 0.03, "triangle"], [783.99, 0.36, 0.034, "triangle"]],
        paper: [[680, 0.075, 0.024, "triangle"], [840, 0.085, 0.02, "triangle"]],
        sparkle: [[880, 0.11, 0.022, "triangle"], [1174.66, 0.13, 0.02, "triangle"], [1567.98, 0.22, 0.018, "triangle"]]
      };
      const pattern = patterns[kind] || patterns.tap;
      pattern.forEach(([frequency, duration, gain, type], index) => {
        this.tone(frequency, duration, type, gain, now + index * 0.072);
      });
      if (kind === "paper") {
        this.noise(now, 0.065, 0.013, 1900);
        this.noise(now + 0.06, 0.055, 0.008, 2300);
      }
    }

    squeak() {
      if (!this.ensure()) return;
      const now = this.ctx.currentTime + 0.015;
      this.tone(1040, 0.075, "square", 0.022, now, this.master, 1520);
      this.tone(1320, 0.11, "triangle", 0.032, now + 0.105, this.master, 860);
      this.noise(now + 0.03, 0.035, 0.006, 3800);
    }

    startMusic() {
      if (this.customAudio) {
        window.clearInterval(this.musicTimer);
        this.musicTimer = null;
        if (this.ctx && this.musicGain) {
          const now = this.ctx.currentTime;
          this.musicGain.gain.cancelScheduledValues(now);
          this.musicGain.gain.setTargetAtTime(0.0001, now, 0.04);
        }
        try {
          this.customAudio.muted = this.muted;
          if (this.customAudio.ended) this.customAudio.currentTime = 0;
          const playPromise = this.customAudio.play();
          if (playPromise && typeof playPromise.catch === "function") playPromise.catch(() => {});
          return true;
        } catch (error) {
          return false;
        }
      }
      if (!this.ensure()) return false;
      const now = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setValueAtTime(0.0001, now);
      this.musicGain.gain.exponentialRampToValueAtTime(0.72, now + 0.32);
      this.musicStep = 0;
      window.clearInterval(this.musicTimer);
      this.scheduleStep();
      this.musicTimer = window.setInterval(() => this.scheduleStep(), 340);
      return true;
    }

    stopMusic() {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
      if (this.customAudio) {
        try {
          this.customAudio.pause();
        } catch (error) {
          // 忽略暂停失败。
        }
      }
      if (this.ctx && this.musicGain) {
        const now = this.ctx.currentTime;
        this.musicGain.gain.cancelScheduledValues(now);
        this.musicGain.gain.setTargetAtTime(0.0001, now, 0.07);
      }
    }

    scheduleStep() {
      if (!this.ctx) return;
      const step = this.musicStep;
      this.musicStep += 1;
      const s = step % 16;
      const bar = Math.floor(step / 16) % 4;
      const time = this.ctx.currentTime + 0.045;
      const chords = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 64]];
      const chord = chords[bar];

      if (s === 0 || s === 8) {
        chord.forEach((note, index) => this.tone(this.midi(note), 1.28, "sine", 0.013, time + index * 0.024, this.musicGain));
        this.tone(this.midi(chord[0] - 24), 0.55, "triangle", 0.038, time, this.musicGain);
        if (s === 0) this.tone(112, 0.23, "sine", 0.032, time, this.musicGain, 48);
      }
      if (s === 6 || s === 14) {
        chord.slice(2).forEach((note, index) => this.tone(this.midi(note + 12), 0.58, "triangle", 0.0065, time + index * 0.035, this.musicGain));
      }
      if (s === 2 || s === 10) this.tone(104, 0.19, "sine", 0.032, time, this.musicGain, 46);
      if (s === 4 || s === 12) this.noise(time, 0.045, 0.008, 4800, this.musicGain);
      if (s % 2 === 1) this.noise(time, 0.025, 0.0038, 6800, this.musicGain);

      const melodies = [
        [76, null, 72, 74, null, 72, 69, null, 72, null, 69, 67, null, 64, 67, null],
        [72, null, 69, 72, null, 67, 64, null, 69, null, 67, 64, null, 62, 64, null],
        [69, null, 72, 76, null, 74, 72, null, 69, null, 67, 72, null, 69, 67, null],
        [67, null, 71, 74, null, 72, 71, null, 67, null, 69, 71, null, 74, null, null]
      ];
      const melodyNote = melodies[bar][s];
      if (melodyNote) {
        this.tone(this.midi(melodyNote), 0.54, "triangle", 0.023, time, this.musicGain);
        this.tone(this.midi(melodyNote), 0.3, "sine", 0.0055, time + 0.18, this.musicGain);
      }
    }
  }

  const audio = new CabinAudio();

  const AUDIO_DB_NAME = "girl-pixel-cabin-media";
  const AUDIO_STORE_NAME = "recordings";
  const CUSTOM_RECORDING_KEY = "record-player-music";
  const METEOR_MUSIC_KEY = "meteor-wish-music";
  let customRecordingMeta = null;

  function openMediaDB() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) {
        reject(new Error("indexeddb-unavailable"));
        return;
      }
      const request = window.indexedDB.open(AUDIO_DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(AUDIO_STORE_NAME)) {
          db.createObjectStore(AUDIO_STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("indexeddb-open-failed"));
    });
  }

  async function putMediaRecord(key, file) {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(AUDIO_STORE_NAME, "readwrite");
      transaction.objectStore(AUDIO_STORE_NAME).put({
        blob: file,
        name: file.name || "自定义音乐",
        type: file.type || file.blob?.type || "application/octet-stream",
        size: file.size,
        updatedAt: Date.now()
      }, key);
      transaction.oncomplete = () => {
        db.close();
        resolve();
      };
      transaction.onerror = () => {
        db.close();
        reject(transaction.error || new Error("indexeddb-save-failed"));
      };
      transaction.onabort = () => {
        db.close();
        reject(transaction.error || new Error("indexeddb-save-aborted"));
      };
    });
  }

  async function getMediaRecord(key) {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(AUDIO_STORE_NAME, "readonly");
      const request = transaction.objectStore(AUDIO_STORE_NAME).get(key);
      request.onsuccess = () => {
        db.close();
        resolve(request.result || null);
      };
      request.onerror = () => {
        db.close();
        reject(request.error || new Error("indexeddb-read-failed"));
      };
    });
  }

  async function deleteMediaRecord(key) {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(AUDIO_STORE_NAME, "readwrite");
      transaction.objectStore(AUDIO_STORE_NAME).delete(key);
      transaction.oncomplete = () => {
        db.close();
        resolve();
      };
      transaction.onerror = () => {
        db.close();
        reject(transaction.error || new Error("indexeddb-delete-failed"));
      };
    });
  }

  function saveCustomRecording(file) {
    return putMediaRecord(CUSTOM_RECORDING_KEY, file);
  }

  function loadCustomRecording() {
    return getMediaRecord(CUSTOM_RECORDING_KEY);
  }

  function removeCustomRecording() {
    return deleteMediaRecord(CUSTOM_RECORDING_KEY);
  }

  function formatFileSize(bytes) {
    const size = Number(bytes) || 0;
    if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
    return `${(size / 1024 / 1024).toFixed(1)} MB`;
  }

  function recordingStatusText() {
    return customRecordingMeta
      ? `当前：${customRecordingMeta.name} · ${formatFileSize(customRecordingMeta.size)}`
      : "当前：内置 8-bit 小夜曲";
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || "");
        const comma = result.indexOf(",");
        resolve(comma >= 0 ? result.slice(comma + 1) : result);
      };
      reader.onerror = () => reject(reader.error || new Error("blob-read-failed"));
      reader.readAsDataURL(blob);
    });
  }

  function base64ToBlob(base64, type) {
    const binary = window.atob(String(base64 || ""));
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }
    return new Blob([bytes], { type: type || "application/octet-stream" });
  }

  function downloadTextFile(filename, text, mime = "application/json;charset=utf-8") {
    const url = URL.createObjectURL(new Blob([text], { type: mime }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
  }

  function backupFileStamp() {
    const now = new Date();
    const part = (value) => String(value).padStart(2, "0");
    return `${now.getFullYear()}${part(now.getMonth() + 1)}${part(now.getDate())}-${part(now.getHours())}${part(now.getMinutes())}`;
  }

  async function serializeMediaRecord(key) {
    try {
      const record = await getMediaRecord(key);
      if (!record?.blob) return null;
      return {
        name: record.name || "自定义音乐",
        type: record.type || record.blob.type || "application/octet-stream",
        size: record.size || record.blob.size || 0,
        data: await blobToBase64(record.blob)
      };
    } catch (error) {
      return null;
    }
  }

  async function restoreMediaRecord(key, item) {
    if (!item || (!item.data && !item.url)) {
      await deleteMediaRecord(key).catch(() => {});
      return null;
    }
    let blob;
    if (typeof item.data === "string" && item.data) {
      blob = base64ToBlob(item.data, String(item.type || "audio/mpeg"));
    } else {
      const response = await fetch(String(item.url), { cache: "force-cache" });
      if (!response.ok) throw new Error("seed-media-fetch-failed");
      blob = await response.blob();
    }
    const type = String(item.type || blob.type || "audio/mpeg");
    const name = String(item.name || "自定义音乐");
    const file = new File([blob], name, { type });
    await putMediaRecord(key, file);
    return file;
  }

  async function exportCabinBackup() {
    const media = {};
    const [recordPlayerMusic, meteorMusic] = await Promise.all([
      serializeMediaRecord(CUSTOM_RECORDING_KEY),
      serializeMediaRecord(METEOR_MUSIC_KEY)
    ]);
    if (recordPlayerMusic) media.recordPlayerMusic = recordPlayerMusic;
    if (meteorMusic) media.meteorMusic = meteorMusic;
    const payload = {
      format: "pixel-love-cabin-backup",
      version: 1,
      exportedAt: new Date().toISOString(),
      state: snapshotState(),
      media
    };
    const text = JSON.stringify(payload, null, 2);
    downloadTextFile(`像素小屋备份-${backupFileStamp()}.json`, text);
    return {
      bytes: new Blob([text]).size,
      musicCount: Number(Boolean(recordPlayerMusic)) + Number(Boolean(meteorMusic))
    };
  }

  async function applyBackupPayload(backup) {
    if (!backup || backup.format !== "pixel-love-cabin-backup" || !backup.state || typeof backup.state !== "object") {
      throw new Error("invalid-backup");
    }
    const normalized = normalizeState(backup.state, makeDefaultState());
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    } catch (error) {
      throw new Error("storage-full");
    }
    if (state.musicPlaying) audio.stopMusic();
    state = normalized;
    state.cinema = false;
    state.musicPlaying = false;

    const media = backup.media && typeof backup.media === "object" ? backup.media : {};
    const recordFile = await restoreMediaRecord(CUSTOM_RECORDING_KEY, media.recordPlayerMusic);
    if (recordFile) {
      customRecordingMeta = { name: recordFile.name, size: recordFile.size, type: recordFile.type };
      audio.setCustomRecording(recordFile, recordFile.name);
    } else {
      customRecordingMeta = null;
      audio.clearCustomRecording();
    }
    await restoreMediaRecord(METEOR_MUSIC_KEY, media.meteorMusic);
    saveState();
    syncEverything();
    updateCounts();
    return {
      wishes: state.wishes.length,
      lovePages: state.loveBook.length,
      photos: state.wallPhotos.filter((photo) => photo?.image).length,
      musicCount: Number(Boolean(recordFile)) + Number(Boolean(media.meteorMusic?.data))
    };
  }

  async function generateShareDefaults() {
    const seed = snapshotState();
    seed.interacted = true;
    const json = JSON.stringify(seed, null, 2)
      .replace(/</g, "\\u003c")
      .replace(/\u2028/g, "\\u2028")
      .replace(/\u2029/g, "\\u2029");
    const media = {};
    const [recordPlayerMusic, meteorMusic] = await Promise.all([
      serializeMediaRecord(CUSTOM_RECORDING_KEY),
      serializeMediaRecord(METEOR_MUSIC_KEY)
    ]);
    if (recordPlayerMusic) media.recordPlayerMusic = recordPlayerMusic;
    if (meteorMusic) media.meteorMusic = meteorMusic;
    const mediaJson = JSON.stringify(Object.keys(media).length ? media : null, null, 2)
      .replace(/</g, "\\u003c")
      .replace(/\u2028/g, "\\u2028")
      .replace(/\u2029/g, "\\u2029");
    const source = [
      "/*",
      " * 像素小屋分享默认记录。",
      " * 新访客第一次打开时会看到这套内容；访客自己的修改仍保存在其本机。",
      " */",
      `window.CABIN_SEED_STATE = ${json};`,
      `window.CABIN_SEED_MEDIA = ${mediaJson};`,
      ""
    ].join("\n");
    downloadTextFile("site-defaults.js", source, "text/javascript;charset=utf-8");
    return {
      bytes: new Blob([source]).size,
      musicCount: Number(Boolean(recordPlayerMusic)) + Number(Boolean(meteorMusic))
    };
  }

  /* =========================================================
     通用反馈
     ========================================================= */

  function showToast(message, duration = 2600) {
    if (!els.toastRegion || !message) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    els.toastRegion.appendChild(toast);
    while (els.toastRegion.children.length > 3) els.toastRegion.firstElementChild.remove();
    window.setTimeout(() => {
      toast.classList.add("is-leaving");
      window.setTimeout(() => toast.remove(), 230);
    }, duration);
  }

  function showSpeech(text, target = "table", duration = 2900) {
    if (!els.speechBubble || !els.speechText) return;
    window.clearTimeout(speechTimer);
    els.speechText.textContent = text;
    els.speechBubble.className = `speech-bubble at-${target}`;
    void els.speechBubble.offsetWidth;
    els.speechBubble.classList.add("is-visible");
    speechTimer = window.setTimeout(() => els.speechBubble.classList.remove("is-visible"), duration);
  }

  function markInteracted() {
    els.body.classList.add("has-interacted");
    if (!state.interacted) {
      state.interacted = true;
      saveState();
    }
  }

  function spawnBurst(element, options = {}) {
    if (!els.fxLayer) return;
    const layerRect = els.fxLayer.getBoundingClientRect();
    let x = layerRect.width / 2;
    let y = layerRect.height / 2;
    if (element && typeof element.getBoundingClientRect === "function") {
      const rect = element.getBoundingClientRect();
      x = rect.left - layerRect.left + rect.width / 2;
      y = rect.top - layerRect.top + rect.height * (options.anchorY ?? 0.45);
    }
    if (Number.isFinite(options.x)) x = options.x;
    if (Number.isFinite(options.y)) y = options.y;
    const symbols = options.symbols || ["♥", "◆", "✦"];
    const colors = options.colors || PARTICLE_COLORS;
    const count = options.count || 8;
    const minSize = options.minSize || 14;
    const maxSize = options.maxSize || 25;
    const range = options.range || 90;

    for (let index = 0; index < count; index += 1) {
      const particle = document.createElement("span");
      const angle = (-Math.PI / 2) + (Math.random() - 0.5) * Math.PI * 1.55;
      const distance = range * (0.48 + Math.random() * 0.75);
      const driftX = Math.cos(angle) * distance + (Math.random() - 0.5) * 32;
      const driftY = Math.sin(angle) * distance - 22 - Math.random() * 28;
      const size = minSize + Math.random() * (maxSize - minSize);
      particle.className = "fx-particle";
      if (["✦", "◆", "·", "❧"].includes(symbols[Math.floor(Math.random() * symbols.length)])) particle.classList.add("is-sparkle");
      particle.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      particle.style.left = `${x + (Math.random() - 0.5) * (options.spreadX || 44)}px`;
      particle.style.top = `${y + (Math.random() - 0.5) * (options.spreadY || 22)}px`;
      particle.style.setProperty("--drift-x", `${driftX.toFixed(1)}px`);
      particle.style.setProperty("--drift-y", `${driftY.toFixed(1)}px`);
      particle.style.setProperty("--rot", `${Math.round((Math.random() - 0.5) * 48)}deg`);
      particle.style.setProperty("--size", `${size.toFixed(1)}px`);
      particle.style.setProperty("--particle-color", colors[Math.floor(Math.random() * colors.length)]);
      particle.style.animationDelay = `${index * 0.028}s`;
      els.fxLayer.appendChild(particle);
      window.setTimeout(() => particle.remove(), 1900 + index * 30);
    }
  }

  function pulseClass(element, className, duration = 850) {
    if (!element) return;
    element.classList.remove(className);
    void element.getBoundingClientRect();
    element.classList.add(className);
    window.clearTimeout(element._pulseTimer);
    element._pulseTimer = window.setTimeout(() => element.classList.remove(className), duration);
  }

  function bindPress(element, handler) {
    if (!element) return;
    element.addEventListener("click", handler);
    const nativeButton = ["button", "a"].includes(element.tagName.toLowerCase());
    if (!nativeButton) {
      element.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          if (!event.repeat) handler(event);
        }
      });
    }
    element.addEventListener("pointerdown", () => element.classList.add("is-pressed"));
    ["pointerup", "pointercancel", "pointerleave"].forEach((eventName) => {
      element.addEventListener(eventName, () => element.classList.remove("is-pressed"));
    });
  }

  /* =========================================================
     状态同步
     ========================================================= */

  function getTogetherDays() {
    // 喜欢天数固定展示，不随系统日期或纪念日设置变化。
    return 1097;
  }

  function updateIdentity() {
    const { her, from } = state.names;
    els.brandTitle.textContent = `给 ${her} 的小屋`;
    els.brandSub.textContent = `FROM ${from} · WITH LOVE`;
    if (els.welcomeNoteTo) els.welcomeNoteTo.textContent = her;
    if (els.welcomeNoteFrom) els.welcomeNoteFrom.textContent = from;
    document.title = `给${her}的像素小屋`;
  }

  function updateCounts() {
    const days = String(getTogetherDays());
    els.daysCount.textContent = days;
    if (els.mobileDaysCount) els.mobileDaysCount.textContent = days;
    els.hamsterCountLabel.textContent = `仓鼠 · ${state.hamsterPets} 次`;
    if (els.mobileHamsterTag) els.mobileHamsterTag.textContent = `嘬嘬 · ${state.hamsterPets} 次呼噜`;
    els.galleryCountLabel.textContent = `${BUILTIN_MEMORIES.length + state.memories.length} 张回忆`;
    const total = state.wishes.length;
    const done = state.wishes.filter((wish) => wish.done).length;
    els.wishCountLabel.textContent = total ? `${done}/${total} 已实现` : "一起实现的事";
    updateSecretUI();
  }

  function getFoundSecretCount() {
    return SECRET_ORDER.filter((id) => Boolean(state.secrets?.[id])).length;
  }

  function updateSecretUI() {
    if (!els.secretCount || !els.secretChip) return;
    const found = getFoundSecretCount();
    els.secretCount.textContent = String(found);
    els.secretChip.classList.toggle("has-all", found === SECRET_ORDER.length);
    els.secretChip.setAttribute("aria-label", `打开像素彩蛋收集册，已发现 ${found} / ${SECRET_ORDER.length}`);
    SECRET_ORDER.forEach((id) => {
      els.body.classList.toggle(`secret-found-${id}`, Boolean(state.secrets?.[id]));
    });
  }

  function discoverSecret(id, options = {}) {
    if (!SECRET_META[id] || !state.secrets) return false;
    if (state.secrets[id]) {
      updateSecretUI();
      return false;
    }
    const { silent = false } = options;
    state.secrets[id] = true;
    saveState();
    updateSecretUI();
    pulseClass(els.secretChip, "is-pinging", 720);
    if (!silent) {
      const found = getFoundSecretCount();
      spawnBurst(els.secretChip, {
        count: 10,
        symbols: ["◆", "✦", "♥"],
        colors: ["#ffd166", "#ff7f9e", "#72d6b5", "#fff5df"],
        range: 82,
        minSize: 12,
        maxSize: 20
      });
      showToast(`发现新彩蛋 ${found}/${SECRET_ORDER.length} · ${SECRET_META[id].foundTitle}`, 3300);
    }
    return true;
  }

  function syncLamp() {
    els.body.classList.toggle("lamp-on", Boolean(state.lampOn));
    els.lampBtn.setAttribute("aria-pressed", String(Boolean(state.lampOn)));
    els.lampBtnLabel.textContent = state.lampOn ? "关掉吊灯" : "打开吊灯";
  }

  function syncSoundUI() {
    const enabled = state.sound !== false;
    els.body.classList.toggle("is-muted", !enabled);
    els.soundToggle.setAttribute("aria-pressed", String(enabled));
    els.soundToggle.setAttribute("aria-label", enabled ? "关闭声音" : "打开声音");
    els.soundToggle.title = enabled ? "声音已开启" : "声音已关闭";
    audio.setMuted(!enabled);
  }

  function syncMusicUI() {
    const playing = Boolean(state.musicPlaying);
    els.body.classList.toggle("is-playing", playing);
    els.recordBtn.setAttribute("aria-pressed", String(playing));
    els.recordBtnLabel.textContent = playing ? "暂停唱片" : "放张唱片";
  }

  function syncCinemaUI() {
    const open = Boolean(state.cinema);
    els.body.classList.toggle("cinema-on", open);
    els.cinemaBtn.setAttribute("aria-pressed", String(open));
    els.cinemaBtnLabel.textContent = open ? "收起幕布" : "电影之夜";
    els.cinemaControls.setAttribute("aria-hidden", String(!open));
    els.projectorScreen.setAttribute("aria-hidden", String(!open));
    els.body.dataset.film = String(state.film + 1);
    els.filmCaption.textContent = `《${FILMS[state.film].title}》`;
  }

  function applyMood(mood, options = {}) {
    const nextMood = MOODS[mood] ? mood : "sunset";
    const meta = MOODS[nextMood];
    const { announce = true, autoLamp = true } = options;
    state.mood = nextMood;
    els.body.dataset.mood = nextMood;
    els.windowGroup.setAttribute(
      "aria-label",
      nextMood === "meteor"
        ? "流星窗：点击跳进整片流星雨里许愿"
        : "嵌在左墙上的厚框窗户：点击切换下一个时段"
    );
    els.moodButtons.forEach((button) => {
      const active = button.dataset.mood === nextMood;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    els.sceneCaptionIcon.textContent = meta.symbol;
    els.sceneMoodLabel.textContent = meta.label;
    els.sceneMoodHint.textContent = meta.hint;
    if (els.mobileNoteTitle) els.mobileNoteTitle.textContent = meta.noteTitle;
    if (els.mobileNoteText) els.mobileNoteText.textContent = meta.noteText;
    if (els.mobileMoodTag) els.mobileMoodTag.textContent = meta.label;
    if (autoLamp) {
      state.lampOn = nextMood !== "day";
      syncLamp();
    }
    if (announce) {
      saveState();
      markInteracted();
      audio.chime("sparkle");
      spawnBurst(els.windowGroup, {
        count: 9,
        symbols: nextMood === "rain" ? ["·", "◆", "♡"] : ["◆", "♥", "✦"],
        colors: nextMood === "night" ? ["#fff0ba", "#c8d0ff", "#ffd27d"] : PARTICLE_COLORS,
        range: 74,
        minSize: 10,
        maxSize: 21
      });
      showToast(`切换到「${meta.label}」 · ${meta.hint}`);
    }
  }

  function cycleMood(step = 1) {
    const order = MOODS.day.order;
    const current = Math.max(0, order.indexOf(state.mood));
    applyMood(order[(current + step + order.length) % order.length]);
  }

  function enterMeteorWish() {
    if (meteorJumping) return;
    meteorJumping = true;
    saveState();
    markInteracted();
    audio.chime("film");
    spawnBurst(els.windowGroup, {
      count: 18,
      symbols: ["✦", "◆", "♥", "·"],
      colors: ["#fff0b4", "#b8d4ff", "#ff8fa5", "#ffffff"],
      range: 128,
      anchorY: 0.45,
      spreadX: 80
    });
    showSpeech("抓稳啦，要跳进流星雨里了！", "window", 900);
    els.body.classList.add("jump-to-meteor");
    window.setTimeout(() => {
      window.location.href = "meteor-wish.html";
    }, 620);
  }

  function handleWindowClick() {
    if (state.mood === "meteor") {
      enterMeteorWish();
      return;
    }
    cycleMood(1);
  }

  function toggleLamp() {
    state.lampOn = !state.lampOn;
    syncLamp();
    saveState();
    markInteracted();
    audio.chime("toggle");
    if (state.lampOn) {
      showSpeech("吊灯亮起，像素格子里都装满了暖光。", "lamp", 2400);
      spawnBurst(els.lampGroup, {
        count: 9,
        symbols: ["◆", "✦", "♥"],
        colors: ["#ffe194", "#fff5ce", "#ff9f79"],
        range: 86
      });
      showToast("像素吊灯打开，小屋一下子暖了起来");
    } else {
      showSpeech("吊灯关掉啦，留给月光一点出场位置。", "lamp", 2400);
      spawnBurst(els.lampGroup, {
        count: 5,
        symbols: ["·", "◇"],
        colors: ["#c4bfe4", "#fff5ce"],
        range: 48,
        minSize: 9,
        maxSize: 15
      });
      showToast("像素吊灯关上了，窗外的天色更清楚");
    }
  }

  function toggleSound() {
    const enable = state.sound === false;
    if (!enable && state.musicPlaying) toggleMusic(false, { silent: true });
    state.sound = enable;
    syncSoundUI();
    saveState();
    markInteracted();
    if (enable) {
      audio.ensure();
      audio.chime("toggle");
      showToast("声音打开啦，8-bit 小屋开始唱歌");
    } else {
      showToast("已安静下来，小屋进入静音模式");
    }
  }

  /* =========================================================
     音乐、电影与房间互动
     ========================================================= */

  function toggleMusic(forceOn = null, options = {}) {
    const turnOn = typeof forceOn === "boolean" ? forceOn : !state.musicPlaying;
    if (turnOn === Boolean(state.musicPlaying)) return;
    if (turnOn) {
      if (state.sound === false) {
        state.sound = true;
        syncSoundUI();
      }
      const usingCustomRecording = audio.hasCustomRecording();
      if (!audio.startMusic()) {
        showToast("这台设备暂时没有可用的音频能力");
        return;
      }
      state.musicPlaying = true;
      syncMusicUI();
      saveState();
      markInteracted();
      if (!options.autoStart) {
        spawnBurst(els.recordPlayer, {
          count: 10,
          symbols: ["♪", "♫", "♥", "◆"],
          colors: ["#ff7f9e", "#ffd166", "#72d6b5", "#fff5df"],
          range: 88
        });
        if (usingCustomRecording) {
          showSpeech("唱针落下，你的专属录音开始转圈啦。", "record", 2600);
          if (!options.silent) showToast(`正在播放你的录音 · ${customRecordingMeta?.name || "我的录音"}`);
        } else {
          showSpeech("唱针落下，8-bit 小夜曲开始转圈。", "record", 2500);
          if (!options.silent) showToast("黑胶唱片开始转了 · 再点一次可以暂停");
        }
      }
    } else {
      audio.stopMusic();
      state.musicPlaying = false;
      syncMusicUI();
      markInteracted();
      if (!options.silent) {
        audio.chime("tap");
        showSpeech("唱片停在了最喜欢的那一句。", "record", 2100);
        showToast("唱片暂停，安静也刚刚好");
      }
    }
  }

  function setFilm(index, options = {}) {
    state.film = ((index % FILMS.length) + FILMS.length) % FILMS.length;
    syncCinemaUI();
    if (!options.skipSave) saveState();
  }

  function toggleCinema(forceOn = null, options = {}) {
    const open = typeof forceOn === "boolean" ? forceOn : !state.cinema;
    if (open === Boolean(state.cinema)) return;
    if (open) {
      if (!options.keepFilm) state.film = 0;
      state.cinema = true;
      syncCinemaUI();
      saveState();
      markInteracted();
      audio.chime("film");
      spawnBurst(els.projectorScreen, {
        count: 10,
        symbols: ["◆", "✦", "♥", "·"],
        colors: ["#ffe39a", "#ffbfd1", "#fff9ec"],
        range: 96,
        anchorY: 0.28,
        spreadX: 140
      });
      showToast(`《${FILMS[state.film].title}》开演 · 点幕布可以换下一部`, 3200);
    } else {
      state.cinema = false;
      syncCinemaUI();
      markInteracted();
      audio.chime("tap");
      showToast("幕布收起来了，晚安字幕还没打完");
    }
  }

  function switchFilm(delta) {
    if (!state.cinema) return;
    setFilm(state.film + delta);
    markInteracted();
    audio.chime("film");
    spawnBurst(els.projectorScreen, {
      count: 8,
      symbols: ["◆", "✦", "·"],
      colors: ["#ffe39a", "#ffbfd1", "#fff9ec"],
      range: 82,
      anchorY: 0.3,
      spreadX: 130
    });
    showToast(`正在放映《${FILMS[state.film].title}》 · ${FILMS[state.film].quote}`, 3200);
  }

  function reactBed() {
    const lines = [
      "被子已经晒得暖乎乎啦，今晚做个好梦。",
      "枕头往你这边挪了挪：“要不要先躺一会儿？”",
      "辛苦一天的你，值得被好好接住。",
      "如果累了，就躲进被窝里当五分钟小朋友。"
    ];
    const line = lines[reactionCounters.bed % lines.length];
    reactionCounters.bed += 1;
    pulseClass(els.bed, "is-cozy", 820);
    showSpeech(line, "bed", 3200);
    spawnBurst(els.bed, {
      count: 9,
      symbols: ["♥", "◆", "✦"],
      colors: ["#ff7f9e", "#ffd166", "#fff5df", "#b8a6eb"],
      range: 100,
      anchorY: 0.38
    });
    audio.chime("heart");
    markInteracted();
  }

  function reactHamster() {
    state.hamsterPets += 1;
    const lines = [
      "吱吱～团子嘬嘬把腮帮子塞得更鼓了。",
      "嘬嘬踩了两圈跑轮，向你炫耀它的新纪录。",
      "它捧着葵花籽说：今天也要给妈妈留一颗。",
      "你摸了摸嘬嘬的脑袋，它把呼噜声调大了一格。"
    ];
    const line = lines[(state.hamsterPets - 1) % lines.length];
    if (state.hamsterPets % 5 === 0) {
      const isNewSecret = discoverSecret("dance");
      pulseClass(els.hamster, "is-petted", 1200);
      els.hamster.classList.add("is-spinning");
      window.setTimeout(() => els.hamster.classList.remove("is-spinning"), 1550);
      updateCounts();
      saveState();
      markInteracted();
      audio.squeak();
      showSpeech(
        isNewSecret
          ? "彩蛋解锁！嘬嘬踩着跑轮转起圈圈，把小尾巴都转成了爱心。"
          : "嘬嘬又跳起招牌转圈舞：一圈给漂亮妈妈，两圈给最爱的妈妈！",
        "hamster",
        3500
      );
      spawnBurst(els.hamster, {
        count: 18,
        symbols: ["♥", "◆", "✦", "★"],
        colors: ["#ffffff", "#ff7f9e", "#ffd166", "#b8a6eb", "#72d6b5"],
        range: 118,
        anchorY: 0.34
      });
      window.setTimeout(() => audio.chime("heart"), 180);
      return;
    }
    pulseClass(els.hamster, "is-petted", 880);
    updateCounts();
    saveState();
    markInteracted();
    audio.squeak();
    showSpeech(line, "hamster", 2900);
    spawnBurst(els.hamster, {
      count: 9,
      symbols: ["♥", "◆", "·", "♡"],
      colors: ["#ffffff", "#ff7f9e", "#ffd166", "#b8a6eb"],
      range: 82,
      anchorY: 0.36
    });
  }

  function reactDino() {
    const lineIndex = dinoStep % DINO_LINES.length;
    const line = DINO_LINES[lineIndex];
    dinoStep = (lineIndex + 1) % DINO_LINES.length;
    discoverSecret("dino");
    pulseClass(els.dino, "is-talking", 780);
    markInteracted();
    audio.chime(lineIndex === 0 ? "sparkle" : "paper");
    showSpeech(line, "dino", lineIndex === 1 ? 4000 : lineIndex === 2 ? 3700 : 2700);
    spawnBurst(els.dino, {
      count: 9,
      symbols: ["▲", "◆", "♥", "·"],
      colors: ["#6fd39b", "#ffd166", "#b6f1cd", "#fff5df"],
      range: 76,
      anchorY: 0.35
    });
  }

  function clinkCups() {
    const lines = [
      "我们一起微醺吧。",
      "让夜色替我们漏一点真心。",
      "你看我一眼，我就把整颗心都浸在酒里。"
    ];
    const line = lines[reactionCounters.table % lines.length];
    reactionCounters.table += 1;
    pulseClass(els.coffeeTable, "is-clinking", 720);
    showSpeech(line, "table", 3000);
    spawnBurst(els.coffeeTable, {
      count: 8,
      symbols: ["♡", "♥", "◆"],
      colors: ["#fff5df", "#ff7f9e", "#ffd166", "#72d6b5"],
      range: 72,
      anchorY: 0.25
    });
    audio.chime("sparkle");
    markInteracted();
  }

  function inspectTulip() {
    pulseClass(els.bigPlant, "is-shaking", 800);
    spawnBurst(els.bigPlant, {
      count: 10,
      symbols: ["✿", "♥", "◆"],
      colors: ["#e93d59", "#ff7f8c", "#ffd166", "#fff5df"],
      range: 84,
      anchorY: 0.22
    });
    markInteracted();
    openModal("tulip");
  }

  function boilKettle() {
    const lines = [
      "咕嘟咕嘟，水开了。先暖手，再暖胃。",
      "想象一下：热牛奶里飘着三颗小棉花糖。",
      "今晚的饮品由像素小水壶承包啦。"
    ];
    reactionCounters.kettle += 1;
    showSpeech(lines[(reactionCounters.kettle - 1) % lines.length], "kettle", 2800);
    spawnBurst(els.recordPlayer, {
      count: 7,
      symbols: ["◆", "·", "♨"],
      colors: ["#fff5df", "#ffd166", "#ff9f79"],
      range: 58,
      anchorY: 0.1,
      minSize: 10,
      maxSize: 18
    });
    audio.chime("sparkle");
    markInteracted();
    showToast("叮——唱机柜上的热水已经咕嘟冒泡");
  }

  /* =========================================================
     相册
     ========================================================= */

  function formatToday() {
    const now = new Date();
    return `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, "0")}.${String(now.getDate()).padStart(2, "0")}`;
  }

  function formatDateDisplay(value) {
    if (!value) return formatToday();
    const matched = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    return matched ? `${matched[1]}.${matched[2]}.${matched[3]}` : String(value).slice(0, 16);
  }

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith("image/")) {
        reject(new Error("not-image"));
        return;
      }
      if (file.size > 12 * 1024 * 1024) {
        reject(new Error("too-large"));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("read-failed"));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error("decode-failed"));
        image.onload = () => {
          try {
            const maxSide = 900;
            const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
            const width = Math.max(1, Math.round(image.naturalWidth * scale));
            const height = Math.max(1, Math.round(image.naturalHeight * scale));
            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const context = canvas.getContext("2d");
            context.fillStyle = "#fff7e8";
            context.fillRect(0, 0, width, height);
            context.drawImage(image, 0, 0, width, height);
            resolve(canvas.toDataURL("image/jpeg", 0.78));
          } catch (error) {
            reject(error);
          }
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function modalHeader(kicker, title, description) {
    return `
      <header class="modal-head">
        <p class="modal-kicker">${escapeHTML(kicker)}</p>
        <h2 id="modalTitle">${escapeHTML(title)}</h2>
        ${description ? `<p>${escapeHTML(description)}</p>` : ""}
      </header>
    `;
  }

  function renderGallery() {
    const total = BUILTIN_MEMORIES.length + state.memories.length;
    const cards = [...state.memories, ...BUILTIN_MEMORIES].map((memory, index) => {
      const isCustom = !memory.id.startsWith("builtin-");
      const art = memory.art || MEMORY_ARTS[index % MEMORY_ARTS.length];
      const visual = memory.image
        ? `<img src="${escapeHTML(memory.image)}" alt="${escapeHTML(memory.title)}" loading="lazy">`
        : `<div class="memory-art ${escapeHTML(art)}" role="img" aria-label="${escapeHTML(memory.title)}的像素插画"></div>`;
      return `
        <figure class="memory-card">
          <span class="memory-tape" aria-hidden="true"></span>
          <div class="memory-photo">${visual}</div>
          ${isCustom ? `<button class="memory-delete" type="button" data-delete-memory="${escapeHTML(memory.id)}" aria-label="取下这张回忆" title="取下这张回忆">×</button>` : ""}
          <div class="memory-copy">
            <figcaption title="${escapeHTML(memory.title)}">${escapeHTML(memory.title)}</figcaption>
            <div class="memory-meta"><span>${escapeHTML(memory.date || formatToday())}</span><span>${escapeHTML(memory.meta || (isCustom ? "我们的" : "回忆"))}</span></div>
          </div>
        </figure>`;
    }).join("");

    els.modalBody.innerHTML = `
      ${modalHeader("SECRET ALBUM", "把普通日子，存成像素回忆", "这里先放了三张小小故事。也可以上传一张你们的照片，它会缩小后只保存在这台设备里。")}
      <div class="gallery-toolbar">
        <p>相册里现在有 <strong>${total}</strong> 张回忆，慢慢把这个抽屉装满吧。</p>
        <button class="primary-btn" id="addMemoryBtn" type="button">＋ 添一张回忆</button>
      </div>
      <form class="memory-form is-hidden" id="memoryForm" autocomplete="off">
        <label class="form-field">回忆名字<input id="memoryTitle" type="text" maxlength="18" placeholder="例如：第一次一起做饭" required></label>
        <label class="form-field">日期<input id="memoryDate" type="date"></label>
        <label class="form-field upload-field">照片（可选）<input id="memoryImage" type="file" accept="image/*"></label>
        <button class="primary-btn" type="submit">收进相册</button>
      </form>
      <div class="gallery-grid" id="galleryGrid">${cards}</div>
    `;

    const form = $("#memoryForm", els.modalBody);
    const addButton = $("#addMemoryBtn", els.modalBody);
    const titleInput = $("#memoryTitle", els.modalBody);
    const galleryGrid = $("#galleryGrid", els.modalBody);

    addButton.addEventListener("click", () => {
      const willOpen = form.classList.contains("is-hidden");
      form.classList.toggle("is-hidden", !willOpen);
      addButton.textContent = willOpen ? "先不添加" : "＋ 添一张回忆";
      audio.chime("paper");
      if (willOpen) window.setTimeout(() => titleInput.focus(), 40);
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const title = titleInput.value.replace(/[<>]/g, "").trim().slice(0, 18);
      if (!title) {
        titleInput.focus();
        showToast("先给这张回忆起个名字吧");
        return;
      }
      const submitButton = $('button[type="submit"]', form);
      const file = $("#memoryImage", form).files?.[0];
      let image = null;
      if (file) {
        submitButton.disabled = true;
        submitButton.textContent = "正在装进相册…";
        try {
          image = await compressImage(file);
        } catch (error) {
          submitButton.disabled = false;
          submitButton.textContent = "收进相册";
          showToast(error.message === "too-large" ? "照片超过 12MB 啦，换一张小一点的吧" : "这张照片暂时读不出来，换一张试试");
          return;
        }
      }
      const memory = {
        id: `memory-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        title,
        date: formatDateDisplay($("#memoryDate", form).value),
        meta: image ? "我们的照片" : "像素日常",
        art: MEMORY_ARTS[state.memories.length % MEMORY_ARTS.length],
        image,
        createdAt: Date.now()
      };
      state.memories.unshift(memory);
      if (!saveState()) {
        state.memories.shift();
        showToast("本地存储空间不够了，换一张小一点的照片再试试");
        renderGallery();
        return;
      }
      updateCounts();
      renderGallery();
      markInteracted();
      audio.chime("heart");
      showToast("这段回忆已经贴进相册啦");
    });

    galleryGrid.addEventListener("click", (event) => {
      const deleteButton = event.target.closest("[data-delete-memory]");
      if (!deleteButton) return;
      state.memories = state.memories.filter((memory) => memory.id !== deleteButton.dataset.deleteMemory);
      saveState();
      updateCounts();
      renderGallery();
      audio.chime("paper");
      showToast("这张回忆已从相册取下");
    });
  }

  /* =========================================================
     愿望清单
     ========================================================= */

  function renderWishes(focusInput = false) {
    const total = state.wishes.length;
    const done = state.wishes.filter((wish) => wish.done).length;
    const notes = state.wishes.map((wish) => {
      const authorName = wish.authorName || (wish.author === "her" ? state.names.her : state.names.from);
      const color = WISH_COLORS.includes(wish.color) ? wish.color : "sunny";
      return `
        <article class="sticky-note note-${escapeHTML(color)} ${wish.done ? "is-done" : ""}">
          <span class="note-pin" aria-hidden="true"></span>
          <p>${escapeHTML(wish.text)}</p>
          <div class="note-footer">
            <span class="note-by">—— ${escapeHTML(authorName)}</span>
            <span class="note-actions">
              <button class="note-btn ${wish.done ? "is-done" : ""}" type="button" data-wish-done="${escapeHTML(wish.id)}" aria-label="${wish.done ? "标记为未实现" : "标记为已实现"}" title="${wish.done ? "取消实现" : "已经实现啦"}">✓</button>
              <button class="note-btn is-remove" type="button" data-wish-remove="${escapeHTML(wish.id)}" aria-label="取下这张便签" title="取下便签">×</button>
            </span>
          </div>
        </article>`;
    }).join("");

    els.modalBody.innerHTML = `
      ${modalHeader("WISH LIST", "想一起做的事，都贴在这里", "不用等到特别的日子。把愿望写下来，就已经向它偷偷走近了一步。")}
      <div class="wish-stats">
        <span class="wish-stat">共 <strong>${total}</strong> 个愿望</span>
        <span class="wish-stat">已经实现 <strong>${done}</strong> 个</span>
        <span class="wish-stat">还差 <strong>${Math.max(0, total - done)}</strong> 个</span>
      </div>
      <form class="wish-form" id="wishForm" autocomplete="off">
        <label class="form-field">写下一个小愿望<input id="wishText" type="text" maxlength="60" placeholder="例如：周末一起去逛花市" required></label>
        <label class="form-field">是谁写的<select id="wishAuthor" aria-label="选择写下愿望的人"><option value="her">${escapeHTML(state.names.her)}</option><option value="from">${escapeHTML(state.names.from)}</option></select></label>
        <button class="primary-btn" type="submit">贴上去</button>
      </form>
      <div class="wish-board" id="wishBoard">${notes || `<div class="wish-empty">愿望板还空着，写下第一件想一起完成的事吧。</div>`}</div>
    `;

    const form = $("#wishForm", els.modalBody);
    const input = $("#wishText", els.modalBody);
    const board = $("#wishBoard", els.modalBody);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = input.value.replace(/[<>]/g, "").trim().slice(0, 60);
      if (!text) {
        input.focus();
        showToast("先写下一件想一起完成的小事吧");
        return;
      }
      const wish = {
        id: `wish-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        text,
        author: $("#wishAuthor", els.modalBody).value === "from" ? "from" : "her",
        color: WISH_COLORS[state.wishes.length % WISH_COLORS.length],
        done: false
      };
      state.wishes.unshift(wish);
      if (!saveState()) {
        state.wishes.shift();
        showToast("便签暂时没能保存，请稍后再试");
        return;
      }
      updateCounts();
      markInteracted();
      audio.chime("paper");
      renderWishes(true);
      showToast("新的愿望已经贴到小板子上啦");
    });

    board.addEventListener("click", (event) => {
      const doneButton = event.target.closest("[data-wish-done]");
      if (doneButton) {
        const wish = state.wishes.find((item) => item.id === doneButton.dataset.wishDone);
        if (!wish) return;
        wish.done = !wish.done;
        saveState();
        updateCounts();
        renderWishes();
        audio.chime(wish.done ? "heart" : "tap");
        showToast(wish.done ? "又实现一件想一起做的事，真棒" : "没关系，这个愿望重新放回待办里");
        return;
      }
      const removeButton = event.target.closest("[data-wish-remove]");
      if (removeButton) {
        state.wishes = state.wishes.filter((item) => item.id !== removeButton.dataset.wishRemove);
        saveState();
        updateCounts();
        renderWishes();
        audio.chime("paper");
        showToast("便签已经轻轻取下来了");
      }
    });

    if (focusInput) window.setTimeout(() => input.focus(), 20);
  }

  /* =========================================================
     设置
     ========================================================= */

  function renderSettings() {
    els.modalBody.innerHTML = `
      ${modalHeader("PERSONALIZE", "把这间小屋改成她的名字", "改一改称呼和纪念日，门口的名牌、小屋手记和愿望清单会一起更新。")}
      <form class="form-row" id="settingsForm" autocomplete="off">
        <div class="settings-intro">
          <label class="form-field">她的昵称<input id="settingGirl" type="text" maxlength="8" value="${escapeHTML(state.names.her)}" required></label>
          <label class="form-field">你的署名<input id="settingBoy" type="text" maxlength="8" value="${escapeHTML(state.names.from)}" required></label>
        </div>
        <label class="form-field">在一起的第一天<input id="settingDate" type="date" value="${escapeHTML(state.anniversary)}" required></label>
        <section class="recording-panel" aria-label="唱片机音乐设置">
          <div class="recording-info">
            <span class="recording-disc" aria-hidden="true">♫</span>
            <span>
              <strong>唱片机音乐</strong>
              <small id="recordingStatus">${escapeHTML(recordingStatusText())}</small>
            </span>
          </div>
          <div class="recording-actions">
            <button class="recording-upload-btn" id="chooseRecordingBtn" type="button">${customRecordingMeta ? "更换我的录音" : "选择我的录音"}</button>
            <input id="recordingFile" type="file" accept="audio/*,.mp3,.wav,.m4a,.ogg,.aac,.flac" hidden>
            <button class="ghost-btn recording-remove-btn" id="removeRecording" type="button" ${customRecordingMeta ? "" : "disabled"}>恢复内置音乐</button>
          </div>
          <p class="recording-tip">支持 MP3、WAV、M4A、OGG 等浏览器能播放的音频，建议不超过 30MB。录音只保存在本机的 IndexedDB 中，不会上传，也不占用小屋文字存档。</p>
        </section>
        <section class="backup-panel" aria-label="记录备份与分享默认">
          <div class="backup-info">
            <span class="backup-icon" aria-hidden="true">⇄</span>
            <span>
              <strong>备份与迁移记录</strong>
              <small>当前有 ${state.wishes.length} 个愿望、${state.loveBook.length} 页情书、${state.wallPhotos.filter((photo) => photo?.image).length} 张照片墙图片</small>
            </span>
          </div>
          <div class="backup-actions">
            <button class="backup-export-btn" id="exportBackupBtn" type="button">导出备份文件</button>
            <input id="backupFileInput" type="file" accept="application/json,.json" hidden>
            <button class="backup-import-btn" id="importBackupBtn" type="button">导入备份恢复</button>
            <button class="backup-seed-btn" id="createShareSeedBtn" type="button">生成分享默认</button>
          </div>
          <p class="backup-tip">换到新网址时：先在旧网址导出备份，再到新网址导入。恢复好你固定的内容后点击“生成分享默认”，让所有人第一次打开就看到这一版；对方自己的修改仍只保存在对方本机。</p>
          <p class="backup-status" id="backupStatus" role="status" aria-live="polite"></p>
        </section>
        <p class="settings-tip">所有内容只记录在当前浏览器里，不会上传到服务器。清除浏览器站点数据后，像素小屋会恢复成最初的样子。</p>
        <div class="settings-actions">
          <button class="danger-btn" id="resetCabin" type="button">恢复初始小屋</button>
          <div class="right-actions">
            <button class="ghost-btn" id="cancelSettings" type="button">先不改</button>
            <button class="primary-btn" type="submit">保存设置</button>
          </div>
        </div>
      </form>
    `;
    const form = $("#settingsForm", els.modalBody);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const her = sanitizeName($("#settingGirl", form).value, state.names.her);
      const from = sanitizeName($("#settingBoy", form).value, state.names.from);
      const dateValue = $("#settingDate", form).value;
      state.names = { her, from };
      state.anniversary = /^\d{4}-\d{2}-\d{2}$/.test(dateValue) ? dateValue : state.anniversary;
      saveState();
      updateIdentity();
      updateCounts();
      audio.chime("heart");
      closeModal({ silent: true });
      showToast(`小屋更新好啦，祝 ${her} 今天也开心`);
    });
    $("#cancelSettings", form).addEventListener("click", () => closeModal({ silent: true }));
    $("#resetCabin", form).addEventListener("click", () => {
      if (!window.confirm("要恢复成初始小屋吗？昵称、纪念日、愿望便签、自定义回忆、唱片录音和流星配乐都会被清空。")) return;
      resetCabin();
    });

    const recordingFile = $("#recordingFile", form);
    const chooseRecordingBtn = $("#chooseRecordingBtn", form);
    const removeRecordingBtn = $("#removeRecording", form);
    const recordingStatus = $("#recordingStatus", form);

    chooseRecordingBtn.addEventListener("click", () => recordingFile.click());
    recordingFile.addEventListener("change", async () => {
      const file = recordingFile.files?.[0];
      if (!file) return;
      const looksLikeAudio = file.type.startsWith("audio/")
        || /\.(mp3|wav|m4a|ogg|aac|flac)$/i.test(file.name);
      if (!looksLikeAudio) {
        showToast("请选择 MP3、WAV、M4A、OGG 等音频文件");
        recordingFile.value = "";
        return;
      }
      if (file.size > 30 * 1024 * 1024) {
        showToast("录音超过 30MB 啦，请换一段更小的录音");
        recordingFile.value = "";
        return;
      }
      if (state.musicPlaying) toggleMusic(false, { silent: true });
      chooseRecordingBtn.disabled = true;
      removeRecordingBtn.disabled = true;
      chooseRecordingBtn.textContent = "正在保存录音…";
      let stored = true;
      try {
        await saveCustomRecording(file);
      } catch (error) {
        stored = false;
      }
      customRecordingMeta = { name: file.name, size: file.size, type: file.type };
      audio.setCustomRecording(file, file.name);
      chooseRecordingBtn.disabled = false;
      chooseRecordingBtn.textContent = "更换我的录音";
      removeRecordingBtn.disabled = false;
      recordingStatus.textContent = stored
        ? recordingStatusText()
        : `本次会话：${file.name}（浏览器无法持久保存）`;
      recordingFile.value = "";
      audio.chime("heart");
      showToast(stored ? `已设为唱片机音乐：${file.name}` : `录音已载入本次会话 · ${file.name}`);
    });

    removeRecordingBtn.addEventListener("click", async () => {
      if (state.musicPlaying) toggleMusic(false, { silent: true });
      audio.clearCustomRecording();
      customRecordingMeta = null;
      try {
        await removeCustomRecording();
      } catch (error) {
        // 即使 IndexedDB 清理失败，本次会话也已经切回内置音乐。
      }
      chooseRecordingBtn.textContent = "选择我的录音";
      removeRecordingBtn.disabled = true;
      recordingStatus.textContent = recordingStatusText();
      audio.chime("paper");
      showToast("唱片机已恢复内置 8-bit 小夜曲");
    });

    const backupStatus = $("#backupStatus", form);
    const exportBackupBtn = $("#exportBackupBtn", form);
    const importBackupBtn = $("#importBackupBtn", form);
    const backupFileInput = $("#backupFileInput", form);
    const createShareSeedBtn = $("#createShareSeedBtn", form);
    const setBackupStatus = (message, isError = false) => {
      if (!backupStatus) return;
      backupStatus.textContent = message;
      backupStatus.classList.toggle("is-error", Boolean(isError));
    };

    exportBackupBtn.addEventListener("click", async () => {
      exportBackupBtn.disabled = true;
      setBackupStatus("正在整理记录和音乐，请稍等…");
      try {
        const result = await exportCabinBackup();
        const sizeText = formatFileSize(result.bytes);
        setBackupStatus(`备份已导出（${sizeText}，包含 ${result.musicCount} 首自定义音乐）。`);
        showToast("备份文件已导出，可以带去新网址恢复");
        audio.chime("heart");
      } catch (error) {
        setBackupStatus("导出失败，请检查浏览器是否允许下载文件后重试。", true);
      } finally {
        exportBackupBtn.disabled = false;
      }
    });

    importBackupBtn.addEventListener("click", () => backupFileInput.click());
    backupFileInput.addEventListener("change", async () => {
      const file = backupFileInput.files?.[0];
      if (!file) return;
      if (file.size > 80 * 1024 * 1024) {
        setBackupStatus("备份文件超过 80MB，暂时无法导入。", true);
        backupFileInput.value = "";
        return;
      }
      setBackupStatus("正在读取并恢复备份…");
      try {
        const backup = JSON.parse(await file.text());
        if (!backup || backup.format !== "pixel-love-cabin-backup" || !backup.state) {
          throw new Error("invalid-backup");
        }
        if (!window.confirm("导入后会覆盖当前网址里的愿望、情书、照片墙和自定义音乐，确定恢复这份备份吗？")) {
          setBackupStatus("已取消导入，当前记录没有变化。");
          backupFileInput.value = "";
          return;
        }
        const result = await applyBackupPayload(backup);
        closeModal({ silent: true });
        audio.chime("heart");
        showToast(`备份恢复完成：${result.wishes} 个愿望、${result.lovePages} 页情书、${result.photos} 张照片、${result.musicCount} 首音乐`, 4200);
      } catch (error) {
        setBackupStatus(
          error.message === "storage-full"
            ? "本地空间不足，备份里的照片太多，暂时无法恢复。"
            : "这个文件不是有效的小屋备份，或内容已损坏。",
          true
        );
      } finally {
        backupFileInput.value = "";
      }
    });

    createShareSeedBtn.addEventListener("click", async () => {
      createShareSeedBtn.disabled = true;
      setBackupStatus("正在整理固定记录和自定义音乐…");
      try {
        const result = await generateShareDefaults();
        setBackupStatus(`已生成 site-defaults.js（${formatFileSize(result.bytes)}，含 ${result.musicCount} 首音乐）。把它更新到网站后，新访客第一次打开就会使用你现在固定的内容。`);
        showToast("分享默认文件已生成：site-defaults.js", 3600);
        audio.chime("heart");
      } catch (error) {
        setBackupStatus("生成分享默认文件失败，请稍后再试。", true);
      } finally {
        createShareSeedBtn.disabled = false;
      }
    });
  }

  function resetCabin() {
    if (state.musicPlaying) audio.stopMusic();
    audio.clearCustomRecording();
    customRecordingMeta = null;
    removeCustomRecording().catch(() => {});
    deleteMediaRecord(METEOR_MUSIC_KEY).catch(() => {});
    window.clearTimeout(speechTimer);
    els.speechBubble?.classList.remove("is-visible");
    els.fxLayer?.replaceChildren();
    state = makeDefaultState();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      // 本地存储不可用时，本次会话仍会保持重置后的状态。
    }
    saveState();
    syncEverything();
    closeModal({ silent: true });
    showToast("像素小屋已经恢复成最初的样子");
  }

  /* =========================================================
     小彩蛋：可编辑情书、小绿恐龙三句话、红色郁金香、嘬嘬转圈舞
     ========================================================= */

  function renderSecrets() {
    const cards = SECRET_ORDER.map((id, index) => {
      const meta = SECRET_META[id];
      const found = Boolean(state.secrets?.[id]);
      return `
        <article class="secret-card ${found ? "is-found" : "is-locked"}">
          <div class="secret-card-top">
            <span class="secret-card-icon">${escapeHTML(meta.icon)}</span>
            <span class="secret-status">${found ? "已发现" : `彩蛋 0${index + 1}`}</span>
          </div>
          <h3>${escapeHTML(found ? meta.title : "还没有被发现")}</h3>
          <p>${escapeHTML(found ? meta.description : meta.hint)}</p>
          ${found && id !== "dance" ? `<button class="secondary-btn secret-open-btn" type="button" ${id === "dino" ? `data-dino-talk="true"` : `data-open-secret="${id}"`}>${id === "dino" ? "去听它说" : "再打开看看"}</button>` : ""}
          ${found && id === "dance" ? `<span class="secret-unlocked">✦ 隐藏舞步已解锁</span>` : ""}
        </article>
      `;
    }).join("");
    const found = getFoundSecretCount();
    els.modalBody.innerHTML = `
      ${modalHeader("PIXEL SECRETS", "小屋里的 4 个隐藏彩蛋", "它们没有单独摆在底部按钮里，而是悄悄藏在房间里。已经发现的彩蛋可以随时回来重看。")}
      <div class="secrets-progress">
        <span>收集进度</span>
        <div class="secrets-progress-bar" aria-hidden="true"><i style="width:${(found / SECRET_ORDER.length) * 100}%"></i></div>
        <strong>${found} / ${SECRET_ORDER.length}</strong>
      </div>
      <div class="secrets-grid">${cards}</div>
    `;
    $$("[data-open-secret]", els.modalBody).forEach((button) => {
      button.addEventListener("click", () => openModal(button.dataset.openSecret));
    });
    $$("[data-dino-talk]", els.modalBody).forEach((button) => {
      button.addEventListener("click", () => {
        closeModal({ silent: true });
        window.setTimeout(() => reactDino(), 240);
      });
    });
  }

  function hydrateLoveText(value) {
    return String(value ?? "")
      .replace(/\{\{her\}\}/g, state.names.her)
      .replace(/\{\{from\}\}/g, state.names.from);
  }

  function renderLoveBook(requestedPage = loveBookPage) {
    if (!Array.isArray(state.loveBook) || !state.loveBook.length) {
      state.loveBook = makeDefaultLovePages();
    }
    const pages = state.loveBook;
    loveBookPage = Math.max(0, Math.min(Number(requestedPage) || 0, pages.length - 1));
    const current = loveBookPage;
    const total = pages.length;
    const { her } = state.names;
    const page = pages[current];
    const title = hydrateLoveText(page.title);
    const content = hydrateLoveText(page.content);
    const tabs = pages.map((item, index) => `
      <button class="lovebook-tab ${index === current ? "is-active" : ""}" type="button" role="tab" aria-selected="${index === current}" data-love-page="${index}">
        <span class="lovebook-tab-no">0${index + 1}</span>
        <span class="lovebook-tab-title">${escapeHTML(hydrateLoveText(item.title) || "未命名的一页")}</span>
      </button>
    `).join("");

    els.modalBody.innerHTML = `
      ${modalHeader("EDITABLE LOVE BOOK", `写给${her}的像素情书`)}
      <div class="lovebook">
        <aside class="lovebook-side">
          <div class="lovebook-cover">
            <span class="lovebook-cover-heart" aria-hidden="true">♥</span>
            <small>OUR LOVE LETTER</small>
            <strong>TO ${escapeHTML(her)}</strong>
            <span>${total} EDITABLE PAGES</span>
          </div>
          <div class="lovebook-tabs" role="tablist" aria-label="情书页面">${tabs}</div>
          <p class="lovebook-side-tip">✎ 点击页码翻页<br>修改内容会自动保存在本机</p>
        </aside>
        <section class="lovebook-page" aria-label="情书第 ${current + 1} 页">
          <div class="lovebook-page-top">
            <span>PAGE 0${current + 1} / 0${total}</span>
            <span class="lovebook-doodle" aria-hidden="true">♥</span>
          </div>
          <label class="lovebook-title-field">
            <span>这一页的标题</span>
            <input id="loveBookTitle" type="text" maxlength="22" value="${escapeHTML(title)}" placeholder="给这一页起个名字">
          </label>
          <label class="lovebook-content-field">
            <span>写给${escapeHTML(her)}的话</span>
            <textarea id="loveBookContent" maxlength="600" placeholder="把想说的话写在这里…">${escapeHTML(content)}</textarea>
          </label>
          <div class="lovebook-page-bottom">
            <span class="lovebook-status" id="loveBookStatus">已自动保存到本机</span>
            <span class="lovebook-page-count">第 <strong>${current + 1}</strong> / ${total} 页</span>
          </div>
        </section>
      </div>
      <div class="lovebook-actions">
        <button class="secondary-btn" id="loveBookPrev" type="button" ${current === 0 ? "disabled" : ""}>← 上一页</button>
        <button class="ghost-btn" id="loveBookReset" type="button">恢复这一页原文</button>
        <button class="primary-btn" id="loveBookNext" type="button">${current < total - 1 ? "下一页 →" : "合上情书"}</button>
      </div>
    `;

    const titleInput = $("#loveBookTitle", els.modalBody);
    const contentInput = $("#loveBookContent", els.modalBody);
    const status = $("#loveBookStatus", els.modalBody);
    const activeTabTitle = $(`.lovebook-tab[data-love-page="${current}"] .lovebook-tab-title`, els.modalBody);

    const persistPage = () => {
      pages[current] = {
        title: titleInput.value.slice(0, 22),
        content: contentInput.value.slice(0, 600)
      };
      const saved = saveState();
      status.textContent = saved ? "已自动保存到本机" : "保存失败，请检查浏览器存储";
      status.classList.toggle("is-error", !saved);
      if (activeTabTitle) activeTabTitle.textContent = titleInput.value.trim() || "未命名的一页";
      pulseClass(status, "is-saved", 360);
    };

    titleInput.addEventListener("input", persistPage);
    contentInput.addEventListener("input", persistPage);

    $$("[data-love-page]", els.modalBody).forEach((button) => {
      button.addEventListener("click", () => {
        const target = Number(button.dataset.lovePage);
        if (target === current) return;
        audio.chime("paper");
        renderLoveBook(target);
      });
    });

    $("#loveBookPrev", els.modalBody).addEventListener("click", () => {
      if (current <= 0) return;
      audio.chime("paper");
      renderLoveBook(current - 1);
    });

    $("#loveBookNext", els.modalBody).addEventListener("click", () => {
      if (current < pages.length - 1) {
        audio.chime("paper");
        renderLoveBook(current + 1);
      } else {
        audio.chime("heart");
        closeModal({ silent: true });
        showToast("情书已经好好合上，随时可以回来继续写");
      }
    });

    $("#loveBookReset", els.modalBody).addEventListener("click", () => {
      if (!window.confirm("要恢复这一页的默认原文吗？当前这一页的修改会被覆盖。")) return;
      const defaults = makeDefaultLovePages();
      pages[current] = { ...(defaults[Math.min(current, defaults.length - 1)] || { title: "新的一页", content: "" }) };
      saveState();
      renderLoveBook(current);
      showToast("这一页已经恢复成默认原文");
    });
  }

  function renderTulip() {
    const { her, from } = state.names;
    els.modalBody.innerHTML = `
      ${modalHeader("RED TULIP · 红色郁金香", "红色郁金香的彩蛋语录", "右下角的三朵红色郁金香开得很认真。它们不吵不闹，只把最热烈的一抹红留给这间小屋。")}
      <div class="tulip-quote-card">
        <div class="tulip-quote-art" aria-hidden="true">
          <svg viewBox="0 0 320 150" role="presentation">
            <rect x="18" y="12" width="284" height="126" fill="#f8e7da" stroke="#31264d" stroke-width="4"/>
            <g fill="#f3cfc4" opacity=".55">
              <rect x="34" y="26" width="7" height="7"/><rect x="55" y="42" width="5" height="5"/><rect x="270" y="32" width="7" height="7"/>
              <rect x="250" y="53" width="5" height="5"/><rect x="80" y="122" width="6" height="6"/><rect x="238" y="118" width="5" height="5"/>
            </g>
            <g fill="#4aa474" stroke="#31264d" stroke-width="4">
              <rect x="137" y="68" width="6" height="43"/><rect x="158" y="60" width="6" height="51"/><rect x="180" y="73" width="6" height="38"/>
            </g>
            <g fill="#5fbe88" stroke="#31264d" stroke-width="4">
              <polygon points="140,107 120,92 123,80 137,90 146,107"/>
              <polygon points="161,110 153,82 160,67 167,84 168,110"/>
              <polygon points="181,108 190,86 202,77 203,87 190,98 187,108"/>
            </g>
            <!-- 三朵像素红郁金香 -->
            <g transform="translate(128 38)">
              <rect x="0" y="8" width="8" height="23" fill="#d93654" stroke="#31264d" stroke-width="4"/>
              <rect x="19" y="8" width="8" height="23" fill="#d93654" stroke="#31264d" stroke-width="4"/>
              <rect x="9" y="0" width="10" height="27" fill="#ff6176" stroke="#31264d" stroke-width="4"/>
              <polygon points="1,18 27,18 22,40 6,40" fill="#e93d59" stroke="#31264d" stroke-width="4"/>
              <rect x="6" y="22" width="4" height="12" fill="#ff808d"/>
            </g>
            <g transform="translate(150 26)">
              <rect x="0" y="8" width="8" height="24" fill="#d93654" stroke="#31264d" stroke-width="4"/>
              <rect x="19" y="8" width="8" height="24" fill="#d93654" stroke="#31264d" stroke-width="4"/>
              <rect x="9" y="0" width="10" height="28" fill="#ff6176" stroke="#31264d" stroke-width="4"/>
              <polygon points="1,18 27,18 22,42 6,42" fill="#ed405c" stroke="#31264d" stroke-width="4"/>
              <rect x="6" y="23" width="4" height="13" fill="#ff808d"/>
            </g>
            <g transform="translate(173 44)">
              <rect x="0" y="8" width="8" height="22" fill="#d93654" stroke="#31264d" stroke-width="4"/>
              <rect x="19" y="8" width="8" height="22" fill="#d93654" stroke="#31264d" stroke-width="4"/>
              <rect x="9" y="0" width="10" height="26" fill="#ff6176" stroke="#31264d" stroke-width="4"/>
              <polygon points="1,18 27,18 22,39 6,39" fill="#e93d59" stroke="#31264d" stroke-width="4"/>
              <rect x="6" y="22" width="4" height="11" fill="#ff808d"/>
            </g>
            <!-- 薄荷色花盆 -->
            <polygon points="128,112 193,112 185,145 136,145" fill="#62b899" stroke="#31264d" stroke-width="4"/>
            <rect x="122" y="102" width="77" height="14" fill="#92e4c7" stroke="#31264d" stroke-width="4"/>
            <g fill="#ffd166"><rect x="145" y="122" width="6" height="6"/><rect x="160" y="128" width="6" height="6"/><rect x="173" y="120" width="6" height="6"/></g>
            <g fill="#ff7997">
              <rect x="270" y="86" width="7" height="7"/><rect x="284" y="86" width="7" height="7"/>
              <rect x="266" y="93" width="29" height="7"/><rect x="270" y="100" width="21" height="7"/><rect x="277" y="107" width="7" height="6"/>
            </g>
          </svg>
        </div>
        <blockquote>“爱你这件事，<br>干净却烧的认真。”</blockquote>
        <p class="tulip-quote-source">—— 藏在红色郁金香里的悄悄话</p>
        <div class="tulip-quote-sign">FOR ${escapeHTML(her)} · FROM ${escapeHTML(from)}</div>
      </div>
      <div class="secret-modal-actions">
        <button class="primary-btn" id="closeTulipBtn" type="button">把这句话收进心里</button>
      </div>
    `;
    $("#closeTulipBtn", els.modalBody).addEventListener("click", () => closeModal());
  }

  function renderPhotoWall() {
    const defaults = BUILTIN_MEMORIES.slice(0, 3);
    const cards = defaults.map((fallback, index) => {
      const saved = state.wallPhotos?.[index] || null;
      const pending = wallPendingImages[index];
      const draft = wallDrafts[index];
      const source = pending || saved?.image || "";
      const hasImage = Boolean(source);
      const displayTitle = draft?.title ?? saved?.title ?? fallback.title;
      const displayDate = draft?.date ?? saved?.date ?? "";
      const stateLabel = pending
        ? "已选新照片 · 填写名字后保存"
        : saved?.image
          ? "已保存到房间照片墙"
          : saved
            ? "名字已保存 · 当前为默认插画"
            : "当前为默认像素画";
      return `
        <article class="wall-editor-card ${hasImage ? "has-photo" : ""}" data-wall-card="${index}">
          <div class="wall-editor-preview ${pending ? "has-pending" : ""}">
            ${hasImage
              ? `<img src="${escapeHTML(source)}" alt="照片墙第 ${index + 1} 格：${escapeHTML(displayTitle)}">`
              : `<div class="memory-art ${escapeHTML(fallback.art)}" role="img" aria-label="${escapeHTML(fallback.title)}默认插画"></div>`}
            <span class="wall-slot-no">0${index + 1}</span>
            <span class="wall-slot-state" data-wall-state="${index}">${stateLabel}</span>
          </div>
          <div class="wall-editor-fields">
            <label class="form-field">
              照片名字
              <input class="wall-title" type="text" maxlength="24" value="${escapeHTML(displayTitle)}" placeholder="给这张照片起个名字">
            </label>
            <label class="form-field">
              日期
              <input class="wall-date" type="date" value="${escapeHTML(displayDate)}">
            </label>
          </div>
          <div class="wall-slot-actions">
            <button class="secondary-btn wall-choose-btn" type="button" data-wall-choose="${index}">${hasImage ? "更换照片" : "插入照片"}</button>
            <input class="wall-file-input" type="file" accept="image/*" hidden data-wall-file="${index}">
            <button class="ghost-btn wall-remove-btn" type="button" data-wall-remove="${index}" ${hasImage || saved ? "" : "disabled"}>取下</button>
          </div>
          <button class="primary-btn wall-save-btn" type="button" data-wall-save="${index}">保存到照片墙</button>
        </article>
      `;
    }).join("");

    els.modalBody.innerHTML = `
      ${modalHeader("OUR PHOTO WALL", "最美的瞬间")}
      <div class="wall-editor-grid">${cards}</div>
      <p class="wall-editor-tip">照片支持 JPG、PNG、WebP 等常见格式，保存前会被压缩到最长边约 900px。照片只保存在这台设备里，不会上传。</p>
      <div class="secret-modal-actions">
        <button class="primary-btn" id="closePhotoWallBtn" type="button">照片挂好了，回房间看看</button>
      </div>
    `;

    $("#closePhotoWallBtn", els.modalBody).addEventListener("click", () => closeModal());

    $$("[data-wall-choose]", els.modalBody).forEach((button) => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.wallChoose);
        $(`[data-wall-file="${index}"]`, els.modalBody)?.click();
      });
    });

    $$("[data-wall-file]", els.modalBody).forEach((fileInput) => {
      fileInput.addEventListener("change", async () => {
        const index = Number(fileInput.dataset.wallFile);
        const file = fileInput.files?.[0];
        if (!file) return;
        const stateNode = $(`[data-wall-state="${index}"]`, els.modalBody);
        if (!file.type.startsWith("image/")) {
          showToast("请选择 JPG、PNG 或 WebP 图片文件");
          fileInput.value = "";
          return;
        }
        if (stateNode) {
          stateNode.textContent = "正在处理照片…";
          stateNode.classList.add("is-busy");
        }
        const card = $(`[data-wall-card="${index}"]`, els.modalBody);
        wallDrafts[index] = {
          title: $(".wall-title", card)?.value ?? "",
          date: $(".wall-date", card)?.value ?? ""
        };
        try {
          const imageData = await compressImage(file);
          wallPendingImages[index] = imageData;
          renderPhotoWall();
          audio.chime("paper");
          showToast("照片已选好，填写照片名字后点击保存即可挂上墙");
        } catch (error) {
          if (stateNode) {
            stateNode.textContent = "读取失败，请换一张照片";
            stateNode.classList.remove("is-busy");
          }
          fileInput.value = "";
          showToast(error.message === "too-large" ? "照片超过 12MB 啦，换一张小一点的吧" : "这张照片暂时读不出来，换一张试试");
        }
      });
    });

    $$("[data-wall-save]", els.modalBody).forEach((button) => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.wallSave);
        const card = $(`[data-wall-card="${index}"]`, els.modalBody);
        const titleInput = $(".wall-title", card);
        const dateInput = $(".wall-date", card);
        const image = wallPendingImages[index] || state.wallPhotos[index]?.image || "";
        const fallback = defaults[index];
        const title = titleInput.value.replace(/[<>]/g, "").trim().slice(0, 24) || fallback.title;
        const date = /^\d{4}-\d{2}-\d{2}$/.test(dateInput.value) ? dateInput.value : "";
        const previous = state.wallPhotos[index];
        state.wallPhotos[index] = { image, title, date };
        if (!saveState()) {
          state.wallPhotos[index] = previous;
          showToast("本地存储空间不足，换一张更小的照片再试试");
          return;
        }
        wallPendingImages[index] = null;
        wallDrafts[index] = null;
        updateWallPhotos();
        markInteracted();
        audio.chime("heart");
        renderPhotoWall();
        showToast(image ? `「${title}」已经挂到照片墙并保存` : `照片名字已保存：${title}`);
      });
    });

    $$("[data-wall-remove]", els.modalBody).forEach((button) => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.wallRemove);
        const previous = state.wallPhotos[index];
        wallPendingImages[index] = null;
        wallDrafts[index] = null;
        state.wallPhotos[index] = null;
        if (!saveState()) {
          state.wallPhotos[index] = previous;
          showToast("本地存储暂时无法修改，请稍后再试");
          return;
        }
        updateWallPhotos();
        renderPhotoWall();
        audio.chime("paper");
        showToast(`第 ${index + 1} 格已恢复默认像素画`);
      });
    });
  }

  /* =========================================================
     弹窗控制
     ========================================================= */

  function openModal(type) {
    const modalTypes = ["gallery", "wishes", "settings", "secrets", "letter", "tulip", "photoWall"];
    if (!modalTypes.includes(type)) return;
    const secretModal = ["letter", "tulip"].includes(type);
    if (!activeModal) lastFocusedElement = document.activeElement;
    activeModal = type;
    els.modalCard.classList.toggle("modal-wide", ["gallery", "wishes", "secrets", "letter", "photoWall"].includes(type));
    if (secretModal) discoverSecret(type);
    if (type === "gallery") renderGallery();
    if (type === "wishes") renderWishes();
    if (type === "settings") renderSettings();
    if (type === "secrets") renderSecrets();
    if (type === "letter") {
      loveBookPage = 0;
      renderLoveBook(0);
    }
    if (type === "tulip") renderTulip();
    if (type === "photoWall") {
      wallPendingImages.fill(null);
      wallDrafts.fill(null);
      renderPhotoWall();
    }
    els.modalRoot.classList.add("is-open");
    els.modalRoot.setAttribute("aria-hidden", "false");
    audio.chime(secretModal || type === "secrets" ? "sparkle" : "paper");
    markInteracted();
    window.requestAnimationFrame(() => els.modalCard.focus({ preventScroll: true }));
  }

  function closeModal(options = {}) {
    if (!activeModal) return;
    const { silent = false } = options;
    activeModal = null;
    els.modalRoot.classList.remove("is-open");
    els.modalRoot.setAttribute("aria-hidden", "true");
    if (!silent) audio.chime("tap");
    window.setTimeout(() => {
      if (!activeModal) els.modalBody.innerHTML = "";
    }, 240);
    const focusTarget = lastFocusedElement;
    if (focusTarget && typeof focusTarget.focus === "function") {
      window.setTimeout(() => {
        if (!activeModal && document.contains(focusTarget)) focusTarget.focus({ preventScroll: true });
      }, 70);
    }
    lastFocusedElement = null;
  }

  function trapModalFocus(event) {
    if (event.key !== "Tab" || !activeModal) return;
    const focusable = $$(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      els.modalCard
    ).filter((element) => element.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* =========================================================
     时钟、构图与初始化
     ========================================================= */

  function updateClock() {
    const now = new Date();
    const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    els.clockTime.textContent = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    els.clockDate.textContent = `${now.getMonth() + 1}月${now.getDate()}日 · ${weekdays[now.getDay()]}`;
  }

  function syncSvgFraming() {
    els.roomSvg.setAttribute("preserveAspectRatio", window.innerWidth <= 820 ? "xMidYMid slice" : "xMidYMid meet");
  }

  function updateWallPhotos() {
    [0, 1, 2].forEach((index) => {
      const image = $(`#wallPhotoImage${index}`, els.roomSvg);
      const photo = state.wallPhotos?.[index];
      if (!image) return;
      if (photo?.image) {
        image.setAttribute("href", photo.image);
        image.setAttribute("opacity", "1");
      } else {
        image.setAttribute("href", "");
        image.setAttribute("opacity", "0");
      }
    });
  }

  function syncEverything() {
    els.setupGirl.value = state.names.her;
    els.setupBoy.value = state.names.from;
    updateIdentity();
    updateCounts();
    applyMood(state.mood, { announce: false, autoLamp: false });
    syncLamp();
    syncSoundUI();
    syncMusicUI();
    syncCinemaUI();
    updateWallPhotos();
    els.body.classList.toggle("has-interacted", Boolean(state.interacted));
    updateClock();
  }

  function syncWelcomeNote() {
    const her = sanitizeName(els.setupGirl.value, "宝宝");
    const from = sanitizeName(els.setupBoy.value, "你的男孩");
    els.welcomeNoteTo.textContent = her;
    els.welcomeNoteFrom.textContent = from;
  }

  function enterCabin(event) {
    event.preventDefault();
    if (entering) return;
    entering = true;
    const her = sanitizeName(els.setupGirl.value, "宝宝");
    const from = sanitizeName(els.setupBoy.value, "你的男孩");
    state.names = { her, from };
    saveState();
    updateIdentity();
    audio.ensure();
    audio.chime("heart");
    // 进入小屋时唱片机自动开播；若已设置自定义录音，优先播放自定义录音。
    toggleMusic(true, { silent: true, autoStart: true });
    els.welcome.classList.add("is-leaving");
    els.app.setAttribute("aria-hidden", "false");
    els.app.classList.add("is-entered");
    window.setTimeout(() => els.welcome.classList.add("is-hidden"), 580);
    window.setTimeout(() => showToast(`欢迎光临，${her} · 这间像素小屋以后只为你亮灯`, 3400), 760);
  }

  function attachEvents() {
    els.welcomeForm.addEventListener("submit", enterCabin);
    els.setupGirl.addEventListener("input", syncWelcomeNote);
    els.setupBoy.addEventListener("input", syncWelcomeNote);
    els.moodButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const mood = button.dataset.mood;
        if (mood === state.mood) {
          audio.chime("tap");
          showToast(`现在就是「${MOODS[mood].label}」 · ${MOODS[mood].hint}`);
          return;
        }
        applyMood(mood);
      });
    });

    els.soundToggle.addEventListener("click", toggleSound);
    els.settingsBtn.addEventListener("click", () => openModal("settings"));
    els.secretChip.addEventListener("click", () => openModal("secrets"));
    els.hotspotTip.addEventListener("click", () => {
      audio.chime("heart");
      spawnBurst(els.stage, { count: 12, symbols: ["♥", "◆", "✦"], range: 145, spreadX: 110 });
      markInteracted();
      showToast("嵌墙窗、吊灯、唱片机、小床、小绿恐龙、茶几、红色郁金香、白色仓鼠嘬嘬都能点；房间里还藏着 4 个彩蛋", 4400);
    });

    bindPress(els.windowGroup, handleWindowClick);
    bindPress(els.lampGroup, toggleLamp);
    bindPress(els.lampBtn, toggleLamp);
    bindPress(els.recordPlayer, () => toggleMusic());
    bindPress(els.recordBtn, () => toggleMusic());
    bindPress(els.cinemaBtn, () => toggleCinema());
    bindPress(els.projectorScreen, () => switchFilm(1));
    bindPress(els.bed, reactBed);
    bindPress(els.hamster, reactHamster);
    bindPress(els.hamsterBtn, reactHamster);
    bindPress(els.letter, () => openModal("letter"));
    bindPress(els.dino, reactDino);
    bindPress(els.coffeeTable, clinkCups);
    bindPress(els.bigPlant, inspectTulip);
    bindPress(els.photoWall, () => openModal("photoWall"));
    els.galleryBtn.addEventListener("click", () => openModal("gallery"));
    els.wishBtn.addEventListener("click", () => openModal("wishes"));

    els.prevFilm.addEventListener("click", (event) => {
      event.stopPropagation();
      switchFilm(-1);
    });
    els.nextFilm.addEventListener("click", (event) => {
      event.stopPropagation();
      switchFilm(1);
    });
    els.closeCinema.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleCinema(false);
    });
    $$("[data-close-modal]").forEach((element) => element.addEventListener("click", () => closeModal()));

    document.addEventListener("keydown", (event) => {
      if (activeModal) {
        if (event.key === "Escape") {
          event.preventDefault();
          closeModal();
          return;
        }
        trapModalFocus(event);
        return;
      }
      if (event.key === "Escape" && state.cinema) {
        event.preventDefault();
        toggleCinema(false);
        return;
      }
      if (!els.app.classList.contains("is-entered")) return;
      const tagName = event.target?.tagName?.toLowerCase();
      if (["input", "textarea", "select"].includes(tagName) || event.ctrlKey || event.metaKey || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === "l") toggleLamp();
      if (key === "m") toggleMusic();
      if (key === "c") toggleCinema();
      if (key === "h") reactHamster();
      if (key === "b") reactBed();
      if (key === "g") openModal("gallery");
      if (key === "w") openModal("wishes");
      if (key === "e") openModal("secrets");
    });
    window.addEventListener("resize", syncSvgFraming, { passive: true });
  }

  async function initCustomRecording() {
    try {
      const saved = await loadCustomRecording();
      if (saved?.blob && typeof saved.blob.size === "number") {
        customRecordingMeta = {
          name: saved.name || "我的录音",
          size: saved.size || saved.blob.size,
          type: saved.type || saved.blob.type || ""
        };
        audio.setCustomRecording(saved.blob, customRecordingMeta.name);
        if (state.musicPlaying) {
          audio.stopMusic();
          audio.startMusic();
          syncMusicUI();
        }
      }
    } catch (error) {
      // 当前浏览器无法使用 IndexedDB 时，自动回退到内置合成音乐。
    }
  }

  async function ensureSeedMediaRecord(key, item) {
    if (!item || (!item.data && !item.url)) return;
    try {
      const existing = await getMediaRecord(key);
      if (existing?.blob && typeof existing.blob.size === "number") return;
    } catch (error) {
      // 本机记录不存在或不可读取时，继续补回固定媒体。
    }
    await restoreMediaRecord(key, item);
  }

  async function applySeedMedia() {
    if (!window.CABIN_SEED_MEDIA || typeof window.CABIN_SEED_MEDIA !== "object") return;
    const media = window.CABIN_SEED_MEDIA;
    await Promise.all([
      ensureSeedMediaRecord(CUSTOM_RECORDING_KEY, media.recordPlayerMusic).catch(() => {}),
      ensureSeedMediaRecord(METEOR_MUSIC_KEY, media.meteorMusic).catch(() => {})
    ]);
  }

  function init() {
    syncEverything();
    syncWelcomeNote();
    syncSvgFraming();
    attachEvents();
    applySeedMedia().catch(() => {}).then(() => initCustomRecording().catch(() => {}));
    updateClock();
    window.setInterval(updateClock, 15000);
    window.setInterval(() => {
      if (els.app.classList.contains("is-entered")) updateCounts();
    }, 60000);
    if (new URLSearchParams(window.location.search).get("return") === "1") {
      window.setTimeout(() => {
        if (!entering) els.welcomeForm.requestSubmit();
      }, 80);
    }
  }

  init();
})();
