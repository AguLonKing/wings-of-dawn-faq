(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const els = {};
  const state = { query: '', section: 'all', total: 0, data: null };
  const elClass = { '火': 'fire', '冰': 'ice', '水': 'water', '酸': 'acid', '雷': 'thunder' };

  function highlight(text, tokens) {
    if (!tokens.length) return esc(text);
    const re = new RegExp('(' + tokens.map(reEsc).join('|') + ')', 'gi');
    return String(text).split(re).map((part, i) => i % 2 ? '<mark>' + esc(part) + '</mark>' : esc(part)).join('');
  }

  function renderHero(data, site) {
    const st = data.stats;
    const items = [[st.sections, '主题章节'], [st.questions, '常见问题'], [st.dragons, '元素龙'], [st.glossary, '术语对照']];
    $('#heroStats').innerHTML = items.map(([n, l]) => '<div class="hstat"><b>' + esc(n) + '</b><span>' + esc(l) + '</span></div>').join('');
    $('#heroMicro').textContent = '原文更新 ' + data.originalUpdated + ' · ' + data.status + ' · 来源：腾讯文档';
    const input = $('#faqSearch');
    input.placeholder = '搜索 ' + st.questions + ' 个问题或答案…（按 / 聚焦）';
    document.title = site.name + ' · ' + site.subtitle;
  }

  function renderIntro(data) {
    $('#introTitle').textContent = data.intro.title;
    $('#introEn').textContent = data.intro.titleEn;
    $('#introParas').innerHTML = data.intro.paragraphs.map((p) => '<p>' + esc(p) + '</p>').join('');
  }

  function renderDragons(data) {
    $('#dragonGrid').innerHTML = data.dragonTable.map((d) => {
      const c = elClass[d.element] || 'water';
      return '<div class="dragon-card ' + c + '" title="' + esc(d.element + '元素') + '"><span class="dragon-element">' + esc(d.element) + '</span><div class="dragon-en">' + esc(d.en) + '</div><div class="dragon-zh">' + esc(d.zh) + '</div></div>';
    }).join('');
    const n = data.dragonTable.length;
    $('#dragonNote').textContent = '表内 ' + n + ' 种元素龙 · 火 / 冰 / 水 / 酸 / 雷各 3 种 · 另有 3 种隐藏的「顶级龙族」（Apex Dragons），作为终局内容。';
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

  function answerHtml(paras) {
    return paras.map((p) => {
      if (/^https?:\/\//i.test(p.trim())) return '<p><a class="answer-url" href="' + esc(p.trim()) + '" target="_blank" rel="noopener noreferrer">' + esc(p.trim()) + '</a></p>';
      return '<p>' + esc(p) + '</p>';
    }).join('');
  }

  function renderFaq(data) {
    const frag = [];
    data.sections.forEach((sec) => {
      frag.push('<section class="faq-chapter" id="' + sec.id + '" data-sec="' + sec.num + '">');
      frag.push('<div class="chapter-head"><div class="ghostnum">' + String(sec.num).padStart(2, '0') + '</div><div><div class="kicker">CHAPTER ' + String(sec.num).padStart(2, '0') + ' / ' + esc(sec.titleEn.toUpperCase()) + '</div><h2>' + esc(sec.title) + '</h2><div class="ch-en">' + esc(sec.titleEn) + '</div><p>' + esc(sec.desc || '') + '</p></div></div>');
      let qn = 0;
      sec.groups.forEach((g, gi) => {
        const gnum = g.num || '';
        const gtitle = g.title || '总览';
        frag.push('<div class="faq-group" data-group="' + sec.num + '-' + gi + '">');
        frag.push('<div class="group-head">' + (gnum ? '<span class="group-num">' + esc(gnum) + '</span>' : '') + '<h3>' + esc(gtitle) + '</h3>' + (g.titleEn ? '<span class="g-en">' + esc(g.titleEn) + '</span>' : '') + '</div>');
        if (g.intro && g.intro.length) frag.push('<div class="group-intro">' + g.intro.map((p) => '<div>' + esc(p) + '</div>').join('') + '</div>');
        g.questions.forEach((q) => {
          qn++;
          const aText = q.a.join(' ');
          frag.push('<details class="qa" data-section="' + sec.num + '" data-search="' + esc(norm(q.q + ' ' + aText)) + '">'
            + '<summary><span class="q-index">' + String(qn).padStart(2, '0') + '</span><span class="q-text">' + esc(q.q) + '</span><span class="q-chev" aria-hidden="true">+</span></summary>'
            + '<div class="answer">' + answerHtml(q.a) + '</div></details>');
        });
        frag.push('</div>');
      });
      frag.push('</section>');
    });
    const list = $('#faqList');
    list.innerHTML = frag.join('');
    state.total = list.querySelectorAll('.qa').length;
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
      '共 ' + data.stats.sections + ' 章 · ' + data.stats.questions + ' 个问答 · ' + data.stats.dragons + ' 种元素龙 · ' + data.stats.glossary + ' 条术语。',
      '正文来自腾讯文档《' + site.sourceTitle + '》。原文更新 ' + site.originalUpdated + '；汉化状态：' + site.translationStatus + '。',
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

  function setHighlight(details, tokens) {
    const qtext = details.querySelector('.q-text');
    const answer = details.querySelector('.answer');
    qtext.innerHTML = highlight(qtext.textContent, tokens);
    answer.querySelectorAll('p').forEach((p) => {
      const a = p.querySelector('a');
      if (a) { a.textContent = a.textContent; return; }
      p.innerHTML = highlight(p.textContent, tokens);
    });
  }

  let filterTimer = null;
  function applyFilter(fromInput) {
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
      if (tokens.length) setHighlight(d, tokens);
      else {
        // reset any previous <mark> (textContent strips markup; safe)
        const qtx = d.querySelector('.q-text'); if (qtx.querySelector('mark')) qtx.textContent = qtx.textContent;
        d.querySelectorAll('.answer p').forEach((p) => { if (p.querySelector('mark')) p.textContent = p.textContent; });
      }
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
    if (fromInput) {
      clearTimeout(filterTimer);
      filterTimer = setTimeout(() => {}, 80);
    }
  }

  function initFaqControls() {
    const input = $('#faqSearch');
    input.addEventListener('input', () => { state.query = input.value; applyFilter(true); });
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
    }, { threshold: .08 });
    els.forEach((e) => io.observe(e));
  }

  function initTilt() {
    if (matchMedia('(pointer:coarse)').matches) return;
    $$('.jelly-card,.chapter-card,.dragon-card').forEach((card) => {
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
