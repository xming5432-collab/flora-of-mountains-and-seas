// 花间山海 · Flora of Mountains & Seas — showcase client
// Keep the bilingual UI usable even when the Firebase CDN is unreachable.
const SDK = 'https://www.gstatic.com/firebasejs/13.5.1';
let GoogleAuthProvider, signInWithPopup, signOut;
let collection, doc, query, where, orderBy, limit, onSnapshot;
let writeBatch, increment, serverTimestamp, getDoc, addDoc, deleteDoc;

const IDEA_MIN = 3;
const IDEA_MAX = 280;
const FEED_LIMIT = 60;
const DEFAULT_NAME = 'A wanderer';
const LANG_KEY = 'flora_lang';

const I18N = {
  en: {
    navVote: 'Vote',
    navWishlist: 'Wishlist',
    signinHelpText: "Sign-in pop-ups can't open here.",
    signinHelpLink: 'Open in Browser to Sign In',
    heroEyebrow: 'A cozy indie game · now in early bloom',
    heroSubtitle: 'Grow a world, one petal at a time.',
    heroIntro: 'Bend a whisper of wire into a cat, a whale, a deer. Lay soft moss, comb in wild grasses, and let flowers find their way. In <em>Flora of Mountains &amp; Seas</em>, giant living sculptures grow slowly, and a little differently each time, from mountain terraces to misty shores. There are no timers and no rush, only seasons, sunlight, and what you choose to plant.',
    growTitle: 'How a giant bloom grows',
    growLead: 'Every sculpture begins as a quiet frame of wire. Shape it, dress it in moss and grasses, trim it gently, give it a face, and plant the flowers that make it yours.',
    growCaption: 'Work-in-progress gameplay concept',
    step1: 'Bend wire',
    step2: 'Lay moss',
    step3: 'Comb grass',
    step4: 'Trim',
    step5: 'Give a face',
    step6: 'Plant',
    voteTitle: 'The Giant Floral Art Wall',
    voteLead: "Four living sculptures, still taking root. Vote for the one you'd most love to tend, and help decide which grows into the first garden of the game. You can change your mind anytime.",
    ideasTitle: 'The Wishlist Garden',
    ideasLead: 'What flowers or natural wonders would you love to grow in this world?',
    ideaLabel: 'Your idea',
    ideaPlaceholder: 'A grove of moon-white lotus that only opens when it rains…',
    ideaSubmit: 'Plant this idea',
    sortLatest: 'Latest',
    sortPopular: 'Most Popular',
    footerSmall: '© 2026 Flora of Mountains & Seas · working title',
    signIn: 'Sign in',
    signOut: 'Sign out',
    waitlistJoin: 'I Want to Play · Join Waitlist',
    connecting: 'Connecting…',
    reconnect: 'Reconnect',
    signingIn: 'Signing in…',
    joining: 'Joining the waitlist…',
    waiting: 'Still waiting for confirmation. Check your connection. No need to submit again.',
    retryWaitlist: 'Try joining again',
    waitlistJoined: "✿ You're on the waitlist",
    waitlistSuffixOne: 'wanderer is waiting for the first bloom',
    waitlistSuffixMany: 'wanderers are waiting for the first bloom',
    alreadyOnWaitlist: "You're already on the list. We'll write when the first seeds sprout ✿",
    alreadyOnWaitlistShort: "You're already on the list ✿",
    waitlistSuccess: 'Welcome, wanderer. A seed has been planted for you ✿',
    mostLoved: 'Most loved',
    vote: 'Vote',
    voted: 'Voted',
    voteUnitOne: 'vote',
    voteUnitMany: 'votes',
    voteAriaAdd: (title) => `Vote for ${title}`,
    voteAriaRemove: (title) => `Remove your vote for ${title}`,
    emptyConcepts: 'The first sculptures are still being woven. Check back soon.',
    emptyIdeas: 'No wishes planted yet. Be the first to sow one.',
    youTag: ' (you)',
    remove: 'Remove',
    upvoteAriaAdd: (n) => `Upvote this idea (${n})`,
    upvoteAriaRemove: (n) => `Remove your upvote (${n})`,
    confirmDelete: 'Remove this wish from the garden?',
    ideaDeleted: 'Your wish has been gently removed.',
    ideaTooShort: 'Tell us a little more about your wish.',
    ideaTooLong: (max) => `Please keep it under ${max} characters.`,
    ideaSubmitted: 'Your wish has been planted ✿',
    justNow: 'just now',
    defaultNameDisplay: 'A wanderer',
    signedOut: 'Signed out. The garden will wait for you.',
    signinClosed: 'Sign-in canceled. You can try again.',
    signinUnauthorized: 'Google sign-in is unavailable at this address. Please try again later.',
    signinPopupBlocked: 'Please allow pop-ups to sign in with Google.',
    signinError: 'Could not sign in. Please try again.',
    listenerErr: 'The garden is a little misty right now. Please refresh in a moment.',
    errQuota: 'The garden is resting for today. Please try again later.',
    errPermission: "That didn't take root. Please refresh and try again.",
    errOffline: 'You seem to be offline. Please check your connection.',
    errGeneric: 'Something went wrong. Please try again.',
    loadError: 'Could not connect to the garden. Check your connection and try again.',
    langToggleAria: 'Switch language to Chinese',
    sortAria: 'Sort ideas',
    sectionsAria: 'Sections',
    heroImgAlt: 'Five empty terracotta pots on a sunlit wooden bench in an old greenhouse, waiting to be planted',
    workshopImgAlt: 'Gameplay concept: a wire cat frame in a greenhouse workshop with six crafting steps',
    dismissAria: 'Dismiss',
    brandAria: 'Flora of Mountains & Seas — back to top',
  },
  zh: {
    navVote: '投票',
    navWishlist: '心愿单',
    signinHelpText: '当前窗口无法打开登录弹窗。',
    signinHelpLink: '在浏览器中打开并登录',
    heroEyebrow: '独立治愈系游戏 · 早期概念共创中',
    heroSubtitle: '一花一叶，种出一片山海。',
    heroIntro: '将一缕细丝弯作猫、鲸或鹿的轮廓，铺上柔软青苔，梳入野生荒草，再静候繁花自行舒展。在《花间山海》里，巨型植物雕塑会从山间露台生长至雾霭海岸，每一次绽放都略有不同。没有倒计时，也没有催促，只有四季、日光，与你亲手种下的一切。',
    growTitle: '一尊巨型花艺如何生长',
    growLead: '每尊雕塑都始于一具安静的金属丝骨架。弯折塑形、铺苔梳草、轻柔修剪、点睛塑面，再栽下属于你的花朵。',
    growCaption: '开发中的玩法概念图',
    step1: '塑形骨架',
    step2: '覆盖青苔',
    step3: '梳理草绒',
    step4: '轻柔修型',
    step5: '点缀五官',
    step6: '种下繁花',
    voteTitle: '巨型花艺概念投票墙',
    voteLead: '四尊正在扎根的巨型植物雕塑。为你最想亲手照料的作品投上一票，决定哪一座将率先绽放在游戏的第一座花园中。投票随时可更改。',
    ideasTitle: '玩家心愿花园',
    ideasLead: '你最想在这个世界里种下什么花朵或自然奇观？',
    ideaLabel: '你的灵感',
    ideaPlaceholder: '一片只在雨天悄然绽放的月白莲池……',
    ideaSubmit: '种下这个灵感',
    sortLatest: '最新',
    sortPopular: '最受欢迎',
    footerSmall: '© 2026 花间山海 · Flora of Mountains & Seas（暂定名）',
    signIn: '登录',
    signOut: '退出',
    waitlistJoin: '我想玩 · 加入预约',
    connecting: '正在连接…',
    reconnect: '重新连接',
    signingIn: '正在登录…',
    joining: '正在预约…',
    waiting: '仍在等待预约确认，请检查网络，无需重复提交。',
    retryWaitlist: '重新预约',
    waitlistJoined: '✿ 已加入预约名单',
    waitlistSuffixOne: '位旅人正在静候初绽',
    waitlistSuffixMany: '位旅人正在静候初绽',
    alreadyOnWaitlist: '你已在预约名单中，第一批种子萌芽时我们会通知你 ✿',
    alreadyOnWaitlistShort: '你已在预约名单中 ✿',
    waitlistSuccess: '欢迎你，旅人。一粒种子已为你种下 ✿',
    mostLoved: '人气最高',
    vote: '投票',
    voted: '已投票',
    voteUnitOne: '票',
    voteUnitMany: '票',
    voteAriaAdd: (title) => `为「${title}」投票`,
    voteAriaRemove: (title) => `取消为「${title}」的投票`,
    emptyConcepts: '首批雕塑仍在编织中，敬请期待。',
    emptyIdeas: '还没有种下心愿，来播下第一粒种子吧。',
    youTag: '（我）',
    remove: '删除',
    upvoteAriaAdd: (n) => `为这条心愿点赞（当前 ${n}）`,
    upvoteAriaRemove: (n) => `取消点赞（当前 ${n}）`,
    confirmDelete: '确定要从花园里移除这条心愿吗？',
    ideaDeleted: '已轻轻移除这条心愿。',
    ideaTooShort: '再多写几个字描绘你的心愿吧。',
    ideaTooLong: (max) => `请保持在 ${max} 个字以内。`,
    ideaSubmitted: '你的心愿已种下 ✿',
    justNow: '刚刚',
    defaultNameDisplay: '一位旅人',
    signedOut: '已退出登录，花园会在这里等你回来。',
    signinClosed: '已取消登录，可以再次尝试。',
    signinUnauthorized: '当前网址暂不支持 Google 登录，请稍后再试。',
    signinPopupBlocked: '请允许浏览器弹窗以使用 Google 登录。',
    signinError: '登录失败，请稍后重试。',
    listenerErr: '花园此刻有些雾气缭绕，请稍后刷新页面。',
    errQuota: '花园今天需要休息一下，请稍后再试。',
    errPermission: '这粒种子暂时没能生根，请刷新后重试。',
    errOffline: '似乎已离线，请检查网络连接。',
    errGeneric: '出了点小状况，请稍后再试。',
    loadError: '暂时无法连接花园，请检查网络后重新连接。',
    langToggleAria: '切换界面语言为英文',
    sortAria: '心愿排序',
    sectionsAria: '页面导航',
    heroImgAlt: '阳光洒满的老花房木桌上，五个等待播种的空陶土花盆',
    workshopImgAlt: '玩法概念图：花房工坊里的猫咪金属丝骨架与六个制作步骤',
    dismissAria: '关闭提示',
    brandAria: '花间山海 — 返回顶部',
  },
};

