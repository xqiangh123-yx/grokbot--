// @ts-nocheck
const BUILTIN_VOICE_IDS = new Set([
  'c_rainbow_lemon','c_rainbow_soda','c_soda_lemon','c_volcano_lemon','c_volcano_rainbow','c_volcano_soda',
  'camp_enter','camp_enter_v2','crit_perfect','intro','intro_v2','math_hint','math_ok','math_overclock','math_prompt',
  'pour_lemon','pour_one','pour_prompt','pour_rainbow','pour_soda','pour_volcano',
  'scenario_empathy','scenario_generic','scenario_jiji','scenario_pipi','scenario_win','scenario_wrong','scenario_xiaochou',
  'shout_done','shout_prompt','smash_boom','smash_boom_jiji','smash_boom_pipi','smash_boom_xiaochou','smash_mid',
  'spawn_jiji','spawn_lion','spawn_pipi','spawn_thunder','spawn_volcano','spawn_xiaochou'
]);

// Embedded 41 Neural Voices + Online TTS (IndexedDB Cache) + Offline Recording & Web Audio Voice FX + Layered SFX Engine
export const AUDIO = (() => {
  let ctx = null;
  let muted = false;
  let currentAudio = null;
  let currentSource = null;
  let currentObjectUrl = null;
  let userGestured = false;
  let lastPlayback = null;

  const TTS_CFG_KEY = 'kuci_3d_v3_tts_cfg';
  const VOICE_FX_KEY = 'kuci_3d_v3_voice_fx';
  const DB_NAME = 'KuciVoiceDB_v3';
  const DB_VER = 1;

  const TTS_PRESETS = {
    openai: {
      provider: 'openai',
      label: 'OpenAI TTS',
      endpoint: 'https://api.openai.com/v1/audio/speech',
      model: 'gpt-4o-mini-tts',
      voice: 'coral',
      voices: ['coral', 'nova', 'alloy', 'shimmer'],
      instructions: '用活泼可爱的卡通动画角色中文语气朗读，适合8岁小朋友'
    },
    elevenlabs: {
      provider: 'elevenlabs',
      label: 'ElevenLabs',
      endpoint: 'https://api.elevenlabs.io/v1/text-to-speech/{voiceId}',
      model: 'eleven_multilingual_v2',
      voice: '21m00Tcm4TlvDq8ikWAM',
      voices: []
    },
    custom: {
      provider: 'custom',
      label: '兼容 OpenAI 代理',
      endpoint: 'https://api.openai.com/v1/audio/speech',
      model: 'gpt-4o-mini-tts',
      voice: 'nova',
      voices: []
    }
  };

  function loadTtsConfig() {
    try {
      const raw = JSON.parse(localStorage.getItem(TTS_CFG_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        const p = TTS_PRESETS[raw.provider] ? raw.provider : 'openai';
        return {
          provider: p,
          endpoint: typeof raw.endpoint === 'string' && raw.endpoint.trim() ? raw.endpoint.trim() : TTS_PRESETS[p].endpoint,
          apiKey: typeof raw.apiKey === 'string' ? raw.apiKey : '',
          model: typeof raw.model === 'string' && raw.model.trim() ? raw.model.trim() : TTS_PRESETS[p].model,
          voice: typeof raw.voice === 'string' && raw.voice.trim() ? raw.voice.trim() : TTS_PRESETS[p].voice,
          instructions: typeof raw.instructions === 'string' ? raw.instructions : TTS_PRESETS.openai.instructions
        };
      }
    } catch {}
    return {
      provider: 'openai',
      endpoint: TTS_PRESETS.openai.endpoint,
      apiKey: '',
      model: TTS_PRESETS.openai.model,
      voice: TTS_PRESETS.openai.voice,
      instructions: TTS_PRESETS.openai.instructions
    };
  }

  let ttsConfig = loadTtsConfig();
  function saveTtsConfig() {
    try { localStorage.setItem(TTS_CFG_KEY, JSON.stringify(ttsConfig)); } catch {}
  }

  let voiceFx = (() => {
    try {
      const v = localStorage.getItem(VOICE_FX_KEY);
      if (v === 'normal' || v === 'monster' || v === 'robot') return v;
    } catch {}
    return 'monster';
  })();

  function setVoiceFx(mode) {
    if (mode !== 'normal' && mode !== 'monster' && mode !== 'robot') return;
    voiceFx = mode;
    try { localStorage.setItem(VOICE_FX_KEY, voiceFx); } catch {}
  }
  function getVoiceFx() { return voiceFx; }

  // === IndexedDB Storage (with safe memory fallback) ===
  const memTts = new Map();
  const memRec = new Map();
  let dbPromise = null;

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      if (typeof indexedDB === 'undefined') { resolve(null); return; }
      try {
        const req = indexedDB.open(DB_NAME, DB_VER);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains('tts_cache')) {
            db.createObjectStore('tts_cache', { keyPath: 'key' });
          }
          if (!db.objectStoreNames.contains('word_recordings')) {
            db.createObjectStore('word_recordings', { keyPath: 'wordId' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    return dbPromise;
  }

  async function idbGet(storeName, key) {
    const db = await openDb();
    if (!db) return (storeName === 'tts_cache' ? memTts : memRec).get(key) || null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch { resolve(null); }
    });
  }

  async function idbPut(storeName, record) {
    const db = await openDb();
    if (!db) {
      const k = storeName === 'tts_cache' ? record.key : record.wordId;
      (storeName === 'tts_cache' ? memTts : memRec).set(k, record);
      return true;
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).put(record);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch { resolve(false); }
    });
  }

  async function idbDelete(storeName, key) {
    const db = await openDb();
    if (!db) {
      (storeName === 'tts_cache' ? memTts : memRec).delete(key);
      return true;
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).delete(key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch { resolve(false); }
    });
  }

  async function idbClear(storeName) {
    const db = await openDb();
    if (!db) {
      (storeName === 'tts_cache' ? memTts : memRec).clear();
      return true;
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).clear();
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch { resolve(false); }
    });
  }

  async function idbKeys(storeName) {
    const db = await openDb();
    if (!db) return Array.from((storeName === 'tts_cache' ? memTts : memRec).keys());
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).getAllKeys();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve([]);
      } catch { resolve([]); }
    });
  }

  // === Core Audio Context & Stop helpers ===
  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    userGestured = true;
    return ctx;
  }

  function stopCurrentVoice() {
    if (currentAudio) {
      try { currentAudio.pause(); currentAudio.currentTime = 0; } catch {}
      currentAudio = null;
    }
    if (currentObjectUrl) {
      try { URL.revokeObjectURL(currentObjectUrl); } catch {}
      currentObjectUrl = null;
    }
    if (currentSource) {
      try { currentSource.stop(); } catch {}
      currentSource = null;
    }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch {}
  }

  function setMuted(v) {
    muted = !!v;
    if (muted) stopCurrentVoice();
  }
  function isMuted() { return muted; }

  function haptic(pattern) {
    if (!userGestured || muted) return;
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch {}
  }

  function speakFallback(text) {
    if (muted || !text) return;
    lastPlayback = { source: 'speech_fallback', text, at: Date.now() };
    try {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN';
      u.rate = 1.06;
      u.pitch = 1.18;
      window.speechSynthesis.speak(u);
    } catch {}
  }

  function playBuiltinVoice(id) {
    if (muted) return false;
    if (!id || !BUILTIN_VOICE_IDS.has(id)) return false;
    stopCurrentVoice();
    lastPlayback = { source: 'builtin', key: id, at: Date.now() };
    try {
      const a = new Audio('./voices/' + id + '.mp3');
      a.volume = 0.95;
      currentAudio = a;
      const p = a.play();
      if (p && p.catch) p.catch(() => {});
      return true;
    } catch { return false; }
  }

  function playRawBlobOrBuffer(buffer, mimeType = 'audio/mpeg', playbackRate = 1.0) {
    if (muted || !buffer) return false;
    stopCurrentVoice();
    try {
      const blob = buffer instanceof Blob ? buffer : new Blob([buffer], { type: mimeType || 'audio/mpeg' });
      const url = URL.createObjectURL(blob);
      currentObjectUrl = url;
      const a = new Audio(url);
      a.volume = 0.98;
      try { a.playbackRate = playbackRate; } catch {}
      a.onended = () => {
        if (currentObjectUrl === url) {
          try { URL.revokeObjectURL(url); } catch {}
          currentObjectUrl = null;
        }
      };
      currentAudio = a;
      const p = a.play();
      if (p && p.catch) p.catch(() => {});
      return true;
    } catch { return false; }
  }

  // === Web Audio Real-time Voice FX Playback (Normal / Monster / Robot) ===
  async function playBufferWithFx(arrayBuffer, mimeType, fxMode) {
    if (muted || !arrayBuffer) return false;
    const fx = fxMode || voiceFx || 'normal';
    const c = ensureCtx();
    if (!c) return playRawBlobOrBuffer(arrayBuffer, mimeType, fx === 'monster' ? 1.28 : 1.0);

    try {
      const copy = arrayBuffer.slice ? arrayBuffer.slice(0) : arrayBuffer;
      const audioBuf = await c.decodeAudioData(copy);
      stopCurrentVoice();
      const src = c.createBufferSource();
      src.buffer = audioBuf;
      currentSource = src;

      const outGain = c.createGain();
      outGain.gain.value = 1.05;
      outGain.connect(c.destination);

      if (fx === 'monster') {
        // High-pitched playful anime monster: 1.28x + crisp high-shelf boost
        src.playbackRate.value = 1.28;
        const hiShelf = c.createBiquadFilter();
        hiShelf.type = 'highshelf';
        hiShelf.frequency.value = 1800;
        hiShelf.gain.value = 6.5;

        const presence = c.createBiquadFilter();
        presence.type = 'peaking';
        presence.frequency.value = 3200;
        presence.Q.value = 1.2;
        presence.gain.value = 3.0;

        outGain.gain.value = 1.12;
        src.connect(hiShelf);
        hiShelf.connect(presence);
        presence.connect(outGain);
      } else if (fx === 'robot') {
        // Cartoon Robot Doctor: Bandpass + 58Hz Sawtooth Ring/Amplitude Modulation
        src.playbackRate.value = 1.04;
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1150;
        bp.Q.value = 1.35;

        const modGain = c.createGain();
        modGain.gain.value = 0.65;

        const osc = c.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.value = 58;

        const oscDepth = c.createGain();
        oscDepth.gain.value = 0.45;
        osc.connect(oscDepth);
        oscDepth.connect(modGain.gain);

        outGain.gain.value = 1.45;
        src.connect(bp);
        bp.connect(modGain);
        modGain.connect(outGain);

        osc.start();
        src.onended = () => {
          try { osc.stop(); } catch {}
          if (currentSource === src) currentSource = null;
        };
        src.start();
        return true;
      } else {
        // Normal 1.0x original voice
        src.playbackRate.value = 1.0;
        src.connect(outGain);
      }

      src.onended = () => { if (currentSource === src) currentSource = null; };
      src.start();
      return true;
    } catch {
      return playRawBlobOrBuffer(arrayBuffer, mimeType, fx === 'monster' ? 1.28 : 1.0);
    }
  }

  // === Online TTS API Synthesis + IndexedDB Caching ===
  function makeTtsCacheKey(text, cfg) {
    const c = cfg || ttsConfig;
    const raw = (c.provider || 'openai') + '|' + (c.voice || '') + '|' + (c.model || '') + '|' + text.trim();
    // Simple deterministic hash + short prefix for fast readable key
    let h = 2166136261;
    for (let i = 0; i < raw.length; i++) {
      h ^= raw.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (c.provider || 'openai') + '_' + (c.voice || 'v') + '_' + (h >>> 0).toString(36) + '_' + raw.length;
  }

  function hasOnlineTtsConfigured(cfg) {
    const c = cfg || ttsConfig;
    return !!(c && c.apiKey && c.apiKey.trim().length > 0 && c.endpoint && c.endpoint.trim().length > 0);
  }

  async function fetchOnlineTtsBuffer(text, cfg) {
    const c = cfg || ttsConfig;
    if (!hasOnlineTtsConfigured(c)) {
      throw new Error('未填写 API Key');
    }
    let url = c.endpoint.trim();
    const headers = { 'Content-Type': 'application/json' };
    let bodyObj;

    if (c.provider === 'elevenlabs') {
      const vid = encodeURIComponent((c.voice || '21m00Tcm4TlvDq8ikWAM').trim());
      if (url.includes('{voiceId}')) url = url.replace('{voiceId}', vid);
      else if (!url.endsWith(vid)) url = url.replace(/\/+$/, '') + '/' + vid;
      headers['xi-api-key'] = c.apiKey.trim();
      headers['Accept'] = 'audio/mpeg';
      bodyObj = {
        text: text,
        model_id: c.model || 'eleven_multilingual_v2',
        voice_settings: { stability: 0.45, similarity_boost: 0.78 }
      };
    } else {
      headers['Authorization'] = 'Bearer ' + c.apiKey.trim();
      bodyObj = {
        model: c.model || 'gpt-4o-mini-tts',
        voice: c.voice || 'coral',
        input: text,
        response_format: 'mp3'
      };
      if (c.provider === 'openai' || (c.model && c.model.includes('gpt-4o-mini-tts'))) {
        bodyObj.instructions = c.instructions || TTS_PRESETS.openai.instructions;
      }
    }

    const resp = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(bodyObj)
    });
    if (!resp.ok) {
      let detail = 'HTTP ' + resp.status;
      try {
        const errTxt = await resp.text();
        if (errTxt) detail += ' ' + errTxt.slice(0, 80);
      } catch {}
      throw new Error(detail);
    }
    const ct = resp.headers.get('content-type') || 'audio/mpeg';
    const buf = await resp.arrayBuffer();
    if (!buf || buf.byteLength < 16) throw new Error('返回音频为空');
    return { buffer: buf, mimeType: ct };
  }

  async function synthesizeOrGetCached(text, cfg) {
    const clean = (text || '').trim();
    if (!clean) return null;
    const c = cfg || ttsConfig;
    const key = makeTtsCacheKey(clean, c);
    const cached = await idbGet('tts_cache', key);
    if (cached && cached.buffer) {
      return { buffer: cached.buffer, mimeType: cached.mimeType || 'audio/mpeg', fromCache: true, key };
    }
    const fresh = await fetchOnlineTtsBuffer(clean, c);
    await idbPut('tts_cache', {
      key,
      text: clean,
      provider: c.provider,
      voice: c.voice,
      mimeType: fresh.mimeType,
      buffer: fresh.buffer,
      createdAt: Date.now()
    });
    return { buffer: fresh.buffer, mimeType: fresh.mimeType, fromCache: false, key };
  }

  // === Word Recordings (IndexedDB + MediaRecorder, max 5s) ===
  let activeRecorder = null;
  let activeStream = null;
  let recTimer = null;
  let recTickInterval = null;

  function isRecording() { return !!(activeRecorder && activeRecorder.state === 'recording'); }

  function cleanupRecHandles() {
    if (recTimer) { clearTimeout(recTimer); recTimer = null; }
    if (recTickInterval) { clearInterval(recTickInterval); recTickInterval = null; }
    if (activeStream) {
      try { activeStream.getTracks().forEach(t => t.stop()); } catch {}
      activeStream = null;
    }
    activeRecorder = null;
  }

  async function startRecording(opts = {}) {
    const maxSec = opts.maxSec || 5;
    if (isRecording()) {
      stopRecording();
      return { ok: false, reason: 'already_recording' };
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      return { ok: false, reason: '当前浏览器不支持录音或需要 HTTPS/本地授权环境' };
    }
    try {
      ensureCtx();
      stopCurrentVoice();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      activeStream = stream;
      let mime = '';
      const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      for (const m of candidates) {
        if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) { mime = m; break; }
      }
      const mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      activeRecorder = mr;
      const chunks = [];
      const startedAt = Date.now();

      mr.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
      mr.onstop = async () => {
        const dur = Math.max(0.2, +((Date.now() - startedAt) / 1000).toFixed(1));
        const finalMime = mr.mimeType || mime || 'audio/webm';
        cleanupRecHandles();
        try {
          const blob = new Blob(chunks, { type: finalMime });
          const buffer = await blob.arrayBuffer();
          if (opts.onComplete) opts.onComplete({ ok: true, buffer, mimeType: finalMime, duration: dur });
        } catch (err) {
          if (opts.onComplete) opts.onComplete({ ok: false, reason: '录音保存失败' });
        }
      };

      mr.start();
      if (opts.onTick) opts.onTick(maxSec);
      recTickInterval = setInterval(() => {
        const left = Math.max(0, +(maxSec - (Date.now() - startedAt) / 1000).toFixed(1));
        if (opts.onTick) opts.onTick(left);
      }, 150);
      recTimer = setTimeout(() => { stopRecording(); }, maxSec * 1000);
      return { ok: true };
    } catch (err) {
      cleanupRecHandles();
      const msg = (err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError'))
        ? '麦克风权限被拒绝，请在浏览器设置中允许麦克风访问'
        : '无法打开麦克风（未检测到录音设备或权限受限）';
      return { ok: false, reason: msg };
    }
  }

  function stopRecording() {
    if (activeRecorder && activeRecorder.state === 'recording') {
      try { activeRecorder.stop(); } catch { cleanupRecHandles(); }
    } else {
      cleanupRecHandles();
    }
  }

  async function saveRecording(wordId, buffer, mimeType, duration) {
    if (!wordId || !buffer) return false;
    return idbPut('word_recordings', {
      wordId,
      buffer,
      mimeType: mimeType || 'audio/webm',
      duration: duration || 1.0,
      updatedAt: Date.now()
    });
  }

  async function getRecording(wordId) {
    if (!wordId) return null;
    return idbGet('word_recordings', wordId);
  }

  async function hasRecording(wordId) {
    const r = await getRecording(wordId);
    return !!(r && r.buffer);
  }

  async function listRecordedWordIds() {
    return idbKeys('word_recordings');
  }

  async function deleteRecording(wordId) {
    return idbDelete('word_recordings', wordId);
  }

  async function playRecording(wordId, fxOverride) {
    if (muted || !wordId) return false;
    const rec = await getRecording(wordId);
    if (!rec || !rec.buffer) return false;
    const fx = fxOverride || voiceFx;
    lastPlayback = { source: 'recording', key: wordId, fx, at: Date.now() };
    return playBufferWithFx(rec.buffer, rec.mimeType, fx);
  }

  // === Unified Priority Playback ===
  // Priority:
  // 1) Parent Word Recording (with current Voice FX) if opts.wordId has recording & !opts.skipRecording
  // 2) IndexedDB Cached / Online Neural TTS (for non-builtin dynamic text, or opts.forceOnline)
  // 3) Built-in 41 zh-CN-YunxiaNeural offline voices
  // 4) Browser speechSynthesis fallback
  async function speak(text, opts = {}) {
    if (muted) return { source: 'muted' };
    const clean = (text || '').trim();

    // Priority 1: Word Recording
    if (opts.wordId && !opts.skipRecording) {
      const ok = await playRecording(opts.wordId, opts.fx);
      if (ok) return { source: 'recording', fx: opts.fx || voiceFx };
    }

    // Priority 2: Online TTS (when non-builtin or forceOnline)
    const hasBuiltin = !!(opts.builtinId && BUILTIN_VOICE_IDS.has(opts.builtinId));
    if (clean && (!hasBuiltin || opts.forceOnline) && hasOnlineTtsConfigured()) {
      try {
        const res = await synthesizeOrGetCached(clean);
        if (res && res.buffer) {
          lastPlayback = { source: res.fromCache ? 'tts_cache' : 'tts_online', key: res.key, text: clean, at: Date.now() };
          await playBufferWithFx(res.buffer, res.mimeType, 'normal');
          return { source: res.fromCache ? 'tts_cache' : 'tts_online', key: res.key };
        }
      } catch {
        // Silent graceful fallback to builtin or speechSynthesis
      }
    }

    // Priority 3: Built-in 41 offline neural voices
    if (hasBuiltin && playBuiltinVoice(opts.builtinId)) {
      return { source: 'builtin', key: opts.builtinId };
    }

    // Priority 4: Browser speechSynthesis fallback
    if (clean) {
      speakFallback(clean);
      return { source: 'speech_fallback' };
    }
    return { source: 'none' };
  }

  function playVoice(id, fallbackText, opts = {}) {
    if (muted) return Promise.resolve({ source: 'muted' });
    return speak(fallbackText || '', Object.assign({}, opts, { builtinId: id || null }));
  }

  async function testTts(sampleText) {
    const txt = sampleText || '哈哈，自定义语音接通啦！';
    if (!hasOnlineTtsConfigured()) {
      return { ok: false, message: '请先填写 API Key 和接口地址' };
    }
    try {
      ensureCtx();
      const res = await synthesizeOrGetCached(txt);
      lastPlayback = { source: res.fromCache ? 'tts_cache' : 'tts_online', key: res.key, text: txt, at: Date.now() };
      await playBufferWithFx(res.buffer, res.mimeType, 'normal');
      return {
        ok: true,
        fromCache: res.fromCache,
        message: res.fromCache ? '✅ 命中本地缓存，零延迟播报成功！' : '✅ 在线语音合成成功，已自动缓存到本机！'
      };
    } catch (err) {
      return { ok: false, message: '❌ 请求失败：' + (err && err.message ? err.message : '网络或密钥错误') };
    }
  }

  async function prewarmWordLines(wordObj) {
    if (!wordObj || wordObj.builtinKey || !hasOnlineTtsConfigured()) return false;
    const lines = [
      '哇呀！' + wordObj.word + '怪闯进来啦！瞄准金色弱点打暴击！',
      '冲动弹幕来啦！' + (wordObj.scenarioText || (wordObj.scene + '，嘴巴差点飙出')) + wordObj.word + '！快用酷词大招拦住它！'
    ];
    for (const ln of lines) {
      try { await synthesizeOrGetCached(ln); } catch {}
    }
    return true;
  }

  // === Layered Web Audio Game SFX ===
  function tone(freq, dur, type = 'square', vol = 0.16, slideTo = null, delay = 0) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(c.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol = 0.18, hipass = 800, delay = 0) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const flt = c.createBiquadFilter();
    flt.type = 'highpass'; flt.frequency.value = hipass;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(flt); flt.connect(g); g.connect(c.destination);
    src.start(t0);
  }

  return {
    unlock: ensureCtx,
    setMuted, isMuted, haptic,
    playVoice, speak, speakFallback, stopCurrentVoice,
    getPresets: () => TTS_PRESETS,
    getTtsConfig: () => Object.assign({}, ttsConfig),
    setTtsConfig(patch) {
      ttsConfig = Object.assign({}, ttsConfig, patch || {});
      saveTtsConfig();
      return Object.assign({}, ttsConfig);
    },
    hasOnlineTtsConfigured,
    getVoiceFx, setVoiceFx,
    getCacheCount: async () => (await idbKeys('tts_cache')).length,
    clearTtsCache: () => idbClear('tts_cache'),
    testTts, prewarmWordLines, synthesizeOrGetCached,
    startRecording, stopRecording, isRecording,
    saveRecording, getRecording, hasRecording, listRecordedWordIds, deleteRecording, playRecording,
    playBufferWithFx,
    getLastPlayback: () => lastPlayback,
    sfxSpawn() {
      tone(220, 0.25, 'sawtooth', 0.16, 55);
      tone(95, 0.3, 'triangle', 0.28, 38, 0.12);
      noise(0.18, 0.22, 300, 0.12);
      haptic([35, 25, 50]);
    },
    sfxSmash(combo) {
      const pitch = 240 * Math.pow(1.08, Math.min(combo, 12));
      tone(130, 0.11, 'triangle', 0.26, 48);
      tone(pitch, 0.12, 'square', 0.14, pitch * 1.45);
      noise(0.09, 0.22, 1100);
      haptic(22);
    },
    sfxShatter() {
      tone(140, 0.35, 'sawtooth', 0.24, 35);
      noise(0.32, 0.28, 600);
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'triangle', 0.15, f * 1.1, 0.08 + i * 0.05));
      haptic([40, 30, 70]);
    },
    sfxPour() {
      noise(0.55, 0.14, 1800);
      for (let i = 0; i < 6; i++) {
        tone(280 + i * 55 + Math.random() * 40, 0.09, 'sine', 0.14, 520 + i * 60, i * 0.08);
      }
      haptic(18);
    },
    sfxMathOk() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.18, null, i * 0.06));
      haptic([25, 20, 40]);
    },
    sfxMathHint() {
      tone(310, 0.12, 'sine', 0.14, 240);
      tone(250, 0.14, 'sine', 0.12, 290, 0.12);
    },
    sfxIgnition() {
      tone(180, 0.5, 'sawtooth', 0.18, 920);
      noise(0.45, 0.28, 450, 0.35);
      tone(90, 0.45, 'triangle', 0.3, 35, 0.35);
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.25, 'triangle', 0.16, null, 0.38 + i * 0.06));
      haptic([40, 20, 60, 20, 90]);
    },
    sfxShoutTick(pct) {
      const f = 320 + pct * 6.5;
      tone(f, 0.09, 'triangle', 0.14, f * 1.18);
      haptic(14);
    },
    sfxVictory() {
      [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) =>
        tone(f, i === 6 ? 0.45 : 0.14, 'triangle', 0.18, null, i * 0.075)
      );
      haptic([35, 20, 35, 20, 80]);
    }
  };
})();
