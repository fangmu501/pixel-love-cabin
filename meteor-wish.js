(() => {
  "use strict";

  const STORAGE_KEY = "girl-pixel-cabin-state-v1";
  const WISH_KEY = "girl-pixel-cabin-meteor-wish";
  const MUSIC_DB_NAME = "girl-pixel-cabin-media";
  const MUSIC_STORE_NAME = "recordings";
  const METEOR_MUSIC_KEY = "meteor-wish-music";
  const canvas = document.getElementById("skyCanvas");
  const ctx = canvas.getContext("2d", { alpha: true, willReadFrequently: true });
  const form = document.getElementById("wishForm");
  const input = document.getElementById("wishInput");
  const errorNode = document.getElementById("wishError");
  const question = document.getElementById("wishQuestion");
  const reveal = document.getElementById("wishReveal");
  const echoWish = document.getElementById("echoWish");
  const againButton = document.getElementById("wishAgain");
  const heartRain = document.getElementById("heartRain");
  const musicAudio = document.getElementById("meteorMusicAudio");
  const musicPlayButton = document.getElementById("meteorMusicPlay");
  const musicChooseButton = document.getElementById("chooseMeteorMusic");
  const musicFileInput = document.getElementById("meteorMusicFile");
  const musicRemoveButton = document.getElementById("removeMeteorMusic");
  const musicStatus = document.getElementById("meteorMusicStatus");

  let width = 0;
  let height = 0;
  let dpr = 1;
  let stars = [];
  let meteors = [];
  let lastTime = performance.now();
  let spawnAccumulator = 0;
  let intensity = 1;
  let heartTimer = null;
  let grandMeteorTimers = [];
  let musicObjectUrl = "";
  let musicName = "";
  let musicSaveToken = 0;
  let musicAutoResume = true;
  let musicAutoStartCleanup = null;

  const rand = (min, max) => min + Math.random() * (max - min);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function readIdentity() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      const her = String(saved?.names?.her || "乖乖").slice(0, 8);
      document.title = `流星许愿夜 · 给${her}的愿望`;
    } catch (error) {
      document.title = "流星许愿夜 · 给乖乖的愿望";
    }
  }

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const starCount = Math.min(210, Math.max(80, Math.floor((width * height) / 7600)));
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: rand(0.7, 2.1),
      phase: rand(0, Math.PI * 2),
      speed: rand(0.75, 2.4),
      color: pick(["255,248,224", "215,225,255", "255,222,164", "238,211,255"])
    }));

    meteors = [];
    const initialCount = reducedMotion ? 8 : 36;
    for (let index = 0; index < initialCount; index += 1) {
      const meteor = createMeteor(false);
      const prewarm = rand(0.1, 1.1);
      meteor.x += meteor.vx * prewarm;
      meteor.y += meteor.vy * prewarm;
      meteor.age = prewarm;
      meteors.push(meteor);
    }
  }

  function createMeteor(grand = false) {
    const angle = grand ? rand(0.84, 0.92) : rand(0.83, 0.99);
    const speed = grand ? rand(760, 940) : rand(430, 760);
    const startX = grand ? width * rand(0.72, 0.96) : width * rand(0.24, 1.12);
    const startY = grand ? height * rand(-0.08, 0.08) : height * rand(-0.25, 0.26);
    const palette = grand
      ? ["255,227,143", "255,184,209", "255,247,218"]
      : ["255,242,184", "190,216,255", "255,197,216", "255,255,246"];
    return {
      x: startX,
      y: startY,
      vx: -Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      speed,
      length: grand ? rand(280, 390) : rand(95, 225),
      width: grand ? rand(3.2, 4.8) : rand(1.2, 2.6),
      life: grand ? rand(1.7, 2.2) : rand(1.45, 2.75),
      age: 0,
      color: pick(palette),
      grand
    };
  }

  function spawnMeteor(grand = false) {
    if (meteors.length > 150 && !grand) return;
    meteors.push(createMeteor(grand));
  }

  function drawStars(time) {
    for (const star of stars) {
      const wave = 0.5 + 0.5 * Math.sin(time * 0.001 * star.speed + star.phase);
      const alpha = 0.28 + wave * 0.68;
      const x = Math.round(star.x);
      const y = Math.round(star.y);
      ctx.fillStyle = `rgba(${star.color},${alpha})`;
      if (star.size > 1.55) {
        const size = Math.round(star.size);
        ctx.fillRect(x - size, y, size * 2 + 1, 1);
        ctx.fillRect(x, y - size, 1, size * 2 + 1);
      } else {
        ctx.fillRect(x, y, 2, 2);
      }
      if (wave > 0.86) {
        ctx.fillStyle = `rgba(${star.color},${(wave - 0.86) * 3.2})`;
        ctx.fillRect(x - 3, y + 1, 7, 1);
        ctx.fillRect(x + 1, y - 3, 1, 7);
      }
    }
  }

  function drawMeteor(meteor) {
    const nx = meteor.vx / meteor.speed;
    const ny = meteor.vy / meteor.speed;
    const launch = Math.min(1, meteor.age / 0.16);
    const fade = Math.min(1, (meteor.life - meteor.age) / 0.42);
    const alpha = Math.max(0, Math.min(launch, fade));
    if (alpha <= 0) return;

    const length = meteor.length * (0.72 + 0.28 * Math.min(1, meteor.age * 2.4));
    const tailX = meteor.x - nx * length;
    const tailY = meteor.y - ny * length;
    const gradient = ctx.createLinearGradient(meteor.x, meteor.y, tailX, tailY);
    gradient.addColorStop(0, `rgba(255,253,236,${alpha})`);
    gradient.addColorStop(0.18, `rgba(${meteor.color},${alpha * 0.92})`);
    gradient.addColorStop(0.58, `rgba(${meteor.color},${alpha * 0.42})`);
    gradient.addColorStop(1, `rgba(${meteor.color},0)`);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    ctx.lineWidth = meteor.width * 3.2;
    ctx.strokeStyle = `rgba(${meteor.color},${alpha * 0.13})`;
    ctx.beginPath();
    ctx.moveTo(meteor.x, meteor.y);
    ctx.lineTo(tailX, tailY);
    ctx.stroke();

    ctx.lineWidth = meteor.width;
    ctx.strokeStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(meteor.x, meteor.y);
    ctx.lineTo(tailX, tailY);
    ctx.stroke();

    const head = Math.max(2, Math.round(meteor.width * 1.35));
    ctx.fillStyle = `rgba(255,253,238,${alpha})`;
    ctx.fillRect(Math.round(meteor.x - head / 2), Math.round(meteor.y - head / 2), head, head);
    if (meteor.grand) {
      ctx.fillStyle = `rgba(255,228,155,${alpha * 0.9})`;
      ctx.fillRect(Math.round(meteor.x - 8), Math.round(meteor.y), 16, 2);
      ctx.fillRect(Math.round(meteor.x), Math.round(meteor.y - 8), 2, 16);
    }
    ctx.restore();
  }

  function render(time) {
    const delta = Math.min(0.05, (time - lastTime) / 1000 || 0.016);
    lastTime = time;
    ctx.clearRect(0, 0, width, height);
    drawStars(time);

    spawnAccumulator += delta;
    const interval = intensity > 1 ? 0.028 : 0.048;
    let cursor = 0;
    while (spawnAccumulator > interval && cursor < 24) {
      spawnAccumulator -= interval;
      cursor += 1;
      spawnMeteor(false);
      if (Math.random() < (intensity > 1 ? 0.4 : 0.32)) spawnMeteor(false);
    }

    for (const meteor of meteors) {
      meteor.age += delta;
      meteor.x += meteor.vx * delta;
      meteor.y += meteor.vy * delta;
      drawMeteor(meteor);
    }
    meteors = meteors.filter((meteor) => (
      meteor.age < meteor.life
      && meteor.x > -460
      && meteor.y < height + 360
    ));

    window.requestAnimationFrame(render);
  }

  function spawnHeart(options = {}) {
    const heart = document.createElement("span");
    const size = options.size ?? rand(17, 43);
    const duration = options.duration ?? rand(4.4, 8.4);
    const delay = options.delay ?? rand(-0.15, 0.55);
    const drift = options.drift ?? rand(-22, 22);
    const rotation = rand(-65, 65);
    const colors = ["#ff7f9e", "#ff9eb5", "#ff5f86", "#ffc0cf", "#ffd166", "#ff89c2", "#ffb3a7"];
    heart.className = "heart-drop";
    heart.textContent = pick(["♥", "♥", "♥", "♡", "❤"]);
    heart.style.left = `${options.left ?? rand(-2, 100)}vw`;
    heart.style.setProperty("--size", `${size.toFixed(1)}px`);
    heart.style.setProperty("--duration", `${duration.toFixed(2)}s`);
    heart.style.setProperty("--delay", `${delay.toFixed(2)}s`);
    heart.style.setProperty("--drift", `${drift.toFixed(1)}vw`);
    heart.style.setProperty("--drift-half", `${(drift * 0.52).toFixed(1)}vw`);
    heart.style.setProperty("--rot", `${rotation.toFixed(0)}deg`);
    heart.style.setProperty("--rot-half", `${(rotation * 0.52).toFixed(0)}deg`);
    heart.style.setProperty("--heart-color", pick(colors));
    heart.addEventListener("animationend", () => heart.remove(), { once: true });
    heartRain.appendChild(heart);
    if (heartRain.childElementCount > 230) {
      heartRain.firstElementChild?.remove();
    }
  }

  function startHeartRain() {
    window.clearInterval(heartTimer);
    heartRain.replaceChildren();
    // 负延迟让爱心一开始就铺满整个屏幕，而不是只从顶部慢慢落下。
    for (let index = 0; index < 74; index += 1) {
      spawnHeart({
        left: rand(-3, 101),
        size: rand(17, 45),
        duration: rand(4.2, 8.8),
        delay: -rand(0.2, 7.4),
        drift: rand(-25, 25)
      });
    }
    heartTimer = window.setInterval(() => {
      spawnHeart();
      if (Math.random() < 0.68) spawnHeart();
    }, 62);
  }

  function stopHeartRain() {
    window.clearInterval(heartTimer);
    heartTimer = null;
    heartRain.replaceChildren();
  }

  function openMusicDB() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) {
        reject(new Error("indexeddb-unavailable"));
        return;
      }
      const request = window.indexedDB.open(MUSIC_DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(MUSIC_STORE_NAME)) {
          db.createObjectStore(MUSIC_STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("indexeddb-open-failed"));
    });
  }

  async function saveMeteorMusic(file) {
    const db = await openMusicDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(MUSIC_STORE_NAME, "readwrite");
      transaction.objectStore(MUSIC_STORE_NAME).put({
        blob: file,
        name: file.name,
        type: file.type,
        size: file.size,
        updatedAt: Date.now()
      }, METEOR_MUSIC_KEY);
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

  async function loadMeteorMusic() {
    const db = await openMusicDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(MUSIC_STORE_NAME, "readonly");
      const request = transaction.objectStore(MUSIC_STORE_NAME).get(METEOR_MUSIC_KEY);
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

  async function deleteMeteorMusic() {
    const db = await openMusicDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(MUSIC_STORE_NAME, "readwrite");
      transaction.objectStore(MUSIC_STORE_NAME).delete(METEOR_MUSIC_KEY);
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

  function formatTrackName(filename) {
    const cleaned = String(filename || "自定义音乐")
      .replace(/^.*[\\/]/, "")
      .replace(/\.[^.]+$/, "")
      .trim();
    return (cleaned || "自定义音乐").slice(0, 34);
  }

  function setMusicStatus(message, isError = false) {
    musicStatus.textContent = message;
    musicStatus.classList.toggle("is-error", Boolean(isError));
  }

  function syncMusicState() {
    const hasTrack = Boolean(musicName && musicAudio.getAttribute("src"));
    const playing = hasTrack && !musicAudio.paused && !musicAudio.ended;
    musicPlayButton.disabled = !hasTrack;
    musicRemoveButton.disabled = !hasTrack;
    musicPlayButton.setAttribute("aria-pressed", String(playing));
    musicPlayButton.setAttribute("aria-label", playing ? "暂停流星夜音乐" : "播放流星夜音乐");
    document.body.classList.toggle("is-music-playing", playing);
  }

  function clearMusicAutoStart() {
    if (musicAutoStartCleanup) musicAutoStartCleanup();
  }

  function armMusicAutoStart() {
    if (!musicName || !musicAudio.paused || !musicAutoResume || musicAutoStartCleanup) return;
    const events = ["pointerdown", "keydown", "touchstart"];
    const kick = () => {
      clearMusicAutoStart();
      if (musicAutoResume && musicName && musicAudio.paused) attemptMusicPlay();
    };
    const cleanup = () => {
      events.forEach((type) => window.removeEventListener(type, kick, true));
      if (musicAutoStartCleanup === cleanup) musicAutoStartCleanup = null;
    };
    events.forEach((type) => window.addEventListener(type, kick, { capture: true, passive: true }));
    musicAutoStartCleanup = cleanup;
  }

  function attemptMusicPlay() {
    if (!musicName) return;
    musicAutoResume = true;
    const promise = musicAudio.play();
    if (promise && typeof promise.catch === "function") {
      promise.catch(() => {
        syncMusicState();
        setMusicStatus(`${musicName} · 点击唱片播放`);
        armMusicAutoStart();
      });
    }
  }

  function setMusicTrack(blob, filename) {
    clearMusicAutoStart();
    if (musicObjectUrl) URL.revokeObjectURL(musicObjectUrl);
    musicObjectUrl = URL.createObjectURL(blob);
    musicName = formatTrackName(filename);
    musicAudio.src = musicObjectUrl;
    musicAudio.loop = true;
    musicAudio.volume = 0.78;
    musicAudio.load();
    syncMusicState();
    setMusicStatus(`${musicName} · 载入中…`);
  }

  async function restoreMeteorMusic() {
    try {
      const record = await loadMeteorMusic();
      if (!record?.blob) return;
      musicAutoResume = true;
      setMusicTrack(record.blob, record.name);
      // 进入流星页立即尝试自动播放；若浏览器拦截，首次点击或按键会无缝接上。
      attemptMusicPlay();
      armMusicAutoStart();
    } catch (error) {
      setMusicStatus("读取不到已保存的配乐，可以重新选择一首", true);
    }
  }

  function handleMusicFile() {
    const file = musicFileInput.files?.[0];
    if (!file) return;
    const looksLikeAudio = file.type.startsWith("audio/")
      || /\.(mp3|wav|m4a|ogg|aac|flac)$/i.test(file.name);
    if (!looksLikeAudio) {
      setMusicStatus("请选择 MP3、WAV、M4A、OGG 等音频文件", true);
      musicFileInput.value = "";
      return;
    }
    if (file.size > 30 * 1024 * 1024) {
      setMusicStatus("音乐超过 30MB 啦，换一首小一点的吧", true);
      musicFileInput.value = "";
      return;
    }
    musicSaveToken += 1;
    const token = musicSaveToken;
    musicAutoResume = true;
    setMusicTrack(file, file.name);
    attemptMusicPlay();
    saveMeteorMusic(file).then(() => {
      if (token !== musicSaveToken) return;
      if (musicAudio.paused) setMusicStatus(`${musicName} · 已保存，点击唱片播放`);
    }).catch(() => {
      if (token !== musicSaveToken) return;
      setMusicStatus(`${musicName} · 本次会话播放，浏览器未能保存`);
    });
    musicFileInput.value = "";
  }

  async function removeMeteorMusic() {
    musicSaveToken += 1;
    clearMusicAutoStart();
    musicAutoResume = false;
    musicAudio.pause();
    musicAudio.removeAttribute("src");
    musicAudio.load();
    if (musicObjectUrl) URL.revokeObjectURL(musicObjectUrl);
    musicObjectUrl = "";
    musicName = "";
    syncMusicState();
    setMusicStatus("已清除流星夜配乐");
    try {
      await deleteMeteorMusic();
    } catch (error) {
      // 即使持久化清理失败，本次页面也已经恢复为无配乐状态。
    }
  }

  function saveWish(text) {
    const wish = { text, at: new Date().toISOString() };
    try {
      localStorage.setItem(WISH_KEY, JSON.stringify(wish));
    } catch (error) {
      // 本地存储不可用时，许愿流程仍会正常完成。
    }
  }

  function submitWish(text) {
    saveWish(text);
    echoWish.textContent = `你刚刚写下的愿望：“${text}”`;
    document.body.classList.remove("is-wishing");
    void document.body.offsetWidth;
    document.body.classList.add("is-wishing");
    question.setAttribute("aria-hidden", "true");
    reveal.setAttribute("aria-hidden", "false");
    input.blur();
    intensity = 2.3;
    spawnMeteor(true);
    grandMeteorTimers.forEach(window.clearTimeout);
    grandMeteorTimers = [
      window.setTimeout(() => spawnMeteor(true), 260),
      window.setTimeout(() => spawnMeteor(true), 540),
      window.setTimeout(() => spawnMeteor(true), 900)
    ];
    startHeartRain();
    window.setTimeout(() => againButton.focus({ preventScroll: true }), 780);
  }

  function resetWish() {
    document.body.classList.remove("is-wishing");
    question.setAttribute("aria-hidden", "false");
    reveal.setAttribute("aria-hidden", "true");
    stopHeartRain();
    intensity = 1;
    grandMeteorTimers.forEach(window.clearTimeout);
    grandMeteorTimers = [];
    input.value = "";
    echoWish.textContent = "";
    errorNode.textContent = "";
    window.setTimeout(() => input.focus({ preventScroll: true }), 260);
  }

  function showError(message) {
    errorNode.textContent = message;
    form.classList.remove("is-shaking");
    void form.offsetWidth;
    form.classList.add("is-shaking");
    input.focus();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const wish = input.value.replace(/\s+/g, " ").trim().slice(0, 60);
    if (!wish) {
      showError("先写下愿望，再把它交给流星吧。");
      return;
    }
    errorNode.textContent = "";
    submitWish(wish);
  });

  input.addEventListener("input", () => {
    if (errorNode.textContent) errorNode.textContent = "";
  });

  musicChooseButton.addEventListener("click", () => musicFileInput.click());
  musicFileInput.addEventListener("change", handleMusicFile);
  musicPlayButton.addEventListener("click", () => {
    if (!musicName) return;
    if (musicAudio.paused) {
      attemptMusicPlay();
    } else {
      musicAutoResume = false;
      clearMusicAutoStart();
      musicAudio.pause();
    }
  });
  musicRemoveButton.addEventListener("click", removeMeteorMusic);
  musicAudio.addEventListener("play", () => {
    syncMusicState();
    if (musicName) setMusicStatus(`正在播放 · ${musicName}`);
  });
  musicAudio.addEventListener("pause", () => {
    syncMusicState();
    if (musicName && !musicAudio.ended) setMusicStatus(`${musicName} · 点击唱片播放`);
  });
  musicAudio.addEventListener("error", () => {
    syncMusicState();
    setMusicStatus("这首歌暂时播放不了，换一首试试", true);
  });
  window.addEventListener("pagehide", (event) => {
    if (event.persisted) return;
    clearMusicAutoStart();
    if (musicObjectUrl) URL.revokeObjectURL(musicObjectUrl);
  });
  againButton.addEventListener("click", resetWish);
  window.addEventListener("resize", resizeCanvas, { passive: true });

  readIdentity();
  restoreMeteorMusic();
  resizeCanvas();
  window.requestAnimationFrame((time) => {
    lastTime = time;
    render(time);
  });
  window.setTimeout(() => input.focus({ preventScroll: true }), 560);
})();