function detectInitialLang() {
  const param = new URL(window.location.href).searchParams.get('lang');
  if (param === 'zh' || param === 'en') return param;
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'zh' || saved === 'en') return saved;
  } catch { /* ignore storage restrictions */ }
  return 'en';
}

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

let auth;
let db;

const state = {
  lang: detectInitialLang(),
  user: null,
  concepts: [],
  conceptsLoaded: false,
  ideas: [],
  ideasLoaded: false,
  ideaSort: 'latest',
  myConceptVotes: new Set(),
  myIdeaUpvotes: new Set(),
  onWaitlist: false,
  connection: 'connecting',
  waitlistMessage: null,
  waitlistPhase: null,
  waitlistCount: null,
  pending: new Set(),
  seenIdeas: new Set(),
};

const t = (key, ...args) => {
  const entry = I18N[state.lang][key] ?? I18N.en[key];
  return typeof entry === 'function' ? entry(...args) : entry;
};

// ───────────── Structured Firestore error handling ─────────────
const OperationType = {
  CREATE: 'create', UPDATE: 'update', DELETE: 'delete', LIST: 'list', GET: 'get', WRITE: 'write',
};

function handleFirestoreError(error, operationType, path) {
  const u = auth?.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u?.uid,
      email: u?.email,
      emailVerified: u?.emailVerified,
      isAnonymous: u?.isAnonymous,
      tenantId: u?.tenantId,
      providerInfo: u?.providerData?.map((p) => ({ providerId: p.providerId, email: p.email })) || [],
    },
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function listenerError(operationType, path) {
  return (err) => {
    try { handleFirestoreError(err, operationType, path); } catch { /* logged above */ }
    toast(t('listenerErr'));
  };
}

