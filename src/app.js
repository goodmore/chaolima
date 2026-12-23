/* ============ 超离马 · 面试体感墙 — app.js ============ */
(function () {
  'use strict';

  /* ---------- 配置（来自云服务 publicConfig） ---------- */
  const PUBLIC_CONFIG = {
    endpoint: 'https://interview-vibe.app.workbuddy.host',
    oauthRelayBaseUrl: 'https://www.workbuddy.cn/v2/as/genie-baas/oauth',
    publishableKey: 'wbpk_FVrG3FvQcMfIn8TmSPxHUo_QLlxm0PQWzPLF7FHONEXV5EKmnSbCbFY'
  };

  /* ---------- 常量 ---------- */
  const TIERS = [
    { min: 8, key: 'love', label: '香', hex: '#C9F24E', desc: '神仙体验，逢人就推' },
    { min: 6.5, key: 'ok', label: '还行', hex: '#E9E4D8', desc: '有槽点，但整体正常' },
    { min: 4, key: 'meh', label: '下头', hex: '#FFB13D', desc: '体验不佳，去之前先掂量' },
    { min: 0, key: 'run', label: '快逃', hex: '#FF5C45', desc: '能避则避，别浪费时间' }
  ];
  const SUBS = [
    { key: 'attitude', label: '尊重度', hint: '有没有被当人看' },
    { key: 'efficiency', label: '效率', hint: '约面、推进、守不守时' },
    { key: 'professionalism', label: '专业度', hint: '问题有没有水平' },
    { key: 'sincerity', label: '真诚度', hint: 'JD、薪资、画不画饼' },
    { key: 'feedback', label: '反馈', hint: '有没有结果、是不是人话' }
  ];
  const NEG_TAGS = ['已读不回', 'KPI面', '白嫖方案', '面试官迟到', '疯狂打断', 'PUA打压', '画大饼', 'JD货不对板', '薪资倒挂', '群面海面', '流程拖沓', '压薪', '问隐私', '全程看手机', '临时改岗', '笔试白嫖', '加班暗示'];
  const POS_TAGS = ['尊重候选人', '流程高效', '反馈及时', '薪资透明', '面试官专业', '氛围真诚', '体验超预期', '当场给结果', '问题有深度', '不考八股', '拒绝也体面'];
  const NEU_TAGS = ['手撕代码', '八股轰炸'];
  const TAG_TYPE = {};
  NEG_TAGS.forEach(t => TAG_TYPE[t] = 'neg');
  POS_TAGS.forEach(t => TAG_TYPE[t] = 'pos');
  NEU_TAGS.forEach(t => TAG_TYPE[t] = 'neu');
  const RESULTS = {
    offer: { label: '拿到 Offer', cls: 'offer' },
    reject: { label: '挂了', cls: 'reject' },
    ghost: { label: '无回音', cls: 'ghost' },
    pending: { label: '流程中', cls: 'pending' },
    unknown: { label: '未填', cls: 'unknown' }
  };
  const MAX_IMAGES = 3;
  const MAX_IMG_BYTES = 5 * 1024 * 1024;
  const DEPT_SUGGEST = ['研发中心', '技术部', '基础架构部', '算法平台', '数据平台', '产品部', '设计中心', '用户增长部', '商业化产品部', '市场部', '运营部', '销售部', '大客户部', '战略投资部', '人力资源部', '财务部', '法务部', '供应链部', '客户成功部', '客服部', '创新业务部', '海外业务部'];
  const COMPANY_LIBRARY = (window.COMPANY_LIBRARY || []).map(g => ({ industry: g[0], companies: (g[1] || []).map(c => ({ name: c[0], city: c[1] || '' })) }));
  const POSITION_LIBRARY = (window.POSITION_LIBRARY || []).map(g => ({ group: g[0], items: g[1] || [] }));
  const CITIES = (function () {
    const base = ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '南京', '苏州', '西安', '长沙', '重庆', '厦门', '青岛', '合肥', '郑州', '天津', '佛山', '东莞', '珠海', '宁波', '无锡', '福州'];
    const set = new Set(base);
    COMPANY_LIBRARY.forEach(g => g.companies.forEach(c => { if (c.city) set.add(c.city); }));
    return Array.from(set).concat(['其他', '远程']);
  })();
  const INDUSTRIES = ['互联网', '游戏', 'AI/大模型', '电商', '本地生活', '金融科技', '金融', 'SaaS/企业服务', '云计算', '硬件/消费电子', '半导体/芯片', '汽车', '新能源', '制造/工业', '通信/运营商', '快消/零售', '文娱传媒', '教育', '物流/出行', '生物医药', '咨询/专业服务', '国企/综合', '其他'];
  const MONO_COLORS = ['#C9F24E', '#FF8A65', '#7DD3FC', '#F9D976', '#C4B5FD', '#FCA5A5', '#86EFAC', '#FDBA74', '#A5B4FC', '#F0ABFC'];
  const ICON_UP = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M6 1.8 10.6 9.8H1.4L6 1.8Z" fill="currentColor"/></svg>';
  const ICON_SEARCH = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>';

  /* ---------- 小工具 ---------- */
  const $ = (sel, el) => (el || document).querySelector(sel);
  const $$ = (sel, el) => Array.prototype.slice.call((el || document).querySelectorAll(sel));
  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ESC_MAP[c]);
  const fmtScore = (n) => (Math.round(Number(n) * 10) / 10).toFixed(1);
  const pad2 = (n) => String(n).padStart(2, '0');
  const uniq = (arr) => Array.from(new Set(arr));
  const minBy = (arr, fn) => arr.reduce((a, b) => (fn(b) < fn(a) ? b : a));
  const maxBy = (arr, fn) => arr.reduce((a, b) => (fn(b) > fn(a) ? b : a));

  function tierOf(score) {
    const s = Math.round((Number(score) || 0) * 10) / 10;
    for (const t of TIERS) if (s >= t.min) return t;
    return TIERS[TIERS.length - 1];
  }
  function timeAgo(iso) {
    const t = new Date(iso).getTime();
    if (isNaN(t)) return '';
    const diff = Date.now() - t;
    if (diff < 60e3) return '刚刚';
    if (diff < 3600e3) return Math.floor(diff / 60e3) + ' 分钟前';
    if (diff < 86400e3) return Math.floor(diff / 3600e3) + ' 小时前';
    if (diff < 30 * 86400e3) return Math.floor(diff / 86400e3) + ' 天前';
    const d = new Date(t);
    return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate());
  }
  function monoColor(name) {
    let h = 0;
    for (const ch of String(name || '?')) h = (h * 31 + ch.codePointAt(0)) >>> 0;
    return MONO_COLORS[h % MONO_COLORS.length];
  }
  function monogram(name, sizeCls) {
    const ch = String(name || '?').trim().charAt(0) || '?';
    return '<span class="mono-logo ' + (sizeCls || '') + '" style="background:' + monoColor(name) + '" aria-hidden="true">' + esc(ch) + '</span>';
  }
  function tagChip(t) {
    return '<span class="tag tag-' + (TAG_TYPE[t] || 'neu') + '">' + esc(t) + '</span>';
  }
  function curMonth() {
    const d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1);
  }
  function localDay(v) {
    const d = v instanceof Date ? v : new Date(v);
    if (isNaN(d.getTime())) return '';
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function fmtDate(iso) {
    const s = localDay(iso);
    return s ? s.replace(/-/g, '.') : '';
  }
  function todayStr() { return localDay(new Date()); }
  function daysAgoStr(n) { return localDay(new Date(Date.now() - n * 864e5)); }
  function readLS(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || 'null');
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function writeLS(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  }
  function normalizeReview(r) {
    return {
      id: r.id,
      company: r.company,
      department: r.department || '',
      position: r.position || '',
      city: r.city || '',
      industry: r.industry || '',
      interview_month: r.interview_month || '',
      result: r.result || 'unknown',
      score: Number(r.score) || 0,
      attitude: Number(r.attitude) || 3,
      efficiency: Number(r.efficiency) || 3,
      professionalism: Number(r.professionalism) || 3,
      sincerity: Number(r.sincerity) || 3,
      feedback: Number(r.feedback) || 3,
      tags: Array.isArray(r.tags) ? r.tags : [],
      title: r.title || '',
      content: r.content || '',
      author_name: r.author_name || '',
      images: Array.isArray(r.images) ? r.images.filter(Boolean) : [],
      created_at: r.created_at || new Date().toISOString()
    };
  }

  /* ---------- 状态 ---------- */
  const store = {
    mode: 'loading',
    reviews: [],
    voteCounts: {},
    voted: new Set(readLS('mb_voted', [])),
    mine: new Set(readLS('mb_my_reviews', [])),
    feed: { sort: 'new', tag: '', query: '', onlyMine: false, datePreset: 'all', dateFrom: '', dateTo: '' },
    companySort: 'new',
    boardCity: '全部',
    industry: '全部',
    draft: null,
    submitting: false,
    pickCat: '全部',
    posGroup: '热门',
    libQuery: '',
    cpBrowse: true,
    ppBrowse: true,
    dpBrowse: true,
    feedbackKind: 'idea'
  };

  /* ---------- 云服务 ---------- */
  let cloud = null;
  try {
    if (window.WorkBuddyCloud && window.WorkBuddyCloud.createWorkBuddyCloud) {
      cloud = window.WorkBuddyCloud.createWorkBuddyCloud({
        endpoint: PUBLIC_CONFIG.endpoint,
        oauthRelayBaseUrl: PUBLIC_CONFIG.oauthRelayBaseUrl,
        publishableKey: PUBLIC_CONFIG.publishableKey
      });
    }
  } catch (e) {
    console.warn('[mianbi] cloud init failed', e);
  }

  function withTimeout(promise, ms) {
    return Promise.race([
      promise,
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))
    ]);
  }
  async function fetchAllReviews() {
    const out = [];
    const page = 500;
    for (let from = 0; from < 5000; from += page) {
      const res = await cloud.database
        .from('reviews')
        .select('*')
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range(from, from + page - 1);
      if (res.error) throw res.error;
      const rows = res.data || [];
      rows.forEach(r => out.push(r));
      if (rows.length < page) break;
    }
    return out;
  }
  async function fetchAllVotes() {
    const out = [];
    const page = 1000;
    for (let from = 0; from < 30000; from += page) {
      const res = await cloud.database
        .from('review_votes')
        .select('review_id')
        .order('id', { ascending: true })
        .range(from, from + page - 1);
      if (res.error) throw res.error;
      const rows = res.data || [];
      rows.forEach(v => out.push(v));
      if (rows.length < page) break;
    }
    return out;
  }

  function offlineSeed() {
    // 初始示例数据已清空：离线模式只展示本机发布过的内容
    return readLS('mb_local_reviews', []).map(r => {
      const n = normalizeReview(r);
      n._helpful = 0;
      n._local = true;
      return n;
    }).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  async function boot() {
    store.mode = 'loading';
    if (parseRoute().view !== 'write') render();
    try {
      if (!cloud) throw new Error('sdk missing');
      const results = await withTimeout(Promise.all([fetchAllReviews(), fetchAllVotes()]), 10000);
      const reviews = results[0];
      const votes = results[1];
      store.reviews = reviews.map(normalizeReview);
      store.voteCounts = {};
      votes.forEach(v => {
        const k = String(v.review_id);
        store.voteCounts[k] = (store.voteCounts[k] || 0) + 1;
      });
      store.mode = 'cloud';
    } catch (err) {
      console.warn('[mianbi] cloud unavailable, offline demo mode:', err && (err.message || err));
      store.mode = 'offline';
      store.reviews = offlineSeed();
      store.voteCounts = {};
      store.reviews.forEach(r => { store.voteCounts[String(r.id)] = r._helpful || 0; });
    }
    if (parseRoute().view !== 'write') {
      render();
    } else if (store.draft) {
      // 直接打开写评价页时数据可能还没加载完，加载后补全公司对应的行业/城市
      const d = store.draft;
      const before = d.industry + '|' + d.city;
      prefillDraftCompany(d, d.company);
      if (before !== d.industry + '|' + d.city) {
        const ii = $('#fIndustry'); if (ii) ii.value = d.industry;
        const ct = $('#fCity'); if (ct) ct.value = d.city;
        updatePreview();
      }
    }
  }

  /* ---------- 派生统计 ---------- */
  function groupCompanies() {
    const map = new Map();
    store.reviews.forEach(r => {
      if (!map.has(r.company)) map.set(r.company, []);
      map.get(r.company).push(r);
    });
    const list = [];
    map.forEach((rs, name) => {
      const n = rs.length;
      const avg = rs.reduce((s, r) => s + r.score, 0) / n;
      const subs = {};
      SUBS.forEach(d => {
        subs[d.key] = rs.reduce((s, r) => s + Number(r[d.key] || 3), 0) / n;
      });
      const tagCount = {};
      rs.forEach(r => (r.tags || []).forEach(t => { tagCount[t] = (tagCount[t] || 0) + 1; }));
      const tags = Object.keys(tagCount).map(k => [k, tagCount[k]]).sort((a, b) => b[1] - a[1]);
      list.push({
        name: name,
        n: n,
        avg: avg,
        subs: subs,
        tags: tags,
        industry: modeOf(rs.map(r => r.industry).filter(Boolean)),
        city: modeOf(rs.map(r => r.city).filter(Boolean)),
        reviews: rs
      });
    });
    return list;
  }
  function modeOf(arr) {
    if (!arr.length) return '';
    const m = {};
    let best = arr[0], bestN = 0;
    arr.forEach(v => { m[v] = (m[v] || 0) + 1; if (m[v] > bestN) { bestN = m[v]; best = v; } });
    return best;
  }
  /* 公司库目录：预设公司在前（保持库内顺序），已有体感的公司带评分，体感里出现但库里没有的公司排在最后 */
  function companyCatalog() {
    const stats = groupCompanies();
    const statMap = new Map(stats.map(s => [s.name, s]));
    const seen = new Set();
    const out = [];
    COMPANY_LIBRARY.forEach(g => g.companies.forEach(c => {
      if (seen.has(c.name)) return;
      seen.add(c.name);
      const s = statMap.get(c.name);
      out.push({ name: c.name, city: c.city, industry: g.industry, reviewed: s ? s.n : 0, avg: s ? s.avg : 0 });
    }));
    stats.slice().sort((a, b) => b.n - a.n).forEach(s => {
      if (seen.has(s.name)) return;
      seen.add(s.name);
      out.push({ name: s.name, city: s.city, industry: s.industry || '', reviewed: s.n, avg: s.avg });
    });
    return out;
  }
  function tagFrequency() {
    const m = {};
    store.reviews.forEach(r => (r.tags || []).forEach(t => { m[t] = (m[t] || 0) + 1; }));
    return m;
  }
  function topTagsByType(type, n) {
    const m = tagFrequency();
    return Object.keys(m)
      .filter(t => (TAG_TYPE[t] || 'neu') === type)
      .map(t => [t, m[t]])
      .sort((a, b) => b[1] - a[1])
      .slice(0, n);
  }
  function filteredReviews() {
    const f = store.feed;
    const q = f.query.trim().toLowerCase();
    let list = store.reviews.filter(r => {
      const key = String(r.id);
      if (f.onlyMine && !store.mine.has(key)) return false;
      if (f.tag && (r.tags || []).indexOf(f.tag) === -1) return false;
      if (f.dateFrom || f.dateTo) {
        const day = localDay(r.created_at);
        if (f.dateFrom && day < f.dateFrom) return false;
        if (f.dateTo && day > f.dateTo) return false;
      }
      if (q) {
        const hay = [r.company, r.department, r.position, r.title, r.content, r.city, r.industry].concat(r.tags || []).join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    if (f.sort === 'new') list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    else if (f.sort === 'worst') list.sort((a, b) => a.score - b.score || new Date(b.created_at) - new Date(a.created_at));
    else if (f.sort === 'best') list.sort((a, b) => b.score - a.score || new Date(b.created_at) - new Date(a.created_at));
    else if (f.sort === 'helpful') list.sort((a, b) => (store.voteCounts[String(b.id)] || 0) - (store.voteCounts[String(a.id)] || 0));
    return list;
  }

  /* ---------- 通用组件 ---------- */
  function header(route) {
    return '<header class="topbar">' +
      '<a class="brand" href="#/" aria-label="超离马 首页">' +
        '<span class="brand-mark">马</span>' +
        '<span class="brand-text"><b>超离马</b><small>CHAOLIMA · 面试体感墙</small></span>' +
      '</a>' +
      '<nav class="topnav" aria-label="主导航">' +
        '<a href="#/" class="' + (route.view === 'feed' ? 'active' : '') + '">体感墙</a>' +
        '<a href="#/board" class="' + (route.view === 'board' ? 'active' : '') + '">红黑榜</a>' +
        '<a href="#/companies" class="' + (route.view === 'companies' || route.view === 'company' ? 'active' : '') + '">公司库</a>' +
      '</nav>' +
      '<div class="top-actions">' +
        '<button class="search-mini" type="button" data-action="focus-search">' + ICON_SEARCH + ' 搜索公司 / 雷点</button>' +
        '<a class="btn btn-lime" href="#/write">写条体感 <span aria-hidden="true">＋</span></a>' +
      '</div>' +
    '</header>';
  }
  function banner() {
    if (store.mode !== 'offline') return '';
    return '<div class="banner" role="status"><span>云端暂时连不上，当前是<b>离线模式</b>：只能看到本机发布过的内容，你发布的内容也只会保存在本机浏览器里。</span><button type="button" data-action="retry-cloud">重试连接</button></div>';
  }
  function footer() {
    return '<footer class="footer">' +
      '<div>' +
        '<div class="f-brand"><span class="brand-mark sm">马</span> 超离马 · 面试体感墙</div>' +
        '<p class="footer-note">所有评价由用户匿名投稿，仅代表投稿者个人体验，不构成求职建议。请勿在评价中填写真实姓名、电话等隐私信息。演示阶段部分评价为示例数据（示例公司均为虚构）；公司库仅收录公司名称、行业与城市信息，不代表任何评价倾向。</p>' +
        '<p class="footer-disclaimer"><span class="fd-tag">AI 声明</span><span>所有推荐、所有评价都是 AI 个性化生成，不相信的人请不要相信。</span></p>' +
      '</div>' +
      '<div class="footer-links">' +
        '<a href="#/">体感墙</a><a href="#/board">红黑榜</a><a href="#/companies">公司库</a><a href="#/write">写条体感</a>' +
        '<button type="button" data-action="open-feedback">体验反馈</button>' +
      '</div>' +
    '</footer>';
  }
  function mobileNav(route) {
    const v = route.view;
    return '<nav class="mnav" aria-label="底部导航">' +
      '<a href="#/" class="' + (v === 'feed' ? 'on' : '') + '">体感墙</a>' +
      '<a href="#/board" class="' + (v === 'board' ? 'on' : '') + '">红黑榜</a>' +
      '<a href="#/write" class="mnav-write">＋ 写条体感</a>' +
      '<a href="#/companies" class="' + (v === 'companies' || v === 'company' ? 'on' : '') + '">公司库</a>' +
    '</nav>';
  }
  function loadingBlock() {
    return '<div class="feed-grid" style="margin-top:34px">' + '<div class="skel"></div>'.repeat(4) + '</div>';
  }

  /* ---------- 体验反馈入口 ---------- */
  function feedbackFormHtml() {
    const kind = store.feedbackKind || 'idea';
    const kinds = [['idea', '体验建议'], ['bug', '遇到 Bug'], ['feature', '想要新功能'], ['other', '其他']];
    return '<div class="fb-kinds" id="fbKinds">' +
        kinds.map(k => '<button type="button" class="fb-kind ' + (kind === k[0] ? 'on' : '') + '" data-action="fb-kind" data-kind="' + k[0] + '">' + k[1] + '</button>').join('') +
      '</div>' +
      '<textarea id="fbContent" class="fb-textarea" maxlength="600" placeholder="写下你的体验、建议或遇到的问题…（至少 5 个字）"></textarea>' +
      '<div class="fb-row">' +
        '<input id="fbContact" class="fb-contact" type="text" maxlength="60" placeholder="联系方式（选填，邮箱 / 微信）" autocomplete="off">' +
        '<span class="fb-count"><span id="fbCount">0</span>/600</span>' +
      '</div>' +
      '<input id="fbWebsite" class="hp-field" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<button type="button" class="btn btn-lime btn-big" id="fbSubmit" data-action="submit-feedback">提交反馈 →</button>' +
      '<p class="fb-note">反馈不会公开展示，只有站长能看到。请不要填写密码等敏感信息。</p>';
  }
  function feedbackFab() {
    return '<button type="button" class="feedback-fab" data-action="open-feedback" aria-label="体验反馈">' +
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H4l2.4-2.9A8 8 0 1 1 21 12Z"/></svg>' +
        '体验反馈' +
      '</button>' +
      '<div class="fb-overlay" id="feedbackModal" hidden data-action="fb-backdrop">' +
        '<div class="fb-card" role="dialog" aria-modal="true" aria-label="体验反馈">' +
          '<button type="button" class="fb-close" data-action="close-feedback" aria-label="关闭">×</button>' +
          '<div class="fb-head">' +
            '<div class="mono">FEEDBACK · 体验反馈</div>' +
            '<h2>你的意见，可以帮助我们不断迭代优化。</h2>' +
            '<p>用着哪里不顺手？想加什么功能？或者单纯想吐槽一句，都可以写在这里。</p>' +
          '</div>' +
          '<div class="fb-body" id="fbBody">' + feedbackFormHtml() + '</div>' +
        '</div>' +
      '</div>';
  }
  function openFeedback() {
    const m = document.getElementById('feedbackModal');
    if (!m) return;
    const body = document.getElementById('fbBody');
    if (body) body.innerHTML = feedbackFormHtml();
    m.hidden = false;
    requestAnimationFrame(() => m.classList.add('show'));
    setTimeout(() => { const ta = document.getElementById('fbContent'); if (ta) ta.focus(); }, 90);
  }
  function closeFeedback() {
    const m = document.getElementById('feedbackModal');
    if (!m) return;
    m.classList.remove('show');
    setTimeout(() => { if (m && !m.classList.contains('show')) m.hidden = true; }, 200);
  }
  async function submitFeedback() {
    const ta = document.getElementById('fbContent');
    const ct = document.getElementById('fbContact');
    const hp = document.getElementById('fbWebsite');
    const btn = document.getElementById('fbSubmit');
    if (!ta) return;
    if (hp && hp.value.trim()) { toast('提交失败，请稍后再试', 'err'); return; }
    const content = ta.value.trim();
    if (content.length < 5) { toast('再多写几个字吧（至少 5 个字）', 'err'); ta.focus(); return; }
    const last = Number(readLS('mb_fb_last', 0)) || 0;
    if (last && Date.now() - last < 20 * 1000) { toast('刚提交过一条反馈，稍等 20 秒再发（防刷）', 'err'); return; }
    if (store.mode !== 'cloud' || !cloud) { toast('云端暂时连不上，反馈没发出去，稍后再试', 'err'); return; }
    if (btn) { btn.disabled = true; btn.textContent = '提交中…'; }
    try {
      const payload = {
        content: content.slice(0, 1000),
        contact: (ct ? ct.value.trim() : '').slice(0, 100),
        kind: store.feedbackKind || 'idea',
        page: parseRoute().view || 'feed'
      };
      const res = await cloud.database.from('feedbacks').insert(payload);
      if (res.error) throw res.error;
      writeLS('mb_fb_last', Date.now());
      const body = document.getElementById('fbBody');
      if (body) {
        body.innerHTML = '<div class="fb-done"><div class="fb-done-mark">✓</div><h3>收到了，谢谢你的反馈！</h3><p>你的意见会帮助我们不断迭代优化，每一条我们都会认真看完。</p><button type="button" class="btn btn-lime" data-action="close-feedback">关闭</button></div>';
      }
      toast('反馈已提交，谢谢你的意见');
    } catch (ex) {
      console.warn('[mianbi] feedback failed', ex);
      if (btn) { btn.disabled = false; btn.textContent = '提交反馈 →'; }
      toast('反馈没发出去：' + (ex && ex.message ? ex.message : '网络开了小差') + '，稍后再试', 'err');
    }
  }

  function reviewCard(r, i, opts) {
    opts = opts || {};
    const tier = tierOf(r.score);
    const res = RESULTS[r.result] || RESULTS.unknown;
    const rid = String(r.id);
    const votes = opts.preview ? 0 : (store.voteCounts[rid] || 0);
    const voted = !opts.preview && store.voted.has(rid);
    const mine = !opts.preview && store.mine.has(rid);
    const subs = SUBS.map(d => {
      const v = Math.max(1, Math.min(5, Number(r[d.key]) || 3));
      let segs = '';
      for (let n = 1; n <= 5; n++) segs += '<i class="' + (n <= v ? 'on' : '') + '"></i>';
      return '<div class="sub" title="' + d.label + ' ' + v + '/5"><div class="sub-head"><span>' + d.label + '</span><b>' + v + '</b></div><div class="segs">' + segs + '</div></div>';
    }).join('');
    const tags = (r.tags || []).map(tagChip).join('');
    const month = r.interview_month ? esc(String(r.interview_month).replace('-', '.')) + ' 面' : '时间未填';
    const imgs = Array.isArray(r.images) ? r.images.filter(Boolean) : [];
    const imgHtml = imgs.length
      ? '<div class="rv-images' + (imgs.length === 1 ? ' count-1' : '') + '">' + imgs.map((src, idx) =>
          '<button type="button" class="rv-img" data-action="lightbox" data-idx="' + idx + '" ' +
            (opts.preview ? 'data-preview="1"' : 'data-rid="' + esc(rid) + '"') +
            ' aria-label="查看图片 ' + (idx + 1) + '"><img src="' + esc(src) + '" alt="评价配图 ' + (idx + 1) + '" loading="lazy"></button>'
        ).join('') + '</div>'
      : '';
    const author = r.author_name ? '署名 @' + esc(r.author_name) : '匿名';
    const dateTxt = (opts.preview ? '刚刚发布' : fmtDate(r.created_at) + ' 发布') + ' · ' + author;
    const foot = opts.preview
      ? '<div class="rv-foot"><span class="vote-btn voted" aria-hidden="true">' + ICON_UP + ' 有用 <b>0</b></span><span class="rv-time">' + dateTxt + '</span></div>'
      : '<div class="rv-foot">' +
          '<button type="button" class="vote-btn ' + (voted ? 'voted' : '') + '" data-action="vote" data-id="' + esc(rid) + '" ' + (voted ? 'disabled' : '') + ' aria-label="觉得有用">' + ICON_UP + ' 有用 <b>' + votes + '</b></button>' +
          '<span class="rv-time" title="' + timeAgo(r.created_at) + '">' + dateTxt + '</span>' +
          '<a class="rv-more" href="#/company/' + encodeURIComponent(r.company) + '">看这家公司 →</a>' +
        '</div>';
    return '<article class="rv-card tier-' + tier.key + '" style="--i:' + Math.min(i || 0, 9) + '">' +
      '<div class="rv-top">' +
        '<a class="co" href="#/company/' + encodeURIComponent(r.company) + '">' +
          monogram(r.company) +
          '<span class="co-meta"><b>' + esc(r.company) + '</b><span>' + esc([r.industry, r.city].filter(Boolean).join(' · ') || '公司') + '</span></span>' +
        '</a>' +
        '<div class="rv-score"><b>' + fmtScore(r.score) + '</b><span>' + tier.label + '</span></div>' +
      '</div>' +
      '<div class="rv-subline">' +
        '<span class="rv-role">' + esc(r.position || '未填岗位') + '</span>' +
        (r.department ? '<span class="rv-dept">' + esc(r.department) + '</span>' : '') +
        '<i>·</i><span>' + month + '</span><i>·</i>' +
        '<span class="res res-' + res.cls + '">' + res.label + '</span>' +
        (mine ? '<span class="mine-badge">我发的</span>' : '') +
      '</div>' +
      (r.title ? '<h3 class="rv-title">' + esc(r.title) + '</h3>' : '') +
      '<p class="rv-body">' + esc(r.content) + '</p>' +
      imgHtml +
      '<div class="rv-subs">' + subs + '</div>' +
      (tags ? '<div class="rv-tags">' + tags + '</div>' : '') +
      foot +
    '</article>';
  }

  /* ---------- 首页 ---------- */
  function heroStats() {
    const loading = store.mode === 'loading';
    const total = store.reviews.length;
    const catalogCount = companyCatalog().length;
    const hasData = total > 0;
    const avg = hasData ? store.reviews.reduce((s, r) => s + r.score, 0) / total : 0;
    const week = store.reviews.filter(r => Date.now() - new Date(r.created_at).getTime() < 7 * 864e5).length;
    const tier = tierOf(avg);
    const cell = (val, label, color) => '<div class="hs"><b' + (color ? ' style="color:' + color + '"' : '') + '>' + val + '</b><span>' + label + '</span></div>';
    return '<div class="hero-stats">' +
      cell(loading ? '—' : catalogCount, '公司库收录') +
      cell(loading ? '—' : total, '真实体感') +
      cell(loading || !hasData ? '—' : fmtScore(avg), '平均体感分', loading || !hasData ? '' : tier.hex) +
      cell(loading ? '—' : week, '近 7 天新增') +
    '</div>';
  }
  function hotTagButtons() {
    const top = topTagsByType('neg', 4);
    if (!top.length) return '';
    return top.map(item => '<button type="button" class="hot-tag" data-action="hot-tag" data-tag="' + esc(item[0]) + '"># ' + esc(item[0]) + '</button>').join('');
  }
  function vibeCard() {
    const total = store.reviews.length;
    if (store.mode === 'loading') {
      return '<aside class="index-card">' +
        '<div class="index-head"><span>VIBE INDEX · 全网体感温度</span><span class="live"><i></i>LIVE</span></div>' +
        '<div class="index-main"><div class="index-score" style="color:var(--text-3)">—</div><div class="index-meta"><span class="mono">数据加载中…</span></div></div>' +
        '<div class="index-foot"><div class="mini-row"><span class="mono">最雷</span><b>—</b></div><div class="mini-row"><span class="mono">最香</span><b>—</b></div></div>' +
      '</aside>';
    }
    if (!total) {
      return '<aside class="index-card">' +
        '<div class="index-head"><span>VIBE INDEX · 全网体感温度</span><span class="live"><i></i>LIVE</span></div>' +
        '<div class="stamp" aria-hidden="true">差评不删</div>' +
        '<div class="index-main">' +
          '<div class="index-score" style="color:var(--text-3)">—</div>' +
          '<div class="index-meta"><span class="tier-pill" style="--tc:var(--text-2);--tcb:rgba(255,255,255,.06);--tcl:var(--line-strong)">虚位以待</span><span class="mono">暂无体感数据</span></div>' +
        '</div>' +
        '<p class="index-empty-text">墙上还是空的。面完一家，来钉第一条真实体感——你的三分钟，是下一个人的避雷针。</p>' +
        '<a class="btn btn-lime" href="#/write" style="margin-top:16px;width:100%">写第一条体感 →</a>' +
      '</aside>';
    }
    const avg = total ? store.reviews.reduce((s, r) => s + r.score, 0) / total : 0;
    const tier = tierOf(avg);
    const runPct = Math.round(store.reviews.filter(r => r.score < 4).length / total * 100);
    const negTop = topTagsByType('neg', 1)[0];
    const negPct = negTop ? Math.round(negTop[1] / total * 100) : 0;
    const cos = groupCompanies();
    const worst = cos.slice().sort((a, b) => a.avg - b.avg)[0];
    const best = cos.slice().sort((a, b) => b.avg - a.avg)[0];
    const pin = Math.max(3, Math.min(97, avg * 10));
    return '<aside class="index-card">' +
      '<div class="index-head"><span>VIBE INDEX · 全网体感温度</span><span class="live"><i></i>LIVE</span></div>' +
      '<div class="stamp" aria-hidden="true">差评不删</div>' +
      '<div class="index-main">' +
        '<div class="index-score" style="color:' + tier.hex + '">' + fmtScore(avg) + '</div>' +
        '<div class="index-meta tier-' + tier.key + '"><span class="tier-pill">' + tier.label + '</span><span class="mono">/ 10 综合分</span></div>' +
      '</div>' +
      '<div class="index-bar"><span class="pin" style="left:' + pin + '%"></span></div>' +
      '<div class="index-scale"><span>1 快逃</span><span>4 下头</span><span>6.5 还行</span><span>10 香</span></div>' +
      '<div class="index-grid">' +
        '<div class="ig"><b style="color:var(--t-run)">' + runPct + '%</b><span>打出「快逃」的占比</span></div>' +
        '<div class="ig"><b>' + (negTop ? negPct + '%' : '—') + '</b><span>' + (negTop ? '提及「' + esc(negTop[0]) + '」' : '暂无高频雷点') + '</span></div>' +
      '</div>' +
      '<div class="index-foot">' +
        '<div class="mini-row tier-run"><span class="mono">最雷</span><b>' + esc(worst ? worst.name : '—') + '</b>' + (worst ? '<span class="score-chip">' + fmtScore(worst.avg) + '</span>' : '') + '</div>' +
        '<div class="mini-row tier-love"><span class="mono">最香</span><b>' + esc(best ? best.name : '—') + '</b>' + (best ? '<span class="score-chip">' + fmtScore(best.avg) + '</span>' : '') + '</div>' +
      '</div>' +
    '</aside>';
  }
  function tickerHtml() {
    const items = store.reviews.slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 10);
    if (!items.length) return '';
    const one = items.map(r => {
      const t = tierOf(r.score);
      const text = (r.title || r.content || '').slice(0, 26);
      return '<span class="tk-item"><b style="color:' + t.hex + '">' + fmtScore(r.score) + '</b><em>' + esc(r.company) + ' · ' + esc(r.position || '面试') + '</em><span>' + esc(text) + (text.length >= 26 ? '…' : '') + '</span></span>';
    }).join('');
    return '<div class="ticker" aria-hidden="true"><div class="ticker-track"><div class="tk-group">' + one + '</div><div class="tk-group">' + one + '</div></div></div>';
  }
  function feedSectionHtml() {
    const loading = store.mode === 'loading';
    const list = filteredReviews();
    const total = store.reviews.length;
    const f = store.feed;
    const tabs = [['new', '最新'], ['worst', '最雷'], ['best', '最香'], ['helpful', '最多有用']];
    const negTop = topTagsByType('neg', 9).map(item => item[0]);
    const chips = [];
    chips.push('<button type="button" class="fchip ' + (!f.tag && !f.onlyMine ? 'on' : '') + '" data-action="tag-filter" data-tag="">全部</button>');
    negTop.forEach(t => {
      chips.push('<button type="button" class="fchip ' + (f.tag === t ? 'on' : '') + '" data-action="tag-filter" data-tag="' + esc(t) + '">' + esc(t) + '</button>');
    });
    const mineCount = store.reviews.filter(r => store.mine.has(String(r.id))).length;
    if (mineCount) {
      chips.push('<button type="button" class="fchip mine ' + (f.onlyMine ? 'on' : '') + '" data-action="only-mine">我发的 ' + mineCount + '</button>');
    }
    const today = todayStr();
    const dateRow = '<div class="filter-row date-row">' +
      '<span class="date-label">发布日期</span>' +
      [['all', '全部时间'], ['7', '近 7 天'], ['30', '近 30 天'], ['90', '近 90 天']].map(p =>
        '<button type="button" class="fchip ' + (f.datePreset === p[0] ? 'on' : '') + '" data-action="date-preset" data-preset="' + p[0] + '">' + p[1] + '</button>').join('') +
      '<span class="date-inputs"><input type="date" id="feedFrom" value="' + esc(f.dateFrom) + '" max="' + today + '" aria-label="发布日期起"><span>至</span><input type="date" id="feedTo" value="' + esc(f.dateTo) + '" max="' + today + '" aria-label="发布日期止"></span>' +
      ((f.dateFrom || f.dateTo) ? '<button type="button" class="link-btn" data-action="clear-date">清除日期</button>' : '') +
    '</div>';
    const q = f.query.trim();
    const metaBits = [];
    if (q) metaBits.push('搜索「' + esc(q) + '」');
    if (f.tag) metaBits.push('标签 #' + esc(f.tag));
    if (f.dateFrom || f.dateTo) metaBits.push('发布 ' + (f.dateFrom || '最早') + ' ~ ' + (f.dateTo || today));
    if (f.onlyMine) metaBits.push('只看我发的');
    const clearBtn = metaBits.length ? '<button type="button" class="link-btn" data-action="clear-filters">清除筛选</button>' : '';
    let body;
    if (loading) {
      body = '<div class="feed-grid">' + '<div class="skel"></div>'.repeat(6) + '</div>';
    } else if (list.length) {
      body = '<div class="feed-grid">' + list.map((r, i) => reviewCard(r, i)).join('') + '</div>';
    } else if (metaBits.length) {
      body = '<div class="empty"><b>没有匹配的体感</b><span>换个关键词、标签或日期范围试试。</span><button type="button" class="btn btn-lime" data-action="clear-filters">清除筛选</button></div>';
    } else {
      body = '<div class="empty"><b>体感墙还是空的</b><span>面完一家，来钉第一条真实体感。</span><a class="btn btn-lime" href="#/write">写第一条体感</a></div>';
    }
    return '<section class="feed" id="feedSection">' +
      '<div class="section-head">' +
        '<div><div class="mono">THE WALL · 真实体感</div><h2>体感墙<sup>' + total + '</sup></h2></div>' +
        '<div class="tabs" role="tablist">' + tabs.map(t => '<button type="button" class="' + (f.sort === t[0] ? 'on' : '') + '" data-action="sort" data-sort="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>' +
      '</div>' +
      '<div class="filter-row">' + chips.join('') + '</div>' +
      dateRow +
      '<div class="feed-meta"><span>' + (loading ? '正在加载真实体感…' : ('共 ' + list.length + ' 条' + (metaBits.length ? ' · ' + metaBits.join(' · ') : ''))) + '</span>' + clearBtn + '</div>' +
      body +
    '</section>';
  }
  function ctaBand() {
    return '<section class="cta-band">' +
      '<div><h2>被坑了？别憋着。</h2><p>三分钟写一条，可能就帮下一个人省掉三轮面试。</p></div>' +
      '<a class="btn" href="#/write">写条体感 →</a>' +
    '</section>';
  }
  function viewFeed() {
    return '<section class="hero">' +
      '<div class="hero-copy">' +
        '<div class="eyebrow"><span class="dot"></span> REAL INTERVIEW VIBES · 匿名投稿 · 差评不删</div>' +
        '<h1>公司面完你，<br>你来<span class="hl">面它</span>。</h1>' +
        '<p class="hero-sub">面试官什么态度、流程拖多久、JD 和薪资差多少——把真实体感记下来。<br>你的三分钟，是下一个人的避雷针。</p>' +
        '<div class="searchbox">' + ICON_SEARCH +
          '<input id="searchInput" type="text" placeholder="搜公司、岗位、雷点，比如「已读不回」" value="' + esc(store.feed.query) + '" autocomplete="off" aria-label="搜索体感">' +
          '<kbd>/</kbd>' +
        '</div>' +
        '<div class="hot-tags"><span>高频雷点</span>' + hotTagButtons() + '</div>' +
        heroStats() +
      '</div>' +
      vibeCard() +
    '</section>' +
    tickerHtml() +
    '<div id="feedSectionWrap">' + feedSectionHtml() + '</div>' +
    ctaBand();
  }
  function rerenderFeed() {
    const wrap = $('#feedSectionWrap');
    if (wrap) { wrap.innerHTML = feedSectionHtml(); return; }
    const sec = $('#feedSection');
    if (sec) sec.outerHTML = feedSectionHtml();
  }

  /* ---------- 红黑榜 ---------- */
  function rankRow(c, idx) {
    const t = tierOf(c.avg);
    const topTags = c.tags.slice(0, 2).map(item => '#' + item[0]).join(' ');
    return '<a class="rank-row tier-' + t.key + (idx < 3 ? ' top' : '') + '" href="#/company/' + encodeURIComponent(c.name) + '">' +
      '<span class="rank-no">' + pad2(idx + 1) + '</span>' +
      monogram(c.name) +
      '<span class="rank-main"><b>' + esc(c.name) + '</b><span>' + c.n + ' 条体感' + (topTags ? ' · ' + esc(topTags) : '') + '</span></span>' +
      '<span class="rank-score"><b>' + fmtScore(c.avg) + '</b><small>' + t.label + '</small></span>' +
      '<span class="rank-bar"><i style="width:' + (c.avg * 10) + '%"></i></span>' +
    '</a>';
  }
  function viewBoard() {
    const head = '<div class="page-head">' +
      '<div class="mono">RED &amp; BLACK LIST · 数据说话</div>' +
      '<h1>红黑榜</h1>' +
      '<p>每一个分数，都是面过的人一条一条打出来的。不吹不黑，只呈现真实体感。</p>' +
    '</div>';
    if (store.mode === 'loading') {
      return '<section class="board">' + head + loadingBlock() + '</section>';
    }
    const all = groupCompanies();
    if (!all.length) {
      return '<section class="board">' + head + '<div class="empty"><b>还没有公司上榜</b><span>先去写第一条体感。</span><a class="btn btn-lime" href="#/write">写条体感</a></div></section>';
    }
    const cityCount = {};
    all.forEach(c => { if (c.city) cityCount[c.city] = (cityCount[c.city] || 0) + 1; });
    const cities = ['全部'].concat(Object.keys(cityCount).sort((a, b) => cityCount[b] - cityCount[a]));
    const city = cities.indexOf(store.boardCity) >= 0 ? store.boardCity : '全部';
    const cos = all.filter(c => city === '全部' || c.city === city);
    const black = cos.slice().sort((a, b) => a.avg - b.avg).slice(0, 6);
    const red = cos.slice().sort((a, b) => b.avg - a.avg).slice(0, 6);
    const pool = cos.filter(c => c.n >= 2);
    const awards = [];
    if (pool.length) {
      awards.push({ title: '最不尊重人奖', dim: 'attitude', unit: '尊重度', pick: minBy(pool, c => c.subs.attitude) });
      awards.push({ title: '最会画饼奖', dim: 'sincerity', unit: '真诚度', pick: minBy(pool, c => c.subs.sincerity) });
      awards.push({ title: '最拖沓奖', dim: 'efficiency', unit: '效率', pick: minBy(pool, c => c.subs.efficiency) });
      awards.push({ title: '最专业面试官奖', dim: 'professionalism', unit: '专业度', pick: maxBy(pool, c => c.subs.professionalism) });
      awards.push({ title: '反馈最及时奖', dim: 'feedback', unit: '反馈', pick: maxBy(pool, c => c.subs.feedback) });
    }
    return '<section class="board">' + head +
      '<div class="filter-row">' + cities.map(c => '<button type="button" class="fchip ' + (city === c ? 'on' : '') + '" data-action="board-city" data-city="' + esc(c) + '">' + esc(c) + '</button>').join('') + '</div>' +
      '<div class="board-grid">' +
        '<div class="board-col board-black">' +
          '<div class="board-col-head"><span class="flag">黑榜</span><span class="mono">体感最差 TOP 6</span></div>' +
          (black.length ? black.map((c, i) => rankRow(c, i)).join('') : '<div class="empty" style="margin:10px"><span>这个城市还没有上榜公司</span></div>') +
        '</div>' +
        '<div class="board-col board-red">' +
          '<div class="board-col-head"><span class="flag">红榜</span><span class="mono">体感最好 TOP 6</span></div>' +
          (red.length ? red.map((c, i) => rankRow(c, i)).join('') : '<div class="empty" style="margin:10px"><span>这个城市还没有上榜公司</span></div>') +
        '</div>' +
      '</div>' +
      (awards.length ? '<div class="awards">' +
        '<div class="awards-head"><h2>单项奖</h2><span class="mono">至少 2 条体感的公司才有资格参评</span></div>' +
        '<div class="award-grid">' + awards.map((a, i) => {
          const t = tierOf(a.pick.avg);
          return '<div class="award tier-' + t.key + '">' +
            '<span class="aw-idx">AWARD ' + pad2(i + 1) + '</span>' +
            '<h3>' + a.title + '</h3>' +
            '<a href="#/company/' + encodeURIComponent(a.pick.name) + '">' + esc(a.pick.name) + ' →</a>' +
            '<div class="aw-val">' + fmtScore(a.pick.subs[a.dim]) + '<small>/ 5 ' + a.unit + '</small></div>' +
          '</div>';
        }).join('') + '</div>' +
      '</div>' : '') +
      '<p class="ai-note">以上推荐与评价均为 AI 个性化生成，不相信的人请不要相信。</p>' +
    '</section>';
  }

  /* ---------- 公司库 ---------- */
  function companyCard(c) {
    const t = tierOf(c.avg);
    const top = c.tags.slice(0, 2).map(item => '#' + item[0]).join(' ');
    return '<a class="co-card tier-' + t.key + '" href="#/company/' + encodeURIComponent(c.name) + '">' +
      '<div class="co-card-top">' +
        monogram(c.name, 'lg') +
        '<div class="co-card-score"><b>' + fmtScore(c.avg) + '</b><span>' + t.label + ' · ' + c.n + ' 条</span></div>' +
      '</div>' +
      '<div><h3>' + esc(c.name) + '</h3><div class="co-sub">' + esc([c.industry, c.city].filter(Boolean).join(' · ') || '公司') + '</div></div>' +
      '<div class="co-bar"><i style="width:' + (c.avg * 10) + '%"></i></div>' +
      '<div class="co-tags">' + (top ? '高频：' + esc(top) : '暂无标签') + '</div>' +
    '</a>';
  }
  function companyMiniCard(c) {
    return '<a class="co-mini" href="#/write?company=' + encodeURIComponent(c.name) + '" title="给 ' + esc(c.name) + ' 写第一条体感">' +
      monogram(c.name) +
      '<span class="co-mini-main"><b>' + esc(c.name) + '</b><small>' + esc([c.industry, c.city].filter(Boolean).join(' · ')) + '</small></span>' +
      '<span class="co-mini-plus" aria-hidden="true">＋</span>' +
    '</a>';
  }
  function libContentHtml() {
    const q = store.libQuery.trim().toLowerCase();
    const catalog = companyCatalog();
    const indCount = {};
    catalog.forEach(c => { if (c.industry) indCount[c.industry] = (indCount[c.industry] || 0) + 1; });
    const inds = ['全部'].concat(Object.keys(indCount).sort((a, b) => indCount[b] - indCount[a]));
    const ind = inds.indexOf(store.industry) >= 0 ? store.industry : '全部';
    const match = (c) => (ind === '全部' || c.industry === ind) && (!q || (c.name + ' ' + c.industry + ' ' + c.city).toLowerCase().indexOf(q) >= 0);
    const list = catalog.filter(match);
    const richMap = new Map(groupCompanies().map(s => [s.name, s]));
    const reviewed = list.filter(c => c.reviewed > 0).map(c => richMap.get(c.name)).filter(Boolean).sort((a, b) => b.n - a.n || a.avg - b.avg);
    const unreviewed = list.filter(c => !c.reviewed);
    let html = '<div class="feed-meta"><span>共 ' + list.length + ' 家 · 已有体感 ' + reviewed.length + ' 家 · 待解锁 ' + unreviewed.length + ' 家</span>' +
      ((q || ind !== '全部') ? '<button type="button" class="link-btn" data-action="clear-lib">清除筛选</button>' : '') + '</div>';
    if (!list.length) {
      return html + '<div class="empty"><b>没有匹配的公司</b><span>换个关键词试试；写评价时也可以直接输入公司名，发布后自动收录。</span><a class="btn btn-lime" href="#/write">写条体感</a></div>';
    }
    if (reviewed.length) {
      html += '<div class="co-grid">' + reviewed.map(companyCard).join('') + '</div>';
    }
    if (unreviewed.length) {
      html += '<div class="lib-sec-head"><span class="mono">COMPANY LIBRARY</span><h3>公司库 · 等你写第一条 <small>' + unreviewed.length + ' 家</small></h3><span class="lib-hint">点公司直接去写体感</span></div>' +
        '<div class="co-mini-grid">' + unreviewed.map(companyMiniCard).join('') + '</div>';
    }
    return html;
  }
  function rerenderLib() {
    const el = $('#libContent');
    if (el) el.innerHTML = libContentHtml();
  }
  function viewCompanies() {
    const head = '<div class="page-head">' +
      '<div class="mono">COMPANY LIBRARY · 公司库</div>' +
      '<h1>先查一查，再决定去不去。</h1>' +
      '<p>已整理市面上常见公司，按行业分栏。有体感的看评分和雷点，没体感的点一下就能写第一条；写评价时也能直接从公司库、岗位库里选。</p>' +
    '</div>';
    if (store.mode === 'loading') {
      return '<section class="companies">' + head + loadingBlock() + '</section>';
    }
    const catalog = companyCatalog();
    const indCount = {};
    catalog.forEach(c => { if (c.industry) indCount[c.industry] = (indCount[c.industry] || 0) + 1; });
    const inds = ['全部'].concat(Object.keys(indCount).sort((a, b) => indCount[b] - indCount[a]));
    const ind = inds.indexOf(store.industry) >= 0 ? store.industry : '全部';
    return '<section class="companies">' + head +
      '<div class="searchbox lib-search">' + ICON_SEARCH +
        '<input id="libSearch" type="text" placeholder="搜公司名 / 行业 / 城市，比如「字节」「游戏」" value="' + esc(store.libQuery) + '" autocomplete="off" aria-label="搜索公司库">' +
      '</div>' +
      '<div class="filter-row">' + inds.map(x => '<button type="button" class="fchip ' + (ind === x ? 'on' : '') + '" data-action="ind-filter" data-ind="' + esc(x) + '">' + esc(x) + (x === '全部' ? '' : ' ' + indCount[x]) + '</button>').join('') + '</div>' +
      '<div id="libContent">' + libContentHtml() + '</div>' +
    '</section>';
  }

  /* ---------- 公司页 ---------- */
  function buildHist(reviews) {
    const buckets = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    reviews.forEach(r => {
      const b = Math.max(1, Math.min(10, Math.round(r.score)));
      buckets[b] += 1;
    });
    const max = Math.max.apply(null, buckets.slice(1)) || 1;
    let html = '';
    for (let b = 1; b <= 10; b++) {
      const cnt = buckets[b];
      const h = cnt ? Math.max(8, Math.round(cnt / max * 100)) : 3;
      const color = cnt ? tierOf(b).hex : 'rgba(255,255,255,.08)';
      html += '<div class="h-col" title="' + b + ' 分：' + cnt + ' 条"><div class="h-bar" style="height:' + h + '%;background:' + color + (cnt ? '' : ';opacity:.5') + '"></div><span class="h-lab">' + b + '</span></div>';
    }
    return html;
  }
  function viewCompany(name) {
    const back = '<a class="back-link" href="#/companies">← 公司库</a>';
    if (store.mode === 'loading') {
      return '<section class="company-page">' + back + loadingBlock() + '</section>';
    }
    const c = groupCompanies().find(x => x.name === name);
    if (!c) {
      return '<section class="company-page">' + back +
        '<div class="empty" style="margin-top:36px"><b>还没有「' + esc(name || '这家公司') + '」的体感</b><span>你可能是第一个面过它的人。</span><a class="btn btn-lime" href="#/write?company=' + encodeURIComponent(name || '') + '">写第一条体感</a></div>' +
      '</section>';
    }
    const t = tierOf(c.avg);
    const sort = store.companySort;
    const rs = c.reviews.slice();
    if (sort === 'new') rs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    else if (sort === 'worst') rs.sort((a, b) => a.score - b.score);
    else if (sort === 'best') rs.sort((a, b) => b.score - a.score);
    else if (sort === 'helpful') rs.sort((a, b) => (store.voteCounts[String(b.id)] || 0) - (store.voteCounts[String(a.id)] || 0));
    const dims = SUBS.map(d => {
      const v = c.subs[d.key];
      return '<div class="dim-row"><span class="dim-name">' + d.label + '</span><div class="dim-track"><i style="width:' + (v / 5 * 100).toFixed(1) + '%"></i></div><span class="dim-val">' + fmtScore(v) + '<small>/5</small></span></div>';
    }).join('');
    const cloudTags = c.tags.map(item => '<span class="tag cloud-tag tag-' + (TAG_TYPE[item[0]] || 'neu') + '">' + esc(item[0]) + '<b>' + item[1] + '</b></span>').join('');
    const deptCount = {};
    c.reviews.forEach(r => { if (r.department) deptCount[r.department] = (deptCount[r.department] || 0) + 1; });
    const deptList = Object.keys(deptCount).map(k => [k, deptCount[k]]).sort((a, b) => b[1] - a[1]);
    const sameInd = groupCompanies().filter(x => x.name !== c.name && c.industry && x.industry === c.industry).sort((a, b) => b.n - a.n).slice(0, 4);
    const tabs = [['new', '最新'], ['worst', '最雷'], ['best', '最香'], ['helpful', '最多有用']];
    return '<section class="company-page tier-' + t.key + '">' +
      back +
      '<div class="co-hero">' +
        '<div class="co-hero-left">' +
          monogram(c.name, 'lg') +
          '<div><h1>' + esc(c.name) + '</h1><div class="co-meta-line">' + esc([c.industry, c.city].filter(Boolean).join(' · ') || '公司') + ' · ' + c.n + ' 条真实体感</div></div>' +
        '</div>' +
        '<div class="co-hero-right">' +
          '<div class="co-big-score">' + fmtScore(c.avg) + '</div>' +
          '<div class="score-side"><span class="tier-pill">' + t.label + '</span><span class="mono">综合体感 / 10</span></div>' +
          '<a class="btn btn-lime" href="#/write?company=' + encodeURIComponent(c.name) + '">我也面过 · 写一条</a>' +
        '</div>' +
      '</div>' +
      '<div class="co-panels">' +
        '<div class="panel"><h3>分项体感 <small>/ 5 分 · 面过的人怎么打分</small></h3>' + dims + '</div>' +
        '<div class="panel">' +
          '<h3>高频标签 <small>' + c.tags.length + ' 个</small></h3>' +
          '<div class="tag-cloud">' + (cloudTags || '<span class="co-sub">还没有标签</span>') + '</div>' +
          (deptList.length ? '<h3 style="margin-top:26px">面试部门 <small>' + deptList.length + ' 个</small></h3><div class="tag-cloud">' + deptList.map(item => '<span class="tag cloud-tag tag-neu">' + esc(item[0]) + '<b>' + item[1] + '</b></span>').join('') + '</div>' : '') +
          '<h3 style="margin-top:26px">分数分布 <small>' + c.n + ' 条</small></h3>' +
          '<div class="hist">' + buildHist(c.reviews) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="co-reviews">' +
        '<div class="section-head">' +
          '<div><div class="mono">ALL REVIEWS</div><h2>这家公司的全部体感<sup>' + c.n + '</sup></h2></div>' +
          '<div class="tabs">' + tabs.map(tb => '<button type="button" class="' + (sort === tb[0] ? 'on' : '') + '" data-action="company-sort" data-sort="' + tb[0] + '">' + tb[1] + '</button>').join('') + '</div>' +
        '</div>' +
        '<div class="feed-grid">' + rs.map((r, i) => reviewCard(r, i)).join('') + '</div>' +
      '</div>' +
      (sameInd.length ? '<div class="same-ind"><div class="mono">同行业其他公司</div><div class="same-ind-row">' + sameInd.map(x => {
        const tt = tierOf(x.avg);
        return '<a class="mini-co tier-' + tt.key + '" href="#/company/' + encodeURIComponent(x.name) + '">' + monogram(x.name) + '<span><b>' + esc(x.name) + '</b><small>' + fmtScore(x.avg) + ' · ' + tt.label + '</small></span></a>';
      }).join('') + '</div></div>' : '') +
    '</section>';
  }

  /* ---------- 写评价 ---------- */
  function newDraft(prefill) {
    return {
      company: (prefill && prefill.company) || '',
      department: '',
      position: '',
      city: '',
      industry: '',
      interview_month: curMonth(),
      result: 'pending',
      score: 5,
      attitude: 3,
      efficiency: 3,
      professionalism: 3,
      sincerity: 3,
      feedback: 3,
      tags: [],
      title: '',
      content: '',
      anonymous: true,
      author_name: '',
      images: [],
      startedAt: Date.now()
    };
  }
  function prefillDraftCompany(d, name) {
    const c = name ? companyCatalog().find(x => x.name === name.trim()) : null;
    if (c) {
      if (c.industry && !d.industry) d.industry = c.industry;
      if (c.city && !d.city) d.city = c.city;
    }
    return d;
  }
  function previewCardHtml() {
    const d = store.draft;
    const r = {
      id: 'preview',
      company: d.company.trim() || '公司名称',
      department: d.department.trim(),
      position: d.position.trim() || '面试岗位',
      city: d.city,
      industry: d.industry,
      interview_month: d.interview_month,
      result: d.result,
      score: d.score,
      attitude: d.attitude,
      efficiency: d.efficiency,
      professionalism: d.professionalism,
      sincerity: d.sincerity,
      feedback: d.feedback,
      tags: d.tags,
      title: d.title.trim(),
      content: d.content.trim() || '在这里写下你的面试经历：几轮面试、面试官什么态度、流程快不快、最后有没有结果。写具体一点，下一个人才知道要不要去。',
      author_name: d.anonymous ? '' : d.author_name.trim(),
      images: d.images.map(x => x.dataUrl),
      created_at: new Date().toISOString()
    };
    return reviewCard(r, 0, { preview: true });
  }
  function imgThumbsHtml() {
    const d = store.draft;
    if (!d || !d.images.length) return '';
    return d.images.map((im, idx) =>
      '<div class="img-thumb"><img src="' + esc(im.dataUrl) + '" alt="已选图片 ' + (idx + 1) + '"><button type="button" class="img-del" data-action="img-remove" data-idx="' + idx + '" aria-label="移除图片">×</button></div>'
    ).join('');
  }
  /* 客户端压缩：最长边 1080，JPEG，压到 340KB 以内；失败则提示 */
  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('读取图片失败'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('图片无法解析'));
        img.onload = () => {
          try {
            const maxSide = 1080;
            let w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
            const scale = Math.min(1, maxSide / Math.max(w, h));
            w = Math.max(1, Math.round(w * scale));
            h = Math.max(1, Math.round(h * scale));
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            let q = 0.72;
            let out = canvas.toDataURL('image/jpeg', q);
            let guard = 0;
            while (out.length > 340000 && guard < 4) { q -= 0.12; guard++; out = canvas.toDataURL('image/jpeg', q); }
            if (out.length > 440000) { reject(new Error('图片太大，换一张小一点的')); return; }
            resolve({ dataUrl: out });
          } catch (e) { reject(e); }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
  async function handleImageFiles(fileList) {
    const d = store.draft;
    if (!d) return;
    const files = Array.prototype.slice.call(fileList || []);
    if (!files.length) return;
    const room = MAX_IMAGES - d.images.length;
    if (room <= 0) { toast('最多上传 ' + MAX_IMAGES + ' 张图片'); return; }
    const accepted = [];
    for (const f of files) {
      if (accepted.length >= room) { toast('最多上传 ' + MAX_IMAGES + ' 张图片，多余的已忽略'); break; }
      if (!/^image\/(jpeg|png|webp|gif)$/.test(f.type || '')) { toast('只支持 JPG / PNG / WebP / GIF 图片', 'err'); continue; }
      if (f.size > MAX_IMG_BYTES) { toast('单张图片不能超过 5MB', 'err'); continue; }
      try {
        accepted.push(await compressImage(f));
      } catch (err) {
        toast(err && err.message ? err.message : '图片处理失败', 'err');
      }
    }
    if (accepted.length) {
      d.images = d.images.concat(accepted).slice(0, MAX_IMAGES);
      renderImgThumbs();
      updatePreview();
    }
  }
  function renderImgThumbs() {
    const picker = document.querySelector('.img-picker');
    if (!picker || !store.draft) return;
    const d = store.draft;
    const oldInput = document.getElementById('fImages');
    picker.innerHTML =
      '<div class="img-thumbs" id="imgThumbs">' + imgThumbsHtml() + '</div>' +
      (d.images.length >= MAX_IMAGES ? '' : '<button type="button" class="img-add" data-action="pick-images">＋<br>添加图片</button>') +
      '<input type="file" id="fImages" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden>';
    if (oldInput && oldInput.files && oldInput.files.length) oldInput.value = '';
  }
  function openLightbox(src) {
    closeLightbox();
    const el = document.createElement('div');
    el.id = 'lightbox';
    el.className = 'lightbox';
    el.setAttribute('data-action', 'close-lightbox');
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', '图片预览');
    el.innerHTML = '<img src="' + esc(src) + '" alt="评价配图"><button type="button" class="lb-close" aria-label="关闭">×</button>';
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
  }
  function closeLightbox() {
    const el = document.getElementById('lightbox');
    if (el) el.remove();
  }
  function tagPickerHtml() {
    const d = store.draft;
    const chip = (t) => '<button type="button" class="pick-chip ' + (d.tags.indexOf(t) >= 0 ? 'on' : '') + '" data-action="chip-toggle" data-tag="' + esc(t) + '">' + esc(t) + '</button>';
    const custom = d.tags.filter(t => !TAG_TYPE[t]);
    return '<div class="tag-pick" id="tagPicker">' +
      '<div class="tag-pick-group"><span class="tag-group-name mono">雷点</span><div class="chips">' + NEG_TAGS.map(chip).join('') + '</div></div>' +
      '<div class="tag-pick-group"><span class="tag-group-name mono">好评</span><div class="chips">' + POS_TAGS.map(chip).join('') + '</div></div>' +
      '<div class="tag-pick-group"><span class="tag-group-name mono">自定义</span>' +
        '<div class="chips">' + custom.map(chip).join('') +
          '<div class="custom-tag-row"><input id="customTag" type="text" maxlength="8" placeholder="自己加一个，最多 8 字" autocomplete="off"><button type="button" class="btn btn-ghost" data-action="add-custom-tag">添加</button></div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }
  function viewWrite(route) {
    const pref = (route.query.company || '').trim();
    if (!store.draft) store.draft = prefillDraftCompany(newDraft({ company: pref }), pref);
    else if (pref && store.draft.company !== pref) store.draft = prefillDraftCompany(newDraft({ company: pref }), pref);
    const d = store.draft;
    const tier = tierOf(d.score);
    const seg = [['offer', '拿到 Offer'], ['reject', '挂了'], ['ghost', '无回音'], ['pending', '流程中']];
    const subRows = SUBS.map(dm =>
      '<div class="sub-row">' +
        '<div class="sub-label"><b>' + dm.label + '</b><span>' + dm.hint + '</span></div>' +
        '<div class="sub-picker" role="group" aria-label="' + dm.label + '">' +
          [1, 2, 3, 4, 5].map(n => '<button type="button" class="sub-btn ' + (d[dm.key] === n ? 'on' : '') + '" data-action="sub-set" data-sub="' + dm.key + '" data-val="' + n + '" aria-pressed="' + (d[dm.key] === n) + '">' + n + '</button>').join('') +
        '</div>' +
      '</div>').join('');
    return '<section class="write-page">' +
      '<div class="write-head">' +
        '<div class="mono">POST YOUR VIBE · 匿名或署名投稿</div>' +
        '<h1>把你的体感，钉在墙上。</h1>' +
        '<p>可匿名、可署名 · 不可修改删除 · 只写真实经历，别带姓名、电话等隐私信息。</p>' +
      '</div>' +
      '<div class="write-grid">' +
        '<form class="write-form" id="writeForm" novalidate autocomplete="off">' +
          '<input id="fWebsite" class="hp-field" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">' +
          '<div class="fblock">' +
            '<div class="fblock-head"><span class="step mono">01</span><h2>面的是哪家</h2></div>' +
            '<div class="field-grid">' +
              '<div class="field company-field"><label for="fCompany">公司<em>*</em></label>' +
                '<input id="fCompany" class="pick-input" type="text" maxlength="30" placeholder="点这里从公司库选，或直接输入" value="' + esc(d.company) + '" autocomplete="off" data-action="open-company-panel">' +
                '<div class="suggest company-panel" id="companySuggest" hidden></div>' +
              '</div>' +
              '<div class="field dept-field"><label for="fDept">面试部门</label>' +
                '<input id="fDept" class="pick-input" type="text" maxlength="40" placeholder="选填，比如：增长产品部 / 抖音电商" value="' + esc(d.department) + '" autocomplete="off" data-action="open-dept-panel">' +
                '<div class="suggest dept-panel" id="deptSuggest" hidden></div>' +
              '</div>' +
              '<div class="field position-field"><label for="fPosition">面试岗位<em>*</em></label>' +
                '<input id="fPosition" class="pick-input" type="text" maxlength="40" placeholder="从岗位库按细分栏选，或直接输入" value="' + esc(d.position) + '" autocomplete="off" data-action="open-position-panel">' +
                '<div class="suggest pos-panel" id="positionSuggest" hidden></div>' +
              '</div>' +
              '<div class="field"><label for="fCity">城市</label><select id="fCity"><option value="">选填</option>' + CITIES.map(c => '<option value="' + esc(c) + '"' + (d.city === c ? ' selected' : '') + '>' + esc(c) + '</option>').join('') + '</select></div>' +
              '<div class="field"><label for="fIndustry">行业</label><select id="fIndustry"><option value="">选填</option>' + INDUSTRIES.map(c => '<option value="' + esc(c) + '"' + (d.industry === c ? ' selected' : '') + '>' + esc(c) + '</option>').join('') + '</select></div>' +
              '<div class="field"><label for="fMonth">面试时间</label><input id="fMonth" type="month" value="' + esc(d.interview_month) + '" min="2018-01" max="' + curMonth() + '"></div>' +
              '<div class="field full"><label>面试结果</label><div class="seg" id="resultSeg">' + seg.map(s => '<button type="button" class="' + (d.result === s[0] ? 'on' : '') + '" data-action="result-set" data-val="' + s[0] + '">' + s[1] + '</button>').join('') + '</div></div>' +
            '</div>' +
          '</div>' +
          '<div class="fblock">' +
            '<div class="fblock-head"><span class="step mono">02</span><h2>整体体感</h2><span class="hint">1 = 快逃，10 = 神仙</span></div>' +
            '<div class="score-picker tier-' + tier.key + '" id="scorePicker">' +
              '<div class="score-picker-top">' +
                '<div class="score-big" id="scoreBig">' + fmtScore(d.score) + '</div>' +
                '<div class="score-info"><span class="tier-pill" id="scoreTier">' + tier.label + '</span><span id="scoreDesc">' + tier.desc + '</span></div>' +
              '</div>' +
              '<input type="range" id="scoreRange" min="1" max="10" step="0.5" value="' + d.score + '" style="--p:' + ((d.score - 1) / 9 * 100).toFixed(1) + '%" aria-label="整体体感分">' +
              '<div class="score-scale"><span>1 · 快逃</span><span>4 · 下头</span><span>6.5 · 还行</span><span>10 · 香</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="fblock">' +
            '<div class="fblock-head"><span class="step mono">03</span><h2>分项体感</h2><span class="hint">1 很差 · 5 很好，拿不准就留在 3</span></div>' +
            '<div class="sub-list">' + subRows + '</div>' +
          '</div>' +
          '<div class="fblock">' +
            '<div class="fblock-head"><span class="step mono">04</span><h2>贴上标签</h2><span class="hint">最多 8 个</span></div>' +
            tagPickerHtml() +
          '</div>' +
          '<div class="fblock">' +
            '<div class="fblock-head"><span class="step mono">05</span><h2>说两句</h2><span class="hint">具体一点，更有参考价值</span></div>' +
            '<div class="sign-row" id="signRow">' +
              '<span class="sign-label">署名方式</span>' +
              '<div class="seg sign-seg" id="signSeg">' +
                '<button type="button" class="' + (d.anonymous ? 'on' : '') + '" data-action="sign-set" data-val="anon">匿名发布</button>' +
                '<button type="button" class="' + (!d.anonymous ? 'on' : '') + '" data-action="sign-set" data-val="named">署名发布</button>' +
              '</div>' +
              '<input id="fAuthor" class="sign-input" type="text" maxlength="12" placeholder="你的昵称，最多 12 字" value="' + esc(d.author_name) + '"' + (d.anonymous ? ' hidden' : '') + ' autocomplete="off">' +
            '</div>' +
            '<div class="field-grid">' +
              '<div class="field full"><label for="fTitle">一句话总结</label><input id="fTitle" type="text" maxlength="40" placeholder="比如：面了四轮，最后连个拒信都没有" value="' + esc(d.title) + '"></div>' +
              '<div class="field full"><label for="fContent">面试经过<em>*</em></label>' +
                '<textarea id="fContent" maxlength="800" placeholder="写清楚：面了什么岗、几轮、发生了什么、最后结果。&#10;比如：一面面试官挺正常，二面开始画风突变……">' + esc(d.content) + '</textarea>' +
                '<div class="counter"><span id="contentCount">' + d.content.length + '</span> / 800</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="fblock">' +
            '<div class="fblock-head"><span class="step mono">06</span><h2>加点现场图</h2><span class="hint">选填 · 最多 3 张 · 自动压缩</span></div>' +
            '<div class="img-picker">' +
              '<div class="img-thumbs" id="imgThumbs">' + imgThumbsHtml() + '</div>' +
              (d.images.length >= MAX_IMAGES ? '' : '<button type="button" class="img-add" data-action="pick-images">＋<br>添加图片</button>') +
              '<input type="file" id="fImages" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden>' +
            '</div>' +
            '<p class="img-tip">可以传面试邀约截图、JD 对比、流程邮件等，记得打码姓名、电话等隐私。单张不超过 5MB，会自动压缩。</p>' +
          '</div>' +
          '<button type="submit" class="btn btn-lime btn-big" id="submitBtn">发布，钉上墙 →</button>' +
          '<p class="form-note">发布即代表你确认这是真实经历。评价不可修改或删除，请手下留情，也请对自己说的话负责。</p>' +
        '</form>' +
        '<aside class="write-preview">' +
          '<div class="preview-label mono">实时预览 LIVE PREVIEW · 发布后长这样</div>' +
          '<div id="previewCard">' + previewCardHtml() + '</div>' +
        '</aside>' +
      '</div>' +
    '</section>';
  }

  /* ---------- 交互更新 ---------- */
  let toastTimer = null;
  function toast(msg, kind) {
    let el = $('#toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.className = 'toast show' + (kind === 'err' ? ' err' : '');
    el.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.classList.remove('show'); }, 3000);
  }
  function updatePreview() {
    const pc = $('#previewCard');
    if (pc) pc.innerHTML = previewCardHtml();
  }
  function updateScoreUI() {
    const d = store.draft;
    if (!d) return;
    const tier = tierOf(d.score);
    const picker = $('#scorePicker');
    if (picker) picker.className = 'score-picker tier-' + tier.key;
    const big = $('#scoreBig'); if (big) big.textContent = fmtScore(d.score);
    const pill = $('#scoreTier'); if (pill) pill.textContent = tier.label;
    const desc = $('#scoreDesc'); if (desc) desc.textContent = tier.desc;
    const range = $('#scoreRange'); if (range) range.style.setProperty('--p', ((d.score - 1) / 9 * 100).toFixed(1) + '%');
    updatePreview();
  }
  function clearInvalid(el) {
    if (!el) return;
    const f = el.closest ? el.closest('.field') : null;
    if (f) f.classList.remove('invalid');
  }
  /* ---- 公司库面板 ---- */
  function companyPickItem(c) {
    const t = tierOf(c.avg);
    return '<button type="button" class="cp-item" data-action="suggest-pick" data-company="' + esc(c.name) + '">' +
      monogram(c.name) +
      '<span class="cp-main"><b>' + esc(c.name) + '</b><small>' + esc([c.industry, c.city].filter(Boolean).join(' · ')) + '</small></span>' +
      (c.reviewed ? '<span class="cp-score tier-' + t.key + '">' + fmtScore(c.avg) + '</span>' : '') +
    '</button>';
  }
  function companyPanelHtml() {
    const input = $('#fCompany');
    const raw = store.cpBrowse ? '' : (input ? input.value.trim() : '');
    const q = raw.toLowerCase();
    const opts = companyCatalog();
    if (q) {
      const hits = opts.filter(c => (c.name + ' ' + c.city + ' ' + c.industry).toLowerCase().indexOf(q) >= 0)
        .sort((a, b) => (b.reviewed > 0) - (a.reviewed > 0) || b.reviewed - a.reviewed || a.name.length - b.name.length)
        .slice(0, 60);
      if (!hits.length) return '<div class="cp-empty">公司库里没找到「' + esc(raw) + '」<br>直接保留输入的公司名即可，发布后会自动收录。</div>';
      return '<div class="cp-note mono">搜索结果 · ' + hits.length + ' 家</div><div class="cp-grid">' + hits.map(companyPickItem).join('') + '</div>' + companyPanelFoot(opts.length);
    }
    const cats = ['全部'].concat(COMPANY_LIBRARY.map(g => g.industry));
    const cat = cats.indexOf(store.pickCat) >= 0 ? store.pickCat : '全部';
    const list = cat === '全部' ? opts : opts.filter(c => c.industry === cat);
    return '<div class="cp-cats">' + cats.map(c => '<button type="button" class="cp-cat ' + (cat === c ? 'on' : '') + '" data-action="company-cat" data-cat="' + esc(c) + '">' + esc(c) + '</button>').join('') + '</div>' +
      '<div class="cp-grid">' + list.map(companyPickItem).join('') + '</div>' + companyPanelFoot(opts.length);
  }
  function companyPanelFoot(total) {
    return '<div class="cp-foot">没找到？直接输入公司名即可，发布后自动收录<span>公司库 ' + total + ' 家</span></div>';
  }
  function showCompanyPanel(browse) {
    const box = $('#companySuggest');
    const input = $('#fCompany');
    if (!box || !input || !store.draft) return;
    store.cpBrowse = browse !== false;
    box.innerHTML = companyPanelHtml();
    box.hidden = false;
  }
  function hideCompanyPanel() {
    const box = $('#companySuggest');
    if (box) box.hidden = true;
  }
  function suggestPick(name) {
    if (!store.draft) return;
    const c = companyCatalog().find(x => x.name === name);
    if (!c) return;
    const d = store.draft;
    d.company = name;
    if (c.industry) d.industry = c.industry;
    if (c.city) d.city = c.city;
    const ci = $('#fCompany'); if (ci) { ci.value = name; clearInvalid(ci); }
    const ii = $('#fIndustry'); if (ii) ii.value = d.industry;
    const ct = $('#fCity'); if (ct) ct.value = d.city;
    hideCompanyPanel();
    updatePreview();
  }

  /* ---- 岗位库面板 ---- */
  function posChip(p) {
    const on = !!(store.draft && store.draft.position.trim() === p);
    return '<button type="button" class="pp-chip ' + (on ? 'on' : '') + '" data-action="position-pick" data-pos="' + esc(p) + '">' + esc(p) + '</button>';
  }
  function positionPanelHtml() {
    const input = $('#fPosition');
    const raw = store.ppBrowse ? '' : (input ? input.value.trim() : '');
    const q = raw.toLowerCase();
    if (q) {
      const hits = [];
      POSITION_LIBRARY.forEach(g => g.items.forEach(p => { if (p.toLowerCase().indexOf(q) >= 0 && hits.indexOf(p) < 0) hits.push(p); }));
      if (!hits.length) return '<div class="cp-empty">岗位库里没找到「' + esc(raw) + '」<br>直接保留你输入的岗位名就行。</div>';
      return '<div class="cp-note mono">匹配岗位 · ' + hits.length + ' 个</div><div class="pp-chips">' + hits.slice(0, 40).map(posChip).join('') + '</div>';
    }
    const groups = POSITION_LIBRARY.map(g => g.group);
    const grp = groups.indexOf(store.posGroup) >= 0 ? store.posGroup : groups[0];
    const cur = POSITION_LIBRARY.find(g => g.group === grp);
    return '<div class="pp-tabs">' + groups.map(g => '<button type="button" class="pp-tab ' + (grp === g ? 'on' : '') + '" data-action="position-group" data-group="' + esc(g) + '">' + esc(g) + '</button>').join('') + '</div>' +
      '<div class="pp-chips">' + (cur ? cur.items.map(posChip).join('') : '') + '</div>' +
      '<div class="cp-foot">点选岗位即可填入，也可以直接输入自定义岗位名</div>';
  }
  function showPositionPanel(browse) {
    const box = $('#positionSuggest');
    const input = $('#fPosition');
    if (!box || !input || !store.draft) return;
    store.ppBrowse = browse !== false;
    box.innerHTML = positionPanelHtml();
    box.hidden = false;
  }
  function hidePositionPanel() {
    const box = $('#positionSuggest');
    if (box) box.hidden = true;
  }
  function positionPick(p) {
    if (!store.draft) return;
    store.draft.position = p;
    const el = $('#fPosition');
    if (el) { el.value = p; clearInvalid(el); }
    hidePositionPanel();
    updatePreview();
  }

  /* ---- 部门面板（按公司聚合已有部门 + 常见部门） ---- */
  function deptChip(name) {
    const on = !!(store.draft && store.draft.department.trim() === name);
    return '<button type="button" class="pp-chip ' + (on ? 'on' : '') + '" data-action="dept-pick" data-dept="' + esc(name) + '">' + esc(name) + '</button>';
  }
  function deptPanelHtml() {
    const input = $('#fDept');
    const raw = store.dpBrowse ? '' : (input ? input.value.trim() : '');
    const q = raw.toLowerCase();
    const company = store.draft ? store.draft.company.trim() : '';
    const known = [];
    if (company) {
      const seen = {};
      store.reviews.forEach(r => {
        if (r.company === company && r.department && !seen[r.department]) { seen[r.department] = true; known.push(r.department); }
      });
    }
    const generic = DEPT_SUGGEST.filter(x => known.indexOf(x) < 0);
    if (q) {
      const hits = known.concat(generic).filter(x => x.toLowerCase().indexOf(q) >= 0);
      if (!hits.length) return '<div class="cp-empty">没找到匹配的部门<br>直接保留你输入的部门名就行。</div>';
      return '<div class="cp-note mono">匹配部门 · ' + hits.length + ' 个</div><div class="pp-chips">' + hits.map(deptChip).join('') + '</div>' + deptPanelFoot();
    }
    let html = '';
    if (known.length) {
      html += '<div class="dp-group"><div class="cp-note mono">「' + esc(company) + '」出现过的部门</div><div class="pp-chips">' + known.map(deptChip).join('') + '</div></div>';
    }
    html += '<div class="dp-group"><div class="cp-note mono">常见部门</div><div class="pp-chips">' + generic.map(deptChip).join('') + '</div></div>';
    return html + deptPanelFoot();
  }
  function deptPanelFoot() {
    return '<div class="cp-foot">部门因公司而异，可直接输入，比如「抖音电商」「CSIG」「基础架构部」</div>';
  }
  function showDeptPanel(browse) {
    const box = $('#deptSuggest');
    const input = $('#fDept');
    if (!box || !input || !store.draft) return;
    store.dpBrowse = browse !== false;
    box.innerHTML = deptPanelHtml();
    box.hidden = false;
  }
  function hideDeptPanel() {
    const box = $('#deptSuggest');
    if (box) box.hidden = true;
  }
  function deptPick(name) {
    if (!store.draft) return;
    store.draft.department = name;
    const el = $('#fDept');
    if (el) el.value = name;
    hideDeptPanel();
    updatePreview();
  }
  function chipToggle(tag) {
    const d = store.draft;
    if (!d) return;
    const idx = d.tags.indexOf(tag);
    if (idx >= 0) d.tags.splice(idx, 1);
    else {
      if (d.tags.length >= 8) { toast('最多贴 8 个标签，够用啦'); return; }
      d.tags.push(tag);
    }
    $$('.pick-chip').forEach(b => {
      if (b.getAttribute('data-tag') === tag) b.classList.toggle('on', d.tags.indexOf(tag) >= 0);
    });
    updatePreview();
  }
  function subSet(key, val) {
    const d = store.draft;
    if (!d) return;
    d[key] = val;
    $$('.sub-row .sub-btn').forEach(b => {
      if (b.getAttribute('data-sub') === key) {
        const on = Number(b.getAttribute('data-val')) === val;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      }
    });
    updatePreview();
  }
  function resultSet(val) {
    const d = store.draft;
    if (!d) return;
    d.result = val;
    $$('#resultSeg button').forEach(b => b.classList.toggle('on', b.getAttribute('data-val') === val));
    updatePreview();
  }
  function addCustomTag() {
    const input = $('#customTag');
    if (!input || !store.draft) return;
    const tag = input.value.trim().replace(/^#+/, '').slice(0, 8);
    if (!tag) return;
    const d = store.draft;
    if (d.tags.indexOf(tag) >= 0 || TAG_TYPE[tag]) { toast('这个标签已经有了'); return; }
    if (d.tags.length >= 8) { toast('最多贴 8 个标签，够用啦'); return; }
    d.tags.push(tag);
    const picker = $('#tagPicker');
    if (picker) {
      picker.outerHTML = tagPickerHtml();
      const ni = $('#customTag');
      if (ni) ni.focus();
    }
    updatePreview();
  }
  function syncVoteUI(id) {
    const key = String(id);
    const count = store.voteCounts[key] || 0;
    const voted = store.voted.has(key);
    $$('.vote-btn[data-id]').forEach(btn => {
      if (btn.getAttribute('data-id') !== key) return;
      btn.classList.toggle('voted', voted);
      btn.disabled = voted;
      const b = btn.querySelector('b');
      if (b) b.textContent = String(count);
    });
  }
  async function vote(id) {
    const key = String(id);
    if (store.voted.has(key)) return;
    store.voted.add(key);
    writeLS('mb_voted', Array.from(store.voted));
    store.voteCounts[key] = (store.voteCounts[key] || 0) + 1;
    syncVoteUI(key);
    if (store.mode === 'cloud') {
      try {
        const res = await cloud.database.from('review_votes').insert({ review_id: Number(id) });
        if (res.error) throw res.error;
      } catch (err) {
        console.warn('[mianbi] vote failed', err);
        store.voted.delete(key);
        writeLS('mb_voted', Array.from(store.voted));
        store.voteCounts[key] = Math.max(0, (store.voteCounts[key] || 1) - 1);
        syncVoteUI(key);
        toast('投票没成功，稍后再试一下', 'err');
      }
    }
  }

  function validateDraft(d) {
    if (!d.company.trim()) return { field: 'fCompany', msg: '先填一下是哪家公司' };
    if (!d.position.trim()) return { field: 'fPosition', msg: '填一下面试的岗位' };
    if (!d.anonymous && !d.author_name.trim()) return { field: 'fAuthor', msg: '选了署名发布，填个昵称吧（或切回匿名）' };
    if (d.content.trim().length < 10) return { field: 'fContent', msg: '再多写两句吧，至少 10 个字，真实经历更有参考价值' };
    if (d.images.length > MAX_IMAGES) return { field: 'fContent', msg: '最多上传 ' + MAX_IMAGES + ' 张图片' };
    return null;
  }
  function buildPayload(d) {
    return {
      company: d.company.trim().slice(0, 60),
      department: d.department.trim().slice(0, 80),
      position: d.position.trim().slice(0, 80),
      city: d.city || '',
      industry: d.industry || '',
      interview_month: d.interview_month || '',
      result: d.result || 'pending',
      score: Number(d.score),
      attitude: d.attitude,
      efficiency: d.efficiency,
      professionalism: d.professionalism,
      sincerity: d.sincerity,
      feedback: d.feedback,
      tags: d.tags.slice(0, 8),
      title: d.title.trim().slice(0, 80),
      content: d.content.trim().slice(0, 3000),
      author_name: d.anonymous ? '' : d.author_name.trim().slice(0, 20),
      images: d.images.slice(0, MAX_IMAGES).map(x => x.dataUrl)
    };
  }
  async function handleSubmit(e) {
    e.preventDefault();
    if (!e.target || e.target.id !== 'writeForm') return;
    if (store.submitting || !store.draft) return;
    const d = store.draft;
    /* ---- 防刷评：蜜罐 / 最短填写时间 / 本机冷却与每日上限 ---- */
    const hp = document.getElementById('fWebsite');
    if (hp && hp.value.trim()) { toast('发布失败，请稍后再试', 'err'); return; }
    const nowTs = Date.now();
    if (nowTs - (d.startedAt || 0) < 4000) { toast('慢一点，认真写两句再发（防刷评）', 'err'); return; }
    const postLog = readLS('mb_post_log', []).filter(t => typeof t === 'number' && nowTs - t < 24 * 3600 * 1000);
    if (postLog.length >= 3) { toast('今天已经发了 3 条，明天再来吧（防刷评）', 'err'); return; }
    if (postLog.length && nowTs - Math.max.apply(null, postLog) < 10 * 60 * 1000) { toast('刚发过一条，10 分钟后再来（防刷评）', 'err'); return; }
    const err = validateDraft(d);
    if (err) {
      const el = document.getElementById(err.field);
      if (el) {
        const field = el.closest('.field');
        if (field) field.classList.add('invalid');
        if (err.field === 'fAuthor') { const sr = $('#signRow'); if (sr) sr.classList.add('invalid'); }
        el.focus();
        if (el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      toast(err.msg, 'err');
      return;
    }
    const payload = buildPayload(d);
    store.submitting = true;
    const btn = $('#submitBtn');
    if (btn) { btn.disabled = true; btn.textContent = '发布中…'; }
    try {
      let row;
      if (store.mode === 'cloud') {
        const res = await cloud.database.from('reviews').insert(payload).select();
        if (res.error) throw res.error;
        if (!res.data || !res.data[0]) throw new Error('没有返回数据');
        row = normalizeReview(res.data[0]);
      } else if (store.mode === 'offline') {
        row = normalizeReview(Object.assign({}, payload, { id: 'local-' + Date.now(), created_at: new Date().toISOString() }));
        const locals = readLS('mb_local_reviews', []);
        locals.unshift(row);
        writeLS('mb_local_reviews', locals.slice(0, 30));
      } else {
        throw new Error('数据还没加载完');
      }
      postLog.push(nowTs);
      writeLS('mb_post_log', postLog);
      store.reviews.unshift(row);
      store.voteCounts[String(row.id)] = 0;
      store.mine.add(String(row.id));
      writeLS('mb_my_reviews', Array.from(store.mine));
      store.draft = null;
      store.submitting = false;
      toast(store.mode === 'offline' ? '已发布（离线模式，仅保存在本机）' : '已钉上墙，感谢你的真实体感');
      const target = '#/company/' + encodeURIComponent(row.company);
      if (location.hash === target) { render(); window.scrollTo(0, 0); }
      else location.hash = target;
    } catch (ex) {
      console.warn('[mianbi] submit failed', ex);
      store.submitting = false;
      if (btn) { btn.disabled = false; btn.textContent = '发布，钉上墙 →'; }
      const isDup = !!(ex && (ex.code === '23505' || /duplicate key|reviews_content_uniq/i.test(String(ex.message || ''))));
      if (isDup) toast('这条评价已经有人发过了，改改再发（防刷评）', 'err');
      else toast('发布失败：' + (ex && ex.message ? ex.message : '网络开了小差') + '，稍后再试', 'err');
    }
  }

  /* ---------- 路由 ---------- */
  function parseRoute() {
    const raw = (location.hash || '').replace(/^#\/?/, '');
    const parts = raw.split('?');
    const segs = parts[0].split('/').filter(Boolean);
    const query = {};
    new URLSearchParams(parts[1] || '').forEach((v, k) => { query[k] = v; });
    if (!segs.length) return { view: 'feed', query: query };
    if (segs[0] === 'board') return { view: 'board', query: query };
    if (segs[0] === 'companies') return { view: 'companies', query: query };
    if (segs[0] === 'company') {
      let name = '';
      try { name = decodeURIComponent(segs[1] || ''); } catch (e) { name = segs[1] || ''; }
      return { view: 'company', param: name, query: query };
    }
    if (segs[0] === 'write') return { view: 'write', query: query };
    return { view: 'feed', query: query };
  }
  function pageTitle(route) {
    if (route.view === 'board') return '红黑榜 · 超离马';
    if (route.view === 'companies') return '公司库 · 超离马';
    if (route.view === 'company') return (route.param || '公司') + ' 的面试体感 · 超离马';
    if (route.view === 'write') return '写条体感 · 超离马';
    return '超离马 · 面试体感墙 — 公司面完你，你来面它';
  }
  const app = $('#app');
  function render() {
    const route = parseRoute();
    let viewHtml;
    if (route.view === 'board') viewHtml = viewBoard();
    else if (route.view === 'companies') viewHtml = viewCompanies();
    else if (route.view === 'company') viewHtml = viewCompany(route.param);
    else if (route.view === 'write') viewHtml = viewWrite(route);
    else viewHtml = viewFeed();
    app.innerHTML = '<div class="shell">' + header(route) + banner() + viewHtml + footer() + mobileNav(route) + '</div>' + feedbackFab();
    document.title = pageTitle(route);
  }

  /* ---------- 事件 ---------- */
  function isTyping(el) {
    if (!el) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
  }
  function onClick(e) {
    const actionEl = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!actionEl) {
      if (!(e.target.closest && e.target.closest('.company-field'))) hideCompanyPanel();
      if (!(e.target.closest && e.target.closest('.position-field'))) hidePositionPanel();
      if (!(e.target.closest && e.target.closest('.dept-field'))) hideDeptPanel();
      return;
    }
    const action = actionEl.getAttribute('data-action');
    if (!(e.target.closest && e.target.closest('.company-field'))) hideCompanyPanel();
    if (!(e.target.closest && e.target.closest('.position-field'))) hidePositionPanel();
    if (!(e.target.closest && e.target.closest('.dept-field'))) hideDeptPanel();
    switch (action) {
      case 'vote':
        vote(actionEl.getAttribute('data-id'));
        break;
      case 'sort':
        store.feed.sort = actionEl.getAttribute('data-sort');
        rerenderFeed();
        break;
      case 'tag-filter': {
        const tag = actionEl.getAttribute('data-tag') || '';
        if (!tag) { store.feed.tag = ''; store.feed.onlyMine = false; }
        else { store.feed.tag = store.feed.tag === tag ? '' : tag; store.feed.onlyMine = false; }
        rerenderFeed();
        break;
      }
      case 'only-mine':
        store.feed.onlyMine = !store.feed.onlyMine;
        if (store.feed.onlyMine) store.feed.tag = '';
        rerenderFeed();
        break;
      case 'clear-filters': {
        store.feed.tag = '';
        store.feed.onlyMine = false;
        store.feed.query = '';
        store.feed.datePreset = 'all';
        store.feed.dateFrom = '';
        store.feed.dateTo = '';
        const si = $('#searchInput'); if (si) si.value = '';
        rerenderFeed();
        break;
      }
      case 'date-preset': {
        const p = actionEl.getAttribute('data-preset') || 'all';
        store.feed.datePreset = p;
        if (p === 'all') { store.feed.dateFrom = ''; store.feed.dateTo = ''; }
        else {
          const n = Number(p) || 7;
          store.feed.dateFrom = daysAgoStr(n - 1);
          store.feed.dateTo = todayStr();
        }
        rerenderFeed();
        break;
      }
      case 'clear-date':
        store.feed.datePreset = 'all';
        store.feed.dateFrom = '';
        store.feed.dateTo = '';
        rerenderFeed();
        break;
      case 'sign-set': {
        if (!store.draft) break;
        const named = actionEl.getAttribute('data-val') === 'named';
        store.draft.anonymous = !named;
        $$('#signSeg button').forEach(b => b.classList.toggle('on', (b.getAttribute('data-val') === 'named') === named));
        const ai = $('#fAuthor');
        if (ai) { ai.hidden = !named; if (named) ai.focus(); }
        const sr = $('#signRow'); if (sr) sr.classList.remove('invalid');
        updatePreview();
        break;
      }
      case 'pick-images': {
        const fi = $('#fImages'); if (fi) fi.click();
        break;
      }
      case 'img-remove': {
        if (!store.draft) break;
        const idx = Number(actionEl.getAttribute('data-idx'));
        store.draft.images.splice(idx, 1);
        renderImgThumbs();
        updatePreview();
        break;
      }
      case 'lightbox': {
        const idx = Number(actionEl.getAttribute('data-idx') || 0);
        let src = '';
        if (actionEl.getAttribute('data-preview') === '1') {
          if (store.draft && store.draft.images[idx]) src = store.draft.images[idx].dataUrl;
        } else {
          const rid = actionEl.getAttribute('data-rid');
          const rv = store.reviews.find(x => String(x.id) === rid);
          if (rv && rv.images && rv.images[idx]) src = rv.images[idx];
        }
        if (src) openLightbox(src);
        break;
      }
      case 'close-lightbox':
        closeLightbox();
        break;
      case 'open-feedback':
        openFeedback();
        break;
      case 'close-feedback':
        closeFeedback();
        break;
      case 'fb-backdrop':
        if (e.target === actionEl) closeFeedback();
        break;
      case 'fb-kind': {
        store.feedbackKind = actionEl.getAttribute('data-kind') || 'idea';
        $$('#fbKinds .fb-kind').forEach(b => b.classList.toggle('on', b.getAttribute('data-kind') === store.feedbackKind));
        break;
      }
      case 'submit-feedback':
        submitFeedback();
        break;
      case 'hot-tag': {
        store.feed.tag = actionEl.getAttribute('data-tag') || '';
        store.feed.onlyMine = false;
        if (parseRoute().view !== 'feed') {
          location.hash = '#/';
          setTimeout(() => { const fs = $('#feedSection'); if (fs) fs.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80);
        } else {
          rerenderFeed();
          const fs = $('#feedSection'); if (fs) fs.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        break;
      }
      case 'focus-search': {
        const go = () => { const si = $('#searchInput'); if (si) { si.focus(); if (si.scrollIntoView) si.scrollIntoView({ behavior: 'smooth', block: 'center' }); } };
        if (parseRoute().view !== 'feed') { location.hash = '#/'; setTimeout(go, 90); }
        else go();
        break;
      }
      case 'board-city':
        store.boardCity = actionEl.getAttribute('data-city') || '全部';
        render();
        break;
      case 'ind-filter':
        store.industry = actionEl.getAttribute('data-ind') || '全部';
        render();
        break;
      case 'company-sort':
        store.companySort = actionEl.getAttribute('data-sort') || 'new';
        render();
        break;
      case 'clear-lib':
        store.libQuery = '';
        store.industry = '全部';
        render();
        break;
      case 'open-company-panel':
        showCompanyPanel();
        break;
      case 'open-position-panel':
        showPositionPanel();
        break;
      case 'open-dept-panel':
        showDeptPanel();
        break;
      case 'dept-pick':
        deptPick(actionEl.getAttribute('data-dept'));
        break;
      case 'company-cat':
        store.pickCat = actionEl.getAttribute('data-cat') || '全部';
        showCompanyPanel();
        break;
      case 'position-group':
        store.posGroup = actionEl.getAttribute('data-group') || '热门';
        showPositionPanel();
        break;
      case 'position-pick':
        positionPick(actionEl.getAttribute('data-pos'));
        break;
      case 'suggest-pick':
        suggestPick(actionEl.getAttribute('data-company'));
        break;
      case 'chip-toggle':
        chipToggle(actionEl.getAttribute('data-tag'));
        break;
      case 'sub-set':
        subSet(actionEl.getAttribute('data-sub'), Number(actionEl.getAttribute('data-val')));
        break;
      case 'result-set':
        resultSet(actionEl.getAttribute('data-val'));
        break;
      case 'add-custom-tag':
        addCustomTag();
        break;
      case 'retry-cloud':
        boot();
        break;
      default:
        break;
    }
  }
  function onInput(e) {
    const t = e.target;
    if (!t || !t.id) return;
    if (t.id === 'searchInput') {
      store.feed.query = t.value;
      rerenderFeed();
      return;
    }
    if (t.id === 'libSearch') {
      store.libQuery = t.value;
      rerenderLib();
      return;
    }
    if (t.id === 'fbContent') {
      const c = $('#fbCount');
      if (c) c.textContent = String(t.value.length);
      return;
    }
    if (!store.draft) return;
    const d = store.draft;
    if (t.id === 'scoreRange') {
      d.score = Number(t.value);
      updateScoreUI();
    } else if (t.id === 'fTitle') {
      d.title = t.value;
      updatePreview();
    } else if (t.id === 'fContent') {
      d.content = t.value;
      const c = $('#contentCount');
      if (c) c.textContent = String(t.value.length);
      clearInvalid(t);
      updatePreview();
    } else if (t.id === 'fCompany') {
      d.company = t.value;
      clearInvalid(t);
      showCompanyPanel(false);
      updatePreview();
    } else if (t.id === 'fPosition') {
      d.position = t.value;
      clearInvalid(t);
      showPositionPanel(false);
      updatePreview();
    } else if (t.id === 'fDept') {
      d.department = t.value;
      showDeptPanel(false);
      updatePreview();
    } else if (t.id === 'fAuthor') {
      d.author_name = t.value;
      const sr = $('#signRow'); if (sr) sr.classList.remove('invalid');
      updatePreview();
    }
  }
  function onChange(e) {
    const t = e.target;
    if (!t) return;
    if (t.id === 'fImages') { handleImageFiles(t.files); t.value = ''; return; }
    if (t.id === 'feedFrom' || t.id === 'feedTo') {
      if (t.id === 'feedFrom') store.feed.dateFrom = t.value; else store.feed.dateTo = t.value;
      store.feed.datePreset = (store.feed.dateFrom || store.feed.dateTo) ? 'custom' : 'all';
      rerenderFeed();
      return;
    }
    if (!store.draft) return;
    const d = store.draft;
    if (t.id === 'fCity') { d.city = t.value; updatePreview(); }
    else if (t.id === 'fIndustry') { d.industry = t.value; updatePreview(); }
    else if (t.id === 'fMonth') { d.interview_month = t.value; updatePreview(); }
  }
  function onKeydown(e) {
    const t = e.target;
    if (e.key === 'Escape' && document.getElementById('lightbox')) { closeLightbox(); return; }
    const fm = document.getElementById('feedbackModal');
    if (e.key === 'Escape' && fm && !fm.hidden) { closeFeedback(); return; }
    if (e.key === '/' && !isTyping(t)) {
      e.preventDefault();
      const btn = document.querySelector('[data-action="focus-search"]');
      if (btn) btn.click();
      return;
    }
    if (!t) return;
    if (t.id === 'customTag' && e.key === 'Enter') {
      e.preventDefault();
      addCustomTag();
      return;
    }
    if (t.id === 'searchInput') {
      if (e.key === 'Escape') {
        t.value = '';
        store.feed.query = '';
        rerenderFeed();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        t.blur();
        const fs = $('#feedSection');
        if (fs) fs.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    if ((t.id === 'fCompany' || t.id === 'fPosition' || t.id === 'fDept') && e.key === 'Enter') {
      e.preventDefault();
      hideCompanyPanel();
      hidePositionPanel();
      hideDeptPanel();
      return;
    }
    if (e.key === 'Escape') {
      if (t.id === 'fCompany') hideCompanyPanel();
      if (t.id === 'fPosition') hidePositionPanel();
      if (t.id === 'fDept') hideDeptPanel();
    }
  }

  document.addEventListener('click', onClick);
  document.addEventListener('input', onInput);
  document.addEventListener('change', onChange);
  document.addEventListener('keydown', onKeydown);
  document.addEventListener('submit', handleSubmit);
  document.addEventListener('focusin', (e) => {
    if (!e.target) return;
    if (e.target.id === 'fCompany') showCompanyPanel();
    else if (e.target.id === 'fPosition') showPositionPanel();
    else if (e.target.id === 'fDept') showDeptPanel();
  });
  window.addEventListener('hashchange', () => {
    render();
    window.scrollTo(0, 0);
  });

  /* ---------- 启动 ---------- */
  render();
  boot();
})();
