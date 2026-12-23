export const ALCHEMY_HUD_HTML = `<div id="game-root">
  <canvas id="gl-canvas"></canvas>
  <canvas id="fx-canvas"></canvas>

  <div id="hud">
    <div class="hud-top-stack">
      <div class="hud-top">
        <div class="hud-left">
          <div id="stage-badge" class="comic-pill">🧪 方块炼金屋</div>
          <div id="rank-pill" class="comic-pill rank">🧪 见习炼金师 · 0分</div>
          <div id="combo-pill" class="comic-pill pink" style="display:none;">🔥 连击 x0</div>
        </div>
        <div class="hud-right">
          <button id="home-btn" class="icon-btn" title="回家">🏠</button>
          <button id="parent-book-btn" class="parent-btn" title="家长空间">👨‍👦 家长</button>
          <button id="camp-quick-btn" class="icon-btn" title="我的方块基地">🏕️</button>
          <button id="mute-btn" class="icon-btn" title="声音开关">🔊</button>
        </div>
      </div>

      <div id="hp-wrap">
        <div id="hp-title" class="hp-title">「屁屁」怪 闯进来了！</div>
        <div class="hp-bar-outer">
          <div id="hp-fill" class="hp-bar-fill"></div>
          <div class="hp-bar-gloss"></div>
        </div>
        <div id="weak-pill">🎯 金色弱点亮起！快戳打暴击 x2！</div>
      </div>

      <div id="formula-wrap">
        <div id="formula-bar">
          <span id="f-bad" class="f-chip bad">💨 【屁屁】</span>
          <span class="f-op">+</span>
          <span id="f-s1" class="f-chip slot">试剂1</span>
          <span class="f-op">+</span>
          <span id="f-s2" class="f-chip slot">试剂2</span>
          <span class="f-op">=</span>
          <span id="f-res" class="f-chip res">✨ ???</span>
        </div>
        <div id="chem-hint-bar">🧪 属性克制：用【酸 + 碱产气】中和可得 S 级！</div>
      </div>

      <div id="cool-banner">
        <div id="cool-tag" class="cool-tag">✨ 超级酷词炼成 ✨</div>
        <div class="replace-row">
          <span id="old-word-strike" class="old-word-strike">屁屁</span>
          <span class="replace-arrow">⚡➔</span>
          <span id="cool-phrase" class="new-word-glow">「哎呀我的二氧化碳！」</span>
        </div>
        <div id="cool-name" class="cool-name">🚀 汽水火箭神兽</div>
      </div>

      <div id="scenario-bubble">
        <div class="sc-badge">🎭 冲动弹幕拦截 · 二年级实战</div>
        <div class="sc-card">
          <div id="sc-card-text"></div>
          <div class="barrage-track">
            <div id="barrage-fill" class="barrage-fill"></div>
            <span id="barrage-tag" class="barrage-tag">💨 冲动弹幕逼近中...</span>
            <span class="barrage-goal">👄 嘴巴防线</span>
          </div>
        </div>
      </div>
    </div>

    <div class="hud-bottom">
      <div id="center-tip"></div>

      <!-- Stage 1: Entry with Parent Wordbook Word-Monsters -->
      <div id="panel-entry" class="stage-panel show">
        <div class="entry-header-row">
          <div class="game-logo-strip">💥 今日待改造词库 · 选词怪开战！</div>
          <button id="quick-add-btn" class="add-word-chip">+ 记新词</button>
        </div>
        <div id="entry-word-row" class="monster-row"></div>
      </div>

      <!-- Stage 2: Smash Strip (single clean tip!) -->
      <div id="panel-smash" class="stage-panel">
        <div id="smash-strip-text" class="smash-strip">🎯 趁金色弱点亮起狂戳，打出 2 倍暴击！</div>
      </div>

      <!-- Stage 3: Reagent Drag & Pour with Real Chemistry Tags -->
      <div id="panel-pour" class="stage-panel">
        <div class="reagent-row">
          <button class="reagent-btn soda" data-r="soda"><span class="rec-tag">★克制</span><span class="rb-ico">🧪</span><span class="rb-name">小苏打</span><span class="rb-chem">NaHCO₃碱</span></button>
          <button class="reagent-btn lemon" data-r="lemon"><span class="rec-tag">★克制</span><span class="rb-ico">🍋</span><span class="rb-name">柠檬汁</span><span class="rb-chem">柠檬酸催化</span></button>
          <button class="reagent-btn volcano" data-r="volcano"><span class="rec-tag">★克制</span><span class="rb-ico">🌋</span><span class="rb-name">火山粉</span><span class="rb-chem">热能氧化</span></button>
          <button class="reagent-btn rainbow" data-r="rainbow"><span class="rec-tag">★克制</span><span class="rb-ico">🌈</span><span class="rb-name">彩虹糖豆</span><span class="rb-chem">炫彩封音</span></button>
        </div>
      </div>

      <!-- Stage 4: 2nd-Grade Math Overclock Valve -->
      <div id="panel-math" class="stage-panel">
        <div class="math-box">
          <div class="overclock-wrap">
            <div id="overclock-fill" class="overclock-fill"></div>
            <div id="overclock-txt" class="overclock-txt">⚡ 8 秒极速超频奖励：8.0s</div>
          </div>
          <div id="math-q" class="math-q">6 × 7 = ?</div>
          <div class="math-sub">二年级充能密码 · 算对立刻点火大爆发！</div>
          <div id="math-opts" class="math-opts"></div>
        </div>
      </div>

      <!-- Stage 5: Creature Reveal + Chemistry Fact Easter Egg -->
      <div id="panel-reveal" class="stage-panel">
        <div id="chem-fact-card" class="chem-fact-card"></div>
        <div class="shout-box">
          <button id="to-scenario-btn" class="big-action-btn pink">🎯 进入冲动拦截实战！</button>
        </div>
      </div>

      <!-- Stage 6: Scenario Impulse Barrage Battle + Empathy Feedback -->
      <div id="panel-scenario" class="stage-panel">
        <div id="scenario-choices" class="scenario-choices"></div>
        <div id="empathy-card" class="empathy-card">
          <div class="emp-head">💖 拦截成功！看看小伙伴的反应变化：</div>
          <div id="emp-compare" class="emp-compare"></div>
          <button id="to-shout-btn" class="big-action-btn gold" style="width:100%;">📣 大喊酷词充满能量！</button>
        </div>
      </div>

      <!-- Stage 7: Shout Charge + S/A Rank Settlement -->
      <div id="panel-shout" class="stage-panel">
        <div class="shout-box">
          <div class="charge-outer">
            <div id="charge-fill" class="charge-fill"></div>
            <div id="charge-label" class="charge-label">声浪充能 0%</div>
          </div>
          <div id="rank-result-card" class="rank-result-card">
            <div id="rr-grade" class="rr-grade">S</div>
            <div class="rr-info">
              <div id="rr-title" class="rr-title">🏆 S 级传奇炼金！</div>
              <div id="rr-tags" class="rr-tags">暴击 x3 · 化学克制 S · 极速超频</div>
              <div id="rr-xp" class="rr-xp">+130 炼金分 ➔ 🔬 酸碱小博士</div>
            </div>
          </div>
          <div id="shout-btn-wrap" class="shout-row">
            <button id="shout-btn" class="big-action-btn gold">📣 按住大喊酷词充能！</button>
            <button id="mic-btn" class="mic-btn" title="打开麦克风大喊">🎙️</button>
          </div>
          <button id="to-camp-btn" class="big-action-btn green" style="display:none; width:100%;">🏕️ 收进我的方块基地！</button>
        </div>
      </div>

      <!-- Stage 8: 3D Camp Island + Replacement Mapping Card -->
      <div id="panel-camp" class="stage-panel">
        <div class="camp-bar">
          <div id="camp-mapping-card" class="camp-mapping-card">
            <div class="cm-top">
              <span class="cm-badge">🏆 专属替换战绩卡</span>
              <button id="cm-play-btn" class="cm-play-btn">🔊 听酷词</button>
            </div>
            <div id="cm-body" class="cm-body">拖拽旋转看你的 3D 神兽，点下面图鉴复习酷词！</div>
          </div>
          <div id="dex-strip" class="dex-strip"></div>
          <button id="again-btn" class="big-action-btn pink" style="width:100%;">💥 再改造一个词！</button>
        </div>
      </div>
    </div>
  </div>

  <!-- Parent Wordbook Modal (v3: Wordbook + Voice FX Recording + Online TTS Engine) -->
  <div id="parent-modal">
    <div class="pm-card">
      <div class="pm-head">
        <span class="pm-title">📝 家长记词本 · 词库与语音</span>
        <button id="pm-close-btn" class="pm-close">✕</button>
      </div>
      <div class="pm-tabs">
        <button type="button" id="pm-tab-words" class="pm-tab active" data-tab="words">📝 词库管理</button>
        <button type="button" id="pm-tab-tts" class="pm-tab" data-tab="tts">🔊 语音引擎</button>
      </div>
      <div class="pm-body">
        <div id="pm-toast" class="pm-toast"></div>

        <!-- Tab 1: Wordbook & Offline Recording + Voice FX -->
        <div id="pm-pane-words" class="pm-tab-pane active">

          <div class="pm-form">
            <div class="pm-label">1. 孩子最近说过的具体词（将融入游戏变酷词）</div>
            <input id="pm-word-input" class="pm-input" type="text" maxlength="10" placeholder="例如：大笨蛋、臭屁王、烦死了..." />
            <div class="pm-label">2. 什么时候容易说？（可点选或自己填）</div>
            <div id="pm-scene-chips" class="pm-chips">
              <button type="button" class="pm-chip sel" data-s="想逗全班同学大笑时">逗同学笑时</button>
              <button type="button" class="pm-chip" data-s="课间搭的方块塔被碰倒气炸时">积木被碰倒时</button>
              <button type="button" class="pm-chip" data-s="游戏连输两把心态炸了时">游戏连输时</button>
              <button type="button" class="pm-chip" data-s="和同学争论急眼时">争论急眼时</button>
            </div>
            <input id="pm-scene-input" class="pm-input" type="text" maxlength="26" value="想逗全班同学大笑时" placeholder="自定义发生场景..." />
            <div class="pm-label">3. 选择对应的 3D 词怪属性与造型</div>
            <div id="pm-m-row" class="pm-m-row">
              <button type="button" class="pm-m-btn sel" data-m="volcano">💨 臭气火山怪</button>
              <button type="button" class="pm-m-btn" data-m="thunder">☠️ 毒雾雷暴怪</button>
              <button type="button" class="pm-m-btn" data-m="lion">🔊 噪音大吼怪</button>
            </div>
            <div class="pm-label">4. 录一句专属语音（可选，最长5秒，自动叠加卡通变声）</div>
            <div class="pm-rec-box">
              <button type="button" id="pm-form-rec-btn" class="rec-btn"><span class="rec-dot"></span><span id="pm-form-rec-txt">🎙️ 录一句</span></button>
              <button type="button" id="pm-form-play-btn" class="voice-mini-btn play" style="display:none;">▶ 试听变声</button>
              <button type="button" id="pm-form-del-btn" class="voice-mini-btn del" style="display:none;">✕</button>
              <span id="pm-form-rec-status" class="tts-note">未录音（将使用在线AI语音或内置语音）</span>
            </div>
            <button id="pm-submit-btn" type="button" class="pm-submit">➕ 记进改造词库</button>
          </div>


          <div class="fx-bar">
            <div class="fx-bar-head">
              <span>🎛️ 录音变声模式（离线 100% 可用）</span>
              <span style="color:#ffe135;font-size:10.5px;">实时生效</span>
            </div>
            <div id="pm-fx-pills" class="fx-pills">
              <button type="button" class="fx-pill" data-fx="normal">🎤 原声</button>
              <button type="button" class="fx-pill sel" data-fx="monster">👾 卡通小怪兽</button>
              <button type="button" class="fx-pill" data-fx="robot">🤖 机器人博士</button>
            </div>
          </div>

          <div class="pm-list-title">📋 已记录的词库（支持单条录音、变声试听与 AI 生成）</div>
          <div id="pm-list" class="pm-list"></div>
        </div>

        <!-- Tab 2: Online TTS API Engine & IndexedDB Cache -->
        <div id="pm-pane-tts" class="pm-tab-pane">
          <div class="pm-form">
            <div class="pm-label">1. 选择在线神经语音服务商预设</div>
            <div id="tts-prov-row" class="tts-provider-row">
              <button type="button" class="tts-prov-btn sel" data-prov="openai">✨ OpenAI</button>
              <button type="button" class="tts-prov-btn" data-prov="elevenlabs">🎙️ ElevenLabs</button>
              <button type="button" class="tts-prov-btn" data-prov="custom">🔌 兼容代理</button>
            </div>

            <div class="pm-label">2. API Key（仅保存在本机浏览器，不上传任何第三方）</div>
            <input id="tts-apikey-input" class="pm-input" type="password" autocomplete="off" placeholder="sk-... 或 ElevenLabs API Key" />

            <div class="pm-label">3. 接口地址 Endpoint URL</div>
            <input id="tts-endpoint-input" class="pm-input" type="text" placeholder="https://api.openai.com/v1/audio/speech" />

            <div class="tts-grid-2">
              <div>
                <div class="pm-label" style="margin-bottom:4px;">模型 Model</div>
                <input id="tts-model-input" class="pm-input" type="text" placeholder="gpt-4o-mini-tts" />
              </div>
              <div>
                <div class="pm-label" style="margin-bottom:4px;" id="tts-voice-label">音色 Voice</div>
                <input id="tts-voice-input" class="pm-input" type="text" placeholder="coral" />
              </div>
            </div>

            <div id="tts-openai-voices-wrap">
              <div class="pm-label" style="margin-bottom:4px;">快捷音色（OpenAI 推荐）</div>
              <div id="tts-voice-chips" class="tts-voice-chips">
                <button type="button" class="tts-vchip sel" data-v="coral">coral 活泼</button>
                <button type="button" class="tts-vchip" data-v="nova">nova 清亮</button>
                <button type="button" class="tts-vchip" data-v="alloy">alloy 均衡</button>
                <button type="button" class="tts-vchip" data-v="shimmer">shimmer 柔和</button>
              </div>
            </div>

            <div id="tts-inst-wrap">
              <div class="pm-label" style="margin-bottom:4px;">语气指令（gpt-4o-mini-tts 专属）</div>
              <input id="tts-inst-input" class="pm-input" type="text" value="用活泼可爱的卡通动画角色中文语气朗读，适合8岁小朋友" />
            </div>

            <div class="tts-act-row">
              <button type="button" id="tts-test-btn" class="tts-btn-test">🔊 测试试听</button>
              <button type="button" id="tts-clear-btn" class="tts-btn-clear">🗑️ 清理语音缓存</button>
            </div>
          </div>

          <div class="tts-cache-bar">
            <span>💾 本地 IndexedDB 语音缓存</span>
            <span id="tts-cache-count" style="color:#38e8ff;">已缓存 0 条</span>
          </div>

          <div class="tts-priority-card">
            <b>🎯 语音播报优先级：</b><br/>
            1. 词条专属家长录音（实时叠加卡通变声）<br/>
            2. 本机缓存 / 在线神经语音 API（自动缓存，二次零延迟）<br/>
            3. 内置 41 条离线卡通神经语音<br/>
            4. 浏览器系统朗读（无网无 Key 自动无缝兜底）
          </div>
        </div>
      </div>
    </div>
  </div>

  <div id="drag-ghost"></div>
</div>

`;