function errorKey(err) {
  const msg = String(err?.message || err);
  if (/quota|resource-exhausted|RESOURCE_EXHAUSTED/i.test(msg)) return 'errQuota';
  if (/permission|insufficient/i.test(msg)) return 'errPermission';
  if (/offline|unavailable/i.test(msg)) return 'errOffline';
  return 'errGeneric';
}

const friendlyError = (err) => t(errorKey(err));

// ───────────── Utilities ─────────────
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => new Intl.NumberFormat(state.lang === 'zh' ? 'zh-CN' : 'en').format(Math.max(0, Number(n) || 0));
function timeAgo(date) {
  if (!date) return t('justNow');
  const s = Math.round((date.getTime() - Date.now()) / 1000);
  const abs = Math.abs(s);
  if (abs < 45) return t('justNow');
  const locale = state.lang === 'zh' ? 'zh-CN' : 'en';
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  if (abs < 3600) return rtf.format(Math.round(s / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(s / 3600), 'hour');
  if (abs < 86400 * 30) return rtf.format(Math.round(s / 86400), 'day');
  return date.toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' });
}

let toastTimer;
function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-visible'), 3200);
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function petalBurst(target) {
  if (!target || prefersReducedMotion()) return;
  const burst = document.createElement('span');
  burst.className = 'burst';
  for (let i = 0; i < 10; i++) {
    const p = document.createElement('i');
    const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.5;
    const dist = 28 + Math.random() * 26;
    p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    p.style.setProperty('--dy', `${Math.sin(angle) * dist - 14}px`);
    p.style.setProperty('--rot', `${Math.round(Math.random() * 360)}deg`);
    burst.appendChild(p);
  }
  target.appendChild(burst);
  setTimeout(() => burst.remove(), 1000);
}

function bump(el) {
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
}

const ICON_HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 20.6s-7.6-4.5-9.4-9.3C1.4 8 3.4 4.6 6.8 4.4c2-.1 3.6 1 5.2 2.9 1.6-1.9 3.2-3 5.2-2.9 3.4.2 5.4 3.6 4.2 6.9-1.8 4.8-9.4 9.3-9.4 9.3z"/></svg>';
const ICON_HEART_OUTLINE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M12 20.6s-7.6-4.5-9.4-9.3C1.4 8 3.4 4.6 6.8 4.4c2-.1 3.6 1 5.2 2.9 1.6-1.9 3.2-3 5.2-2.9 3.4.2 5.4 3.6 4.2 6.9-1.8 4.8-9.4 9.3-9.4 9.3z"/></svg>';
const ICON_SPROUT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M12 21v-8m0 0c0-4 2.6-6.6 7-7 0 4.4-2.8 7-7 7zm0 0C12 9.5 9.8 7.3 5.5 7c0 3.6 2.4 6 6.5 6z"/></svg>';
const ICON_GOOGLE = '<svg class="g-icon" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>';

// ───────────── Language ─────────────
function applyLanguage() {
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
  const toggle = $('#langToggle');
  if (toggle) {
    toggle.setAttribute('aria-label', t('langToggleAria'));
    toggle.setAttribute('aria-pressed', String(state.lang === 'zh'));
    $$('.lang-toggle__opt', toggle).forEach((el) => {
      el.classList.toggle('is-active', el.dataset.lang === state.lang);
    });
  }
  $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
  $$('[data-i18n-placeholder]').forEach((el) => { el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder)); });

  const brand = $('.brand');
  if (brand) brand.setAttribute('aria-label', t('brandAria'));
  const nav = $('.topnav');
  if (nav) nav.setAttribute('aria-label', t('sectionsAria'));
  const seg = $('.segmented');
  if (seg) seg.setAttribute('aria-label', t('sortAria'));
  const dismiss = $('.signin-help__close');
  if (dismiss) dismiss.setAttribute('aria-label', t('dismissAria'));
  const heroImg = $('.hero__media img');
  if (heroImg) heroImg.alt = t('heroImgAlt');
  const workshopImg = $('.grow__figure img');
  if (workshopImg) workshopImg.alt = t('workshopImgAlt');

  renderAuth();
  renderWaitlist();
  renderConcepts();
  renderIdeas(true);
}

