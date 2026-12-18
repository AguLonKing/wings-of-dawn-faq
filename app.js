(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const state = { query: '', section: 'all', total: 0, data: null };
  const elClass = { '火': 'fire', '冰': 'ice', '水': 'water', '酸': 'acid', '雷': 'thunder' };

  function highlight(text, tokens) {
    if (!tokens.length) return esc(text);
    const re = new RegExp('(' + tokens.map(reEsc).join('|') + ')', 'gi');
    return String(text).split(re).map((part, i) => i % 2 ? '<mark>' + esc(part) + '</mark>' : esc(part)).join('');
  }

  // ---- rich blocks: p / h / note / table ----
  function linesHtml(text) {
    return String(text).split('\n').map((x) => '<span class="cell-line" data-hl="' + esc(x) + '">' + esc(x) + '</span>').join('');
  }
  function tableHtml(b) {
    const head = (b.columns && b.columns.length)
      ? '<thead><tr>' + b.columns.map((c) => '<th data-hl="' + esc(c) + '">' + esc(c) + '</th>').join('') + '</tr></thead>' : '';
    const body = '<tbody>' + b.rows.map((r) => '<tr>' + r.map((c) => '<td>' + linesHtml(c) + '</td>').join('') + '</tr>').join('') + '</tbody>';
    return '<div class="data-table-wrap">'
      + (b.title ? '<div class="data-table-title">' + esc(b.title) + '</div>' : '')
      + '<div class="table-scroll"><table class="data-table"' + (b.variant ? ' data-variant="' + esc(b.variant) + '"' : '') + '>' + head + body + '</table></div>'
      + (b.note ? '<p class="data-table-note">' + esc(b.note) + '</p>' : '')
      + '</div>';
  }
  function renderRich(blocks) {
    return (blocks || []).map((b) => {
      if (b.type === 'table') return tableHtml(b);
      if (b.type === 'h') {
        const tag = b.level === 2 ? 'h3' : 'h4';
        return '<' + tag + ' class="ref-h" data-hl="' + esc(b.text) + '">' + esc(b.text) + '</' + tag + '>';
      }
      if (b.type === 'note') return '<p class="ref-note" data-hl="' + esc(b.text) + '">' + esc(b.text) + '</p>';
      return '<p class="ref-p" data-hl="' + esc(b.text) + '">' + esc(b.text) + '</p>';
    }).join('');
  }
  function blockText(blocks) {
    const out = [];
    for (const b of blocks || []) {
      if (b.type === 'table') {
        if (b.title) out.push(b.title);
        if (b.columns && b.columns.length) out.push(b.columns.join(' '));
        for (const r of b.rows) out.push(r.join(' '));
        if (b.note) out.push(b.note);
      } else out.push(b.text || '');
    }
    return out.join(' ');
  }

  function renderHero(data, site) {
    const st = data.stats;
    const items = [[st.sections, '主题章节'], [st.questions, '常见问题'], [st.tables, '对照表格'], [st.dragons, '元素龙'], [st.glossary, '术语对照']];
    $('#heroStats').innerHTML = items.map(([n, l]) => '<div class="hstat"><b>' + esc(n) + '</b><span>' + esc(l) + '</span></div>').join('');
    $('#heroMicro').textContent = '原文更新 ' + data.originalUpdated + ' · ' + data.status + ' · 来源：腾讯文档';
    $('#faqSearch').placeholder = '搜索 ' + st.questions + ' 个问题或答案…（按 / 聚焦）';
    document.title = site.name + ' · ' + site.subtitle;
  }

  function renderIntro(data) {
    $('#introTitle').textContent = data.intro.title;
    $('#introEn').textContent = data.intro.titleEn;
    $('#introParas').innerHTML = data.intro.paragraphs.map((p) => '<p>' + esc(p) + '</p>').join('');
  }

  function renderDragons(data) {
    $('#dragonGrid').innerHTML = data.dragonTable.map((d, i) => {
      const c = elClass[d.element] || 'water';
      return '<button type="button" class="dragon-card ' + c + '" data-dragon="' + i + '" title="点击查看 ' + esc(d.zh) + ' 的设定图" aria-haspopup="dialog" aria-controls="dragonModal" aria-expanded="false">'
        + '<span class="dragon-element">' + esc(d.element) + '</span>'
        + '<span class="dragon-en">' + esc(d.en) + '</span><span class="dragon-zh">' + esc(d.zh) + '</span>'
        + '<span class="dragon-view">查看设定图 ↗</span></button>';
    }).join('');
    const n = data.dragonTable.length;
    $('#dragonNote').textContent = '表内 ' + n + ' 种元素龙 · 火 / 冰 / 水 / 酸 / 雷各 3 种 · 另有 3 种隐藏的「顶级龙族」（Apex Dragons），作为终局内容。图片来自 wod.zip 的 Discord About the Dragons 系列。';
    initDragonModal(data);
  }

  function renderChapters(data) {
    $('#chapterGrid').innerHTML = data.sections.map((sec) => {
      const num = String(sec.num).padStart(2, '0');
      return '<a class="chapter-card" href="#' + sec.id + '"><span class="num">' + num + '</span>'
        + '<div class="kicker">CHAPTER ' + num + ' / ' + esc(sec.titleEn.toUpperCase()) + '</div>'
        + '<h3>' + esc(sec.title) + '</h3><div class="c-en">' + esc(sec.titleEn) + '</div><p>' + esc(sec.desc || '') + '</p>'
        + '<div class="c-foot"><span>' + sec.questionCount + ' 个问题</span><b>进入章节 ↗</b></div></a>';
    }).join('');
  }

  function renderFaq(data) {
    const frag = [];
    data.sections.forEach((sec) => {
      frag.push('<section class="faq-chapter" id="' + sec.id + '" data-sec="' + sec.num + '">');
      frag.push('<div class="chapter-head"><div class="ghostnum">' + String(sec.num).padStart(2, '0') + '</div><div><div class="kicker">CHAPTER ' + String(sec.num).padStart(2, '0') + ' / ' + esc(sec.titleEn.toUpperCase()) + '</div><h2>' + esc(sec.title) + '</h2><div class="ch-en">' + esc(sec.titleEn) + '</div><p>' + esc(sec.desc || '') + '</p></div></div>');
      let qn = 0;
      sec.groups.forEach((g, gi) => {
        const refs = g.references || [];
        const qs = g.questions || [];
        frag.push('<div class="faq-group" data-group="' + sec.num + '-' + gi + '">');
        frag.push('<div class="group-head">' + (g.num ? '<span class="group-num">' + esc(g.num) + '</span>' : '') + '<h3>' + esc(g.title || '总览') + '</h3>' + (g.titleEn ? '<span class="g-en">' + esc(g.titleEn) + '</span>' : '') + '</div>');
        if (refs.length) {
          frag.push('<div class="reference"><div class="reference-label">DESCRIPTION <small>· 资料描述</small></div><div class="reference-body">' + renderRich(refs) + '</div></div>');
        }
        if (qs.length) {
          frag.push('<div class="qa-divider"><span class="qa-tag">Q&amp;A · 问答</span><span class="qa-count">' + qs.length + ' 个问题</span></div>');
          qs.forEach((q) => {
            qn++;
            const ansText = blockText(q.answer);
            frag.push('<details class="qa" data-section="' + sec.num + '" data-search="' + esc(norm(q.q + ' ' + ansText)) + '">'
              + '<summary><span class="q-index">' + String(qn).padStart(2, '0') + '</span><span class="q-text" data-hl="' + esc(q.q) + '">' + esc(q.q) + '</span><span class="q-chev" aria-hidden="true">+</span></summary>'
              + '<div class="answer">' + renderRich(q.answer) + '</div></details>');
          });
        }
        frag.push('</div>');
      });
      frag.push('</section>');
    });
    const list = $('#faqList');
    list.innerHTML = frag.join('');
    state.total = list.querySelectorAll('.qa').length;
    state.sectionCount = data.sections.length;
  }

  function renderGlossary(data) {
    $('#glossaryGrid').innerHTML = data.glossary.map((g) => '<div class="term"><span class="term-en">' + esc(g.en) + '</span><span class="term-zh">' + esc(g.zh) + '</span></div>').join('');
  }

  function renderDisclaimer(data, site) {
    $('#disclaimerParas').innerHTML = data.disclaimer.map((p) => '<p>' + esc(p) + '</p>').join('');
    $('#sourceCard').innerHTML = '<b>原始文档</b><div class="source-lines"><div class="lbl">标题</div><span>' + esc(site.sourceTitle) + '</span>'
      + '<div class="lbl">地址</div><a href="' + esc(site.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(site.sourceUrl) + '</a>'
      + '<div class="lbl">原文更新</div><span>' + esc(data.originalUpdated) + '</span>'
      + '<div class="lbl">汉化状态</div><span>' + esc(data.status) + '</span>'
      + '<div class="lbl">本站整理</div><span>' + esc(site.publishedAt) + '</span></div>'
      + '<p>这是一个社区汉化资料的静态阅读站，非官方站点。内容版权归原作者与汉化者所有；如有出入，以原文档为准。</p>';
    const notes = [
      '共 ' + data.stats.sections + ' 章 · ' + data.stats.questions + ' 个问答 · ' + data.stats.tables + ' 张对照表格 · ' + data.stats.dragons + ' 种元素龙 · ' + data.stats.glossary + ' 条术语。',
      '表格按原文的对照关系保留为真正的表格：3.1 的资料描述区有 2 张（环境恢复、资源恢复），问答答案里还有 11 张（无翼龙形态、成长时间、元素特性、增益、减益、龙种能力、群体上限、蛋数、色素突变、游牧龙上限、聊天频道）。原文有表头的照录；少数原文没有表头的对照块，本站加了列名方便阅读（不增删原文内容）。',
      '3.1 开头的说明段落、小标题与表格属于「资料描述」，与下方的「问答」分开展示：描述直接展开阅读，问答采用折叠卡片。',
      '龙种图来自你提供的 wod.zip（Discord About the Dragons 系列，15 张，942×1283）：点击任意龙种卡片，左侧显示设定图，右侧并排显示《The Wings of Dawn 龙族百科》对应条目（学名、体型、元素、形态、食性、物种描述、特殊能力）。点图片或空白处收回，Esc 也可关闭。',
      '龙族百科文字由另一位联合制作人翻译，来源文件为《The Wings of Dawn 龙族百科.docx》。按中文龙名与图片逐一对齐；该文档把光织龙的英文写作 Lunamira，而官方设定图/原对照表为 Lumanira，本站按中文名对齐并用 Lumanira。',
      '原文龙种特殊能力表只列出 14 种龙，未列出泅翼龙（Ardeun）的条目；本表按原文照录。',
      '原文档本身有 2 组重复问答（「龙族的成长需要很长时间吗？」「如何解锁新的龙族？」），本站按原样保留，没有擅自合并或删改。',
      '原文档没有 5.1 小标题（直接从第 5 章跳到 5.2 AI 生物），本站按原结构显示。',
      '原文档常见的 17 个 Discord 目录链接需要 Discord 登录才能使用，本站以原始文档为准、不重复列出。译文里的少量译注/吐槽按原样保留。'
    ];
    $('#dataNotes').innerHTML = notes.map((x) => '<li>' + esc(x) + '</li>').join('');
  }

  function buildChips(data) {
    const wrap = $('#chapterChips');
    const chips = [['all', '全部 ' + data.stats.questions]];
    data.sections.forEach((s) => chips.push([String(s.num), String(s.num).padStart(2, '0') + ' ' + s.title + ' · ' + s.questionCount]));
    wrap.innerHTML = chips.map(([v, label]) => '<button class="chip' + (v === 'all' ? ' active' : '') + '" type="button" data-chip="' + esc(v) + '">' + esc(label) + '</button>').join('');
    wrap.addEventListener('click', (e) => {
      const b = e.target.closest('[data-chip]');
      if (!b) return;
      state.section = b.dataset.chip;
      $$('.chip').forEach((c) => c.classList.toggle('active', c === b));
      applyFilter(false);
    });
  }

  function setHighlight(root, tokens) {
    root.querySelectorAll('[data-hl]').forEach((el) => {
      const raw = el.getAttribute('data-hl') || '';
      el.innerHTML = tokens.length ? highlight(raw, tokens) : esc(raw);
    });
  }

  function applyFilter() {
    const tokens = norm(state.query).split(' ').filter(Boolean);
    const sec = state.section;
    let visible = 0;
    const qas = $$('#faqList .qa');
    qas.forEach((d) => {
      const matchSec = sec === 'all' || d.dataset.section === sec;
      const hay = d.dataset.search || '';
      const ok = matchSec && tokens.every((t) => hay.includes(t));
      d.classList.toggle('faq-hidden', !ok);
      if (ok) visible++;
      setHighlight(d, tokens);
    });
    $$('#faqList .faq-group').forEach((g) => { g.classList.toggle('faq-hidden', !g.querySelector('.qa:not(.faq-hidden)')); });
    $$('#faqList .faq-chapter').forEach((s) => { s.classList.toggle('faq-hidden', !s.querySelector('.qa:not(.faq-hidden)')); });
    $('#faqEmpty').hidden = visible !== 0;
    $('#searchClear').hidden = !state.query;
    if (!visible) {
      $('#resultCount').textContent = '没有匹配的问题';
    } else if (tokens.length || sec !== 'all') {
      $('#resultCount').textContent = '找到 ' + visible + ' / ' + state.total + ' 个问题' + (sec !== 'all' ? ' · 第 ' + sec + ' 章' : '');
    } else {
      $('#resultCount').textContent = '全部 ' + state.total + ' 个问题 · ' + (state.data ? state.data.sections.length : '') + ' 章';
    }
    if (tokens.length && visible > 0 && visible <= 25) {
      qas.forEach((d) => { if (!d.classList.contains('faq-hidden')) d.open = true; });
    }
  }

  function initFaqControls() {
    const input = $('#faqSearch');
    input.addEventListener('input', () => { state.query = input.value; applyFilter(); });
    input.addEventListener('keydown', (e) => { if (e.key === 'Escape') { input.value = ''; state.query = ''; applyFilter(); input.blur(); } });
    $('#searchClear').addEventListener('click', () => { input.value = ''; state.query = ''; applyFilter(); input.focus(); });
    $('#resetSearch').addEventListener('click', () => {
      input.value = ''; state.query = ''; state.section = 'all';
      $$('.chip').forEach((c) => c.classList.toggle('active', c.dataset.chip === 'all'));
      applyFilter(); input.focus();
    });
    $('#expandAll').addEventListener('click', () => $$('#faqList .qa:not(.faq-hidden)').forEach((d) => { d.open = true; }));
    $('#collapseAll').addEventListener('click', () => $$('#faqList .qa').forEach((d) => { d.open = false; }));
    $('#heroSearch').addEventListener('click', () => {
      $('#faqTools').scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => { input.focus(); input.select(); }, 350);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      e.preventDefault();
      $('#faqTools').scrollIntoView({ behavior: 'smooth', block: 'center' });
      input.focus();
    });
    applyFilter();
  }

  // ---- dragon image modal: click a card to open, click image/blank to retract ----
  function initDragonModal(data) {
    const modal = $('#dragonModal');
    const img = $('#dragonModalImg');
    const loading = $('#dragonModalLoading');
    let current = -1;
    let lastTrigger = null;
    const cards = $$('#dragonGrid .dragon-card');

    function openDragon(idx, trigger) {
      const d = data.dragonTable[idx];
      if (!d) return;
      current = idx;
      lastTrigger = trigger || null;
      modal.hidden = false;
      document.body.classList.add('modal-open');
      const lore = d.lore || {};
      $('#dragonModalKicker').textContent = 'DRAGON CODEX · ' + d.element + '元素 · TIER ' + d.tier + ' · 物种设定图 + 龙族百科';
      $('#dragonModalTitle').textContent = d.zh;
      $('#dragonModalSub').textContent = d.en + ' · ' + d.element + '元素龙';
      const facts = [
        { k: '学名', v: lore.scientificName, wide: true, cls: 'latin' },
        { k: '体型', v: lore.size },
        { k: '元素', v: lore.element },
        { k: '形态', v: lore.form, wide: true },
        { k: '食性', v: lore.diet, wide: true }
      ].filter((x) => x.v);
      $('#dragonLoreFacts').innerHTML = facts.map((x) => '<div class="lore-fact' + (x.wide ? ' wide' : '') + '"><dt>' + esc(x.k) + '</dt><dd' + (x.cls ? ' class="' + x.cls + '"' : '') + '>' + esc(x.v) + '</dd></div>').join('');
      $('#dragonLoreDescription').innerHTML = (lore.description || []).map((t) => '<p>' + esc(t) + '</p>').join('');
      $('#dragonLoreAbility').innerHTML = (lore.ability || []).map((t) => '<p>' + esc(t) + '</p>').join('');
      $('#dragonLore').scrollTop = 0;
      img.hidden = true;
      loading.hidden = false;
      loading.textContent = '图片载入中…';
      img.alt = d.zh + '（' + d.en + '）' + d.element + '元素龙物种设定图';
      img.src = d.image;
      if (cards[idx]) cards[idx].setAttribute('aria-expanded', 'true');
      modal.querySelector('.dragon-modal-close').focus({ preventScroll: true });
    }
    function closeDragon() {
      if (modal.hidden) return;
      modal.hidden = true;
      document.body.classList.remove('modal-open');
      if (cards[current]) cards[current].setAttribute('aria-expanded', 'false');
      current = -1;
      img.removeAttribute('src');
      if (lastTrigger) { lastTrigger.focus({ preventScroll: true }); lastTrigger = null; }
    }

    img.addEventListener('load', () => { loading.hidden = true; img.hidden = false; });
    img.addEventListener('error', () => { loading.hidden = false; loading.textContent = '图片载入失败，请稍后重试。'; });
    cards.forEach((btn) => btn.addEventListener('click', () => openDragon(Number(btn.dataset.dragon), btn)));
    modal.addEventListener('click', (e) => { e.preventDefault(); closeDragon(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeDragon(); });
  }

  function initStars() {
    const canvas = $('#stars'); if (!canvas) return;
    const ctx = canvas.getContext('2d'); let stars = [], w = 0, h = 0;
    function resize() {
      w = canvas.width = innerWidth * devicePixelRatio; h = canvas.height = innerHeight * devicePixelRatio;
      canvas.style.width = innerWidth + 'px'; canvas.style.height = innerHeight + 'px';
      const n = Math.min(180, Math.round(innerWidth * innerHeight / 9000));
      stars = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.5 + .2, a: Math.random() * .6 + .15, v: Math.random() * .15 + .02 }));
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        s.y += s.v; if (s.y > h) { s.y = 0; s.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(190,240,255,' + s.a + ')'; ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    addEventListener('resize', resize); resize(); draw();
  }

  function observeReveal() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }, { threshold: 0, rootMargin: '0px 0px -5% 0px' });
    els.forEach((e) => io.observe(e));
    // Safety net: a very tall section (e.g. #faq on a phone) can never reach a ratio threshold,
    // and some mobile webviews skip IntersectionObserver callbacks. Reveal anything that
    // intersects the viewport on scroll/resize (and once shortly after load) regardless.
    const safety = () => {
      for (const e of els) {
        if (e.classList.contains('in')) continue;
        const r = e.getBoundingClientRect();
        if (r.top < innerHeight && r.bottom > 0) { e.classList.add('in'); io.unobserve(e); }
      }
    };
    addEventListener('scroll', safety, { passive: true });
    addEventListener('resize', safety);
    setTimeout(safety, 1200);
  }

  function initTilt() {
    if (matchMedia('(pointer:coarse)').matches) return;
    $$('.jelly-card,.chapter-card').concat($$('#dragonGrid .dragon-card')).forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = 'perspective(900px) rotateX(' + (-y * 1.8) + 'deg) rotateY(' + (x * 1.8) + 'deg) translateY(-2px)';
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  function initScrollBits() {
    const bar = $('#readbar'), top = $('#toTop');
    function tick() {
      const d = document.documentElement;
      const max = d.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, d.scrollTop / max)) : 0;
      bar.style.width = (p * 100) + '%';
      top.classList.toggle('show', d.scrollTop > 500);
    }
    addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); tick();
  }

  async function boot() {
    try {
      const [data, site] = await Promise.all([
        fetch('data/faq.json', { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error('faq.json ' + r.status); return r.json(); }),
        fetch('data/site.json', { cache: 'no-store' }).then((r) => r.ok ? r.json() : {})
      ]);
      state.data = data;
      renderHero(data, site); renderIntro(data); renderDragons(data); renderChapters(data); renderFaq(data); renderGlossary(data); renderDisclaimer(data, site); buildChips(data); initFaqControls();
      observeReveal(); initTilt(); initStars(); initScrollBits();
    } catch (e) {
      const m = document.createElement('div'); m.className = 'noscript'; m.textContent = '数据加载失败：' + e.message; document.body.appendChild(m);
    }
  }
  boot();
})();