// ───────────── Auth ─────────────
function standaloneUrl() {
  const url = new URL(window.location.href);
  if (url.hostname === '127.0.0.1') url.hostname = 'localhost';
  return url;
}

function showSigninHelp() {
  const help = $('#signinHelp');
  $('#signinHelpLink').href = standaloneUrl().toString();
  help.hidden = false;
}

async function ensureSignedIn(onError = (key) => toast(t(key))) {
  if (auth.currentUser) return auth.currentUser;
  $('#signinHelp').hidden = true;
  try {
    const cred = await signInWithPopup(auth, new GoogleAuthProvider());
    return cred.user;
  } catch (err) {
    const code = err?.code || '';
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      onError('signinClosed');
    } else if (code === 'auth/popup-blocked') {
      showSigninHelp();
      onError('signinPopupBlocked');
    } else if (code === 'auth/unauthorized-domain') {
      onError('signinUnauthorized');
    } else if (code === 'auth/network-request-failed') {
      onError('errOffline');
    } else {
      console.error(err);
      onError('signinError');
    }
    return null;
  }
}

function renderAuth() {
  const area = $('#authArea');
  if (state.connection !== 'ready') return;
  const u = state.user;
  if (!u) {
    area.innerHTML = `<button type="button" class="btn btn--sm btn--ghost" data-action="signin">${ICON_GOOGLE}<span>${esc(t('signIn'))}</span></button>`;
    return;
  }
  const name = u.displayName || t('defaultNameDisplay');
  const initial = esc(name.trim().charAt(0).toUpperCase() || '✿');
  const avatar = u.photoURL
    ? `<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer" />`
    : initial;
  area.innerHTML = `
    <div class="auth__user">
      <span class="avatar" aria-hidden="true">${avatar}</span>
      <span class="auth__name">${esc(name)}</span>
    </div>
    <button type="button" class="btn btn--sm btn--ghost" data-action="signout">${esc(t('signOut'))}</button>`;
}

// ───────────── Waitlist ─────────────
function renderWaitlist() {
  const countEl = $('#waitlistCount');
  const next = state.waitlistCount === null ? '·' : fmt(state.waitlistCount);
  if (countEl.textContent !== next) {
    const wasLoaded = countEl.textContent !== '·';
    countEl.textContent = next;
    if (wasLoaded) bump(countEl);
  }
  $('#waitlistNoun').textContent = state.waitlistCount === 1
    ? t('waitlistSuffixOne')
    : t('waitlistSuffixMany');

  const btn = $('#waitlistBtn');
  const busy = state.connection === 'connecting' || !!state.waitlistPhase;
  const joined = !busy && state.onWaitlist;
  let label = 'waitlistJoin';
  let message = state.waitlistMessage;
  if (state.connection === 'connecting') label = 'connecting';
  else if (state.connection === 'failed') {
    label = 'reconnect';
    message = 'loadError';
  } else if (state.waitlistPhase) label = state.waitlistPhase;
  else if (joined) label = 'waitlistJoined';
  else if (message) label = 'retryWaitlist';

  btn.classList.toggle('is-joined', joined);
  btn.classList.toggle('is-busy', busy);
  btn.disabled = busy;
  btn.setAttribute('aria-busy', String(busy));
  $('.btn__label', btn).textContent = t(label);
  const status = $('#waitlistStatus');
  const text = message ? t(message) : '';
  if (status.textContent !== text) status.textContent = text;
}

async function joinWaitlist() {
  if (state.connection !== 'ready' || state.waitlistPhase) return;
  if (state.onWaitlist) { toast(t('alreadyOnWaitlist')); return; }
  state.waitlistMessage = null;
  state.waitlistPhase = auth.currentUser ? 'joining' : 'signingIn';
  renderWaitlist();
  let slowTimer;
  try {
    if (navigator.onLine === false) { state.waitlistMessage = 'errOffline'; return; }
    const user = await ensureSignedIn((key) => { state.waitlistMessage = key; });
    if (!user) return;
    state.waitlistPhase = 'joining';
    renderWaitlist();
    // A slow commit may still succeed. Never start another write on a timer.
    slowTimer = setTimeout(() => {
      state.waitlistMessage = 'waiting';
      renderWaitlist();
    }, 10000);
    const entryRef = doc(db, 'waitlist', user.uid);
    let exists = false;
    try { exists = (await getDoc(entryRef)).exists(); } catch (e) { handleFirestoreError(e, OperationType.GET, entryRef.path); }
    if (auth.currentUser?.uid !== user.uid) return;
    if (exists) {
      state.onWaitlist = true;
      state.waitlistMessage = 'alreadyOnWaitlistShort';
      return;
    }
    const batch = writeBatch(db);
    batch.set(entryRef, { ownerId: user.uid, createdAt: serverTimestamp() });
    batch.update(doc(db, 'stats', 'waitlist'), { count: increment(1) });
    try { await batch.commit(); } catch (e) { handleFirestoreError(e, OperationType.WRITE, entryRef.path); }
    if (auth.currentUser?.uid !== user.uid) return;
    state.onWaitlist = true;
    petalBurst($('#waitlistBtn'));
    state.waitlistMessage = 'waitlistSuccess';
  } catch (err) {
    state.waitlistMessage = errorKey(err);
  } finally {
    clearTimeout(slowTimer);
    if (state.waitlistMessage === 'waiting') state.waitlistMessage = null;
    state.waitlistPhase = null;
    renderWaitlist();
  }
}

// ───────────── Concepts (voting wall) ─────────────
function renderConcepts() {
  const grid = $('#conceptGrid');
  if (!state.conceptsLoaded) return;
  if (state.concepts.length === 0) {
    grid.innerHTML = `<p class="empty">${esc(t('emptyConcepts'))}</p>`;
    return;
  }
  $$('.concept--skeleton, .empty', grid).forEach((el) => el.remove());

  const isZh = state.lang === 'zh';
  const total = state.concepts.reduce((sum, c) => sum + (Number(c.voteCount) || 0), 0);
  const top = Math.max(0, ...state.concepts.map((c) => Number(c.voteCount) || 0));
  const ids = new Set(state.concepts.map((c) => c.id));
  $$('.concept[data-id]', grid).forEach((el) => { if (!ids.has(el.dataset.id)) el.remove(); });

  state.concepts.forEach((c, index) => {
    let card = grid.querySelector(`.concept[data-id="${CSS.escape(c.id)}"]`);
    if (!card) {
      card = document.createElement('article');
      card.className = 'concept';
      card.dataset.id = c.id;
      card.innerHTML = `
        <figure class="concept__media">
          <img alt="" loading="lazy" decoding="async" />
          <span class="concept__badge" hidden></span>
        </figure>
        <div class="concept__body">
          <p class="concept__zh"></p>
          <h3 class="concept__title"></h3>
          <p class="concept__desc"></p>
          <div class="concept__share" aria-hidden="true"><span></span></div>
          <div class="concept__foot">
            <span class="concept__votes"><strong>0</strong><span class="concept__noun"></span></span>
            <button type="button" class="vote-btn" data-action="vote" data-id="${esc(c.id)}"></button>
          </div>
        </div>`;
    }
    // Keep DOM order aligned with Firestore order.
    if (grid.children[index] !== card) grid.insertBefore(card, grid.children[index] || null);

    const img = $('img', card);
    if (img.getAttribute('src') !== c.imageUrl) img.setAttribute('src', c.imageUrl || '');
    const displayTitle = isZh ? (c.titleZh || c.title || '') : (c.title || '');
    const displaySub = isZh ? (c.title || '') : (c.titleZh || '');
    const displayDesc = isZh ? (c.descriptionZh || c.description || '') : (c.description || '');
    const displayAlt = isZh
      ? (c.imageAltZh || c.imageAlt || c.titleZh || c.title || '')
      : (c.imageAlt || c.title || '');

    img.alt = displayAlt;
    $('.concept__zh', card).textContent = displaySub;
    $('.concept__title', card).textContent = displayTitle;
    $('.concept__desc', card).textContent = displayDesc;

    const votes = Number(c.voteCount) || 0;
    const strong = $('.concept__votes strong', card);
    const next = fmt(votes);
    if (strong.textContent !== next) { strong.textContent = next; if (card.isConnected && strong.dataset.init) bump(strong); }
    strong.dataset.init = '1';
    $('.concept__noun', card).textContent = votes === 1 ? t('voteUnitOne') : t('voteUnitMany');
    $('.concept__share span', card).style.width = total ? `${Math.round((votes / total) * 100)}%` : '0%';
    const badge = $('.concept__badge', card);
    badge.textContent = t('mostLoved');
    badge.hidden = !(votes > 0 && votes === top);

    const voted = state.myConceptVotes.has(c.id);
    const busy = state.pending.has(`concept:${c.id}`);
    const btn = $('.vote-btn', card);
    btn.classList.toggle('is-active', voted);
    btn.classList.toggle('is-busy', busy);
    btn.setAttribute('aria-pressed', String(voted));
    btn.setAttribute('aria-label', voted ? t('voteAriaRemove', displayTitle) : t('voteAriaAdd', displayTitle));
    btn.innerHTML = voted
      ? `${ICON_HEART}<span>${esc(t('voted'))}</span>`
      : `${ICON_HEART_OUTLINE}<span>${esc(t('vote'))}</span>`;

    if (!card.isConnected) grid.appendChild(card);
  });
}

async function toggleConceptVote(conceptId, btn) {
  const key = `concept:${conceptId}`;
  if (state.pending.has(key)) return;
  state.pending.add(key);
  renderConcepts();
  try {
    const user = await ensureSignedIn();
    if (!user) return;
    const voteRef = doc(db, 'conceptVotes', `${conceptId}_${user.uid}`);
    const conceptRef = doc(db, 'concepts', conceptId);
    let hasVote = false;
    try { hasVote = (await getDoc(voteRef)).exists(); } catch (e) { handleFirestoreError(e, OperationType.GET, voteRef.path); }

    const batch = writeBatch(db);
    if (hasVote) {
      batch.delete(voteRef);
      batch.update(conceptRef, { voteCount: increment(-1) });
    } else {
      batch.set(voteRef, { ownerId: user.uid, conceptId, createdAt: serverTimestamp() });
      batch.update(conceptRef, { voteCount: increment(1) });
    }
    try { await batch.commit(); } catch (e) { handleFirestoreError(e, OperationType.WRITE, conceptRef.path); }
    if (!hasVote) { state.myConceptVotes.add(conceptId); petalBurst(btn); }
    else state.myConceptVotes.delete(conceptId);
  } catch (err) {
    toast(friendlyError(err));
  } finally {
    state.pending.delete(key);
    renderConcepts();
  }
}

// ───────────── Ideas (wishlist) ─────────────
let unsubIdeas = null;
function subscribeIdeas() {
  unsubIdeas?.();
  state.ideasLoaded = false;
  const base = collection(db, 'ideas');
  const q = state.ideaSort === 'popular'
    ? query(base, orderBy('upvoteCount', 'desc'), limit(FEED_LIMIT))
    : query(base, orderBy('createdAt', 'desc'), limit(FEED_LIMIT));
  unsubIdeas = onSnapshot(
    q,
    (snap) => {
      state.ideas = snap.docs.map((d) => {
        const data = d.data({ serverTimestamps: 'estimate' });
        return {
          id: d.id,
          text: data.text,
          authorName: data.authorName,
          ownerId: data.ownerId,
          upvoteCount: Number(data.upvoteCount) || 0,
          createdAt: data.createdAt?.toDate?.() || null,
        };
      });
      if (state.ideaSort === 'popular') {
        state.ideas.sort((a, b) => (b.upvoteCount - a.upvoteCount) || ((b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0)));
      }
      const firstLoad = !state.ideasLoaded;
      state.ideasLoaded = true;
      renderIdeas(firstLoad);
    },
    listenerError(OperationType.LIST, 'ideas')
  );
}

function renderIdeas(firstLoad = false) {
  const feed = $('#ideaFeed');
  if (!state.ideasLoaded) return;
  if (state.ideas.length === 0) {
    feed.innerHTML = `<li class="empty">${esc(t('emptyIdeas'))}</li>`;
    return;
  }
  const uid = state.user?.uid;
  feed.innerHTML = state.ideas.map((idea) => {
    const up = state.myIdeaUpvotes.has(idea.id);
    const busy = state.pending.has(`idea:${idea.id}`);
    const isNew = !firstLoad && !state.seenIdeas.has(idea.id);
    const mine = Boolean(uid && idea.ownerId === uid);
    const authorDisplay = !idea.authorName || idea.authorName === DEFAULT_NAME
      ? t('defaultNameDisplay')
      : idea.authorName;
    return `
      <li class="idea${isNew ? ' is-new' : ''}" data-id="${esc(idea.id)}">
        <div>
          <p class="idea__text">${esc(idea.text)}</p>
          <p class="idea__meta">
            <span>— ${esc(authorDisplay)}${mine ? esc(t('youTag')) : ''}</span>
            <span aria-hidden="true">·</span>
            <time ${idea.createdAt ? `datetime="${idea.createdAt.toISOString()}"` : ''}>${esc(timeAgo(idea.createdAt))}</time>
            ${mine ? `<button type="button" class="idea__delete" data-action="delete-idea" data-id="${esc(idea.id)}">${esc(t('remove'))}</button>` : ''}
          </p>
        </div>
        <button type="button" class="upvote${up ? ' is-active' : ''}${busy ? ' is-busy' : ''}"
          data-action="upvote" data-id="${esc(idea.id)}" aria-pressed="${up}"
          aria-label="${esc(up ? t('upvoteAriaRemove', idea.upvoteCount) : t('upvoteAriaAdd', idea.upvoteCount))}">
          ${ICON_SPROUT}<span>${fmt(idea.upvoteCount)}</span>
        </button>
      </li>`;
  }).join('');
  state.ideas.forEach((i) => state.seenIdeas.add(i.id));
}

async function toggleIdeaUpvote(ideaId, btn) {
  const key = `idea:${ideaId}`;
  if (state.pending.has(key)) return;
  state.pending.add(key);
  renderIdeas();
  try {
    const user = await ensureSignedIn();
    if (!user) return;
    const upRef = doc(db, 'ideaUpvotes', `${ideaId}_${user.uid}`);
    const ideaRef = doc(db, 'ideas', ideaId);
    let hasUp = false;
    try { hasUp = (await getDoc(upRef)).exists(); } catch (e) { handleFirestoreError(e, OperationType.GET, upRef.path); }

    const batch = writeBatch(db);
    if (hasUp) {
      batch.delete(upRef);
      batch.update(ideaRef, { upvoteCount: increment(-1) });
    } else {
      batch.set(upRef, { ownerId: user.uid, ideaId, createdAt: serverTimestamp() });
      batch.update(ideaRef, { upvoteCount: increment(1) });
    }
    try { await batch.commit(); } catch (e) { handleFirestoreError(e, OperationType.WRITE, ideaRef.path); }
    if (!hasUp) { state.myIdeaUpvotes.add(ideaId); petalBurst(btn); }
    else state.myIdeaUpvotes.delete(ideaId);
  } catch (err) {
    toast(friendlyError(err));
  } finally {
    state.pending.delete(key);
    renderIdeas();
  }
}

async function submitIdea(e) {
  e.preventDefault();
  if (state.connection !== 'ready') return;
  const textarea = $('#ideaText');
  const submit = $('#ideaSubmit');
  const text = textarea.value.trim().replace(/\n{3,}/g, '\n\n');
  if (text.length < IDEA_MIN) { toast(t('ideaTooShort')); textarea.focus(); return; }
  if (text.length > IDEA_MAX) { toast(t('ideaTooLong', IDEA_MAX)); return; }
  if (state.pending.has('idea-submit')) return;
  state.pending.add('idea-submit');
  submit.disabled = true;
  submit.classList.add('is-busy');
  try {
    const user = await ensureSignedIn();
    if (!user) return;
    const tokenResult = await user.getIdTokenResult();
    const tokenName = typeof tokenResult.claims?.name === 'string' ? tokenResult.claims.name : '';
    const codePointLen = [...tokenName].length;
    const authorName = codePointLen >= 1 && codePointLen <= 100 ? tokenName : DEFAULT_NAME;
    try {
      await addDoc(collection(db, 'ideas'), {
        text,
        ownerId: user.uid,
        authorName,
        createdAt: serverTimestamp(),
        upvoteCount: 0,
      });
    } catch (err) { handleFirestoreError(err, OperationType.CREATE, 'ideas'); }
    textarea.value = '';
    updateCounter();
    petalBurst(submit);
    toast(t('ideaSubmitted'));
    if (state.ideaSort !== 'latest') setSort('latest');
  } catch (err) {
    toast(friendlyError(err));
  } finally {
    state.pending.delete('idea-submit');
    submit.disabled = false;
    submit.classList.remove('is-busy');
  }
}

async function deleteIdea(ideaId) {
  if (!state.user) return;
  if (!window.confirm(t('confirmDelete'))) return;
  try {
    try { await deleteDoc(doc(db, 'ideas', ideaId)); } catch (e) { handleFirestoreError(e, OperationType.DELETE, `ideas/${ideaId}`); }
    toast(t('ideaDeleted'));
  } catch (err) {
    toast(friendlyError(err));
  }
}

function updateCounter() {
  const len = $('#ideaText').value.length;
  const el = $('#ideaCounter');
  el.textContent = `${len} / ${IDEA_MAX}`;
  el.classList.toggle('is-near', len > IDEA_MAX - 30);
}

function setSort(sort) {
  if (state.ideaSort === sort) return;
  state.ideaSort = sort;
  $$('.segmented__btn').forEach((b) => {
    const active = b.dataset.sort === sort;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-selected', String(active));
  });
  if (state.connection === 'ready') subscribeIdeas();
}

// ───────────── Listeners ─────────────
function listenPublic() {
  onSnapshot(
    query(collection(db, 'concepts'), orderBy('order', 'asc')),
    (snap) => {
      state.concepts = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      state.conceptsLoaded = true;
      renderConcepts();
    },
    listenerError(OperationType.LIST, 'concepts')
  );
  onSnapshot(
    doc(db, 'stats', 'waitlist'),
    (snap) => {
      state.waitlistCount = snap.exists() ? Number(snap.data().count) || 0 : 0;
      renderWaitlist();
    },
    listenerError(OperationType.GET, 'stats/waitlist')
  );
  subscribeIdeas();
}

let userUnsubs = [];
function handleAuthChange(user) {
  userUnsubs.forEach((u) => u());
  userUnsubs = [];
  if (state.user?.uid !== user?.uid) state.waitlistMessage = null;
  state.user = user;
  state.myConceptVotes = new Set();
  state.myIdeaUpvotes = new Set();
  state.onWaitlist = false;
  renderAuth();
  renderWaitlist();
  renderConcepts();
  renderIdeas();
  if (!user) return;
  $('#signinHelp').hidden = true;

  userUnsubs.push(onSnapshot(
    query(collection(db, 'conceptVotes'), where('ownerId', '==', user.uid)),
    (snap) => { state.myConceptVotes = new Set(snap.docs.map((d) => d.data().conceptId)); renderConcepts(); },
    listenerError(OperationType.LIST, 'conceptVotes')
  ));
  userUnsubs.push(onSnapshot(
    query(collection(db, 'ideaUpvotes'), where('ownerId', '==', user.uid)),
    (snap) => { state.myIdeaUpvotes = new Set(snap.docs.map((d) => d.data().ideaId)); renderIdeas(); },
    listenerError(OperationType.LIST, 'ideaUpvotes')
  ));
  userUnsubs.push(onSnapshot(
    doc(db, 'waitlist', user.uid),
    (snap) => {
      if (snap.metadata.hasPendingWrites) return;
      state.onWaitlist = snap.exists();
      if (state.onWaitlist && !state.waitlistPhase) state.waitlistMessage = null;
      renderWaitlist();
    },
    listenerError(OperationType.GET, `waitlist/${user.uid}`)
  ));
}

// ───────────── UI wiring ─────────────
function bindUI() {
  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const { action, id } = el.dataset;
    switch (action) {
      case 'toggle-lang':
        state.lang = state.lang === 'zh' ? 'en' : 'zh';
        try { localStorage.setItem(LANG_KEY, state.lang); } catch { /* ignore */ }
        applyLanguage();
        break;
      case 'signin': await ensureSignedIn(); break;
      case 'signout': await signOut(auth); toast(t('signedOut')); break;
      case 'waitlist':
        if (state.connection === 'failed') await connect();
        else await joinWaitlist();
        break;
      case 'vote': await toggleConceptVote(id, el); break;
      case 'upvote': await toggleIdeaUpvote(id, el); break;
      case 'delete-idea': await deleteIdea(id); break;
      case 'dismiss-help': $('#signinHelp').hidden = true; break;
      default: break;
    }
  });
  $$('.segmented__btn').forEach((b) => b.addEventListener('click', () => setSort(b.dataset.sort)));
  $('#ideaForm').addEventListener('submit', submitIdea);
  $('#ideaText').addEventListener('input', updateCounter);
  // Refresh relative timestamps once a minute.
  setInterval(() => renderIdeas(), 60_000);
}

async function loadConfig(signal) {
  const response = await fetch('/firebase-applet-config.json', { signal, cache: 'no-store' });
  if (!response.ok) throw new Error('Configuration unavailable');
  const config = await response.json();
  if (!config?.apiKey || !config.projectId || !config.authDomain || !config.appId) {
    throw new Error('Invalid configuration');
  }
  return config;
}

let reloadRequired = false;
async function connect() {
  if (reloadRequired) {
    // A failed module import stays cached for this document.
    const url = new URL(location.href);
    url.searchParams.set('lang', state.lang);
    if (url.href === location.href) location.reload();
    else location.replace(url);
    return;
  }
  state.connection = 'connecting';
  renderWaitlist();
  const controller = new AbortController();
  let timer;
  try {
    let sdkReady = false;
    const modules = Promise.all([
      import(`${SDK}/firebase-app.js`),
      import(`${SDK}/firebase-auth.js`),
      import(`${SDK}/firebase-firestore.js`),
    ]).then((loaded) => {
      sdkReady = true;
      return loaded;
    }).catch((err) => {
      reloadRequired = true;
      throw err;
    });
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => {
        if (!sdkReady) reloadRequired = true;
        reject(new Error('Connection timed out'));
      }, 12000);
    });
    const [[appSdk, authSdk, store], cfg] = await Promise.race([
      Promise.all([modules, loadConfig(controller.signal)]), timeout,
    ]);
    // Once setup starts, reconnect with a fresh document to avoid duplicate listeners.
    reloadRequired = true;
    const app = appSdk.initializeApp(cfg);
    auth = authSdk.getAuth(app);
    db = store.getFirestore(app, cfg.firestoreDatabaseId);
    ({ GoogleAuthProvider, signInWithPopup, signOut } = authSdk);
    ({ collection, doc, query, where, orderBy, limit, onSnapshot,
      writeBatch, increment, serverTimestamp, getDoc, addDoc, deleteDoc } = store);
    listenPublic();
    authSdk.onAuthStateChanged(auth, handleAuthChange);
    state.connection = 'ready';
    renderAuth();
    $('#ideaSubmit').disabled = false;
    if (window.self !== window.top) showSigninHelp();
  } catch (err) {
    controller.abort();
    state.connection = 'failed';
    console.error(err);
  } finally {
    clearTimeout(timer);
    renderWaitlist();
  }
}

function main() {
  // Firebase Auth authorizes `localhost`, not `127.0.0.1`.
  const url = new URL(window.location.href);
  if (url.hostname === '127.0.0.1') {
    url.hostname = 'localhost';
    window.location.replace(url.toString());
    return;
  }
  $('#ideaSubmit').disabled = true;
  bindUI();
  applyLanguage();
  connect();
}

main();
