(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const screens = ['title-screen', 'game-screen', 'result-screen'];
  const names = ['THE REGULAR', 'THE NIGHT OWL', 'THE QUIET ONE', 'THE UMBRELLA KID', 'THE LAST CUSTOMER', 'THE INSOMNIAC', 'THE BUS STOP POET', 'THE PERSON IN  A HURRY'];
  const avatars = ['◉', '◈', '✦', '☻', '◌', '♟', '☂', '✧'];
  const orders = {
    soup: { name: 'MYSTERY SOUP', price: 8, lines: ['One mystery soup, please.', 'A bowl of the warm stuff.', 'Surprise me with the soup.'] },
    snack: { name: 'NIGHT SNACK', price: 5, lines: ['Got anything crunchy?', 'One night snack, please.', 'Need a little something.'] },
    tea: { name: 'BLACK TEA', price: 4, lines: ['A black tea. No sugar.', 'Tea, please. Long night.', 'Something warm to drink.'] }
  };
  const events = [
    { name: 'RAINY RUSH', note: 'Everyone wants something warm. Tea tips are doubled.', teaTip: 2, patience: .92 },
    { name: 'SLOW EVENING', note: 'The street is quiet. Customers are more patient.', teaTip: 0, patience: 1.3 },
    { name: 'SOUP WEATHER', note: 'The mystery soup is strangely popular tonight.', soupTip: 2, patience: 1 },
    { name: 'POWER HUM', note: 'The neon is buzzing. Perfect orders earn a little extra.', perfectBonus: 2, patience: 1 },
    { name: 'JUST ANOTHER NIGHT', note: 'Same rain. Same shop. Probably.', patience: 1 }
  ];
  const fresh = () => ({
    day: 1, cash: 35, rating: 3, served: 0, happy: 0, stock: 9,
    upgrades: { counter: 0, stock: 0, quality: 0, neon: 0 },
    sound: true, totalEarned: 0, totalServed: 0, bestStreak: 0,
    achievements: [], saveTime: Date.now()
  });
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem('vandism-save') || '{}');
      const base = fresh();
      return { ...base, ...saved, upgrades: { ...base.upgrades, ...(saved.upgrades || {}) }, achievements: Array.isArray(saved.achievements) ? saved.achievements : [] };
    } catch { return fresh(); }
  }
  let state = load(), customer = null, patienceTimer = null, patience = 100;
  let shiftEarned = 0, shiftServed = 0, shiftHappy = 0, shiftOpen = false;
  let streak = 0, event = events[4], shiftTips = 0, audioCtx = null, customerTimeout = null;

  function save() { state.saveTime = Date.now(); try { localStorage.setItem('vandism-save', JSON.stringify(state)); } catch { toast('SAVE UNAVAILABLE ON THIS DEVICE'); } }
  function show(id) { screens.forEach(s => $(s).classList.toggle('hidden', s !== id)); }
  function money(n) { return '$' + Math.floor(n); }
  function sound(freq = 420, duration = .08, type = 'sine') {
    if (!state.sound) return;
    try {
      audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(.04, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(.001, audioCtx.currentTime + duration);
      o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + duration);
    } catch { /* Audio is optional. */ }
  }
  function toast(message) {
    $('toast').textContent = message;
    clearTimeout(toast.t);
    toast.t = setTimeout(() => { if ($('toast')) $('toast').textContent = ''; }, 2200);
  }
  function updateHud() {
    $('day-label').textContent = String(state.day).padStart(2, '0');
    $('cash-label').textContent = money(state.cash);
    $('rating-label').textContent = '★ ' + state.rating.toFixed(1);
    $('register-cash').textContent = state.cash;
    $('served-label').textContent = `CUSTOMERS ${shiftServed} / 8`;
    $('stock-label').textContent = 'STOCK ' + state.stock;
    $('streak-label').textContent = 'STREAK ×' + streak;
  }
  function setCustomerButtons(enabled) { document.querySelectorAll('.item-btn').forEach(b => { b.disabled = !enabled || !shiftOpen; }); }
  function chooseEvent() {
    const pool = events.slice(0, 4);
    if (state.day % 4 === 0) return events[3];
    return Math.random() < .22 ? events[Math.floor(Math.random() * pool.length)] : events[4];
  }
  function newCustomer() {
    if (!shiftOpen) return;
    clearInterval(patienceTimer);
    const keys = Object.keys(orders), key = keys[Math.floor(Math.random() * keys.length)];
    const type = Math.floor(Math.random() * names.length);
    const basePatience = 100 + state.upgrades.counter * 12;
    const impatient = type === 7;
    customer = { key, name: names[type], avatar: avatars[type], impatient, patient: type === 2 || type === 3 };
    patience = basePatience * (impatient ? .78 : customer.patient ? 1.22 : 1) * event.patience;
    $('customer-avatar').textContent = customer.avatar;
    $('customer-name').textContent = customer.name;
    $('customer-order').textContent = orders[key].lines[Math.floor(Math.random() * orders[key].lines.length)];
    $('customer-mood').textContent = impatient ? ' in a hurry' : customer.patient ? ' happy to wait' : ' patiently waiting';
    $('patience-bar').style.width = '100%';
    $('scene-title').textContent = impatient ? 'MAKE IT QUICK' : 'A CUSTOMER HAS ARRIVED';
    setCustomerButtons(true);
    patienceTimer = setInterval(() => {
      patience -= Math.max(.85, 2.15 - state.upgrades.counter * .23);
      $('patience-bar').style.width = Math.max(0, patience / (basePatience * (impatient ? .78 : customer.patient ? 1.22 : 1) * event.patience) * 100) + '%';
      if (patience <= 0) missCustomer();
    }, 400);
    updateHud();
  }
  function nextCustomer() {
    clearTimeout(customerTimeout);
    if (shiftServed >= 8) endShift(); else customerTimeout = setTimeout(newCustomer, 850);
  }
  function missCustomer() {
    clearInterval(patienceTimer);
    if (!customer || !shiftOpen) return;
    streak = 0; shiftServed++; customer = null;
    state.rating = Math.max(1, state.rating - .09);
    $('customer-name').textContent = 'NOBODY';
    $('customer-order').textContent = 'The customer left quietly.';
    $('customer-mood').textContent = ' maybe next time';
    $('customer-avatar').textContent = '…';
    $('scene-title').textContent = 'THE SHOP IS QUIET AGAIN';
    $('patience-bar').style.width = '0%';
    setCustomerButtons(false); updateHud(); sound(120, .15, 'triangle'); save(); nextCustomer();
  }
  function unlock(id, title) {
    if (state.achievements.includes(id)) return;
    state.achievements.push(id); toast('BADGE UNLOCKED · ' + title); sound(760, .18, 'sine'); save();
  }
  function serve(key) {
    if (!shiftOpen || !customer) return;
    if (state.stock <= 0) { toast('OUT OF STOCK — RESTOCK FIRST'); sound(130); return; }
    const order = orders[key], correct = customer.key === key;
    state.stock--; shiftServed++; state.totalServed++;
    let earned = correct ? order.price : Math.max(1, Math.floor(order.price * .3));
    let tip = 0;
    if (correct) {
      streak++; shiftHappy++;
      tip = 1 + state.upgrades.quality + (event[key + 'Tip'] || 0);
      if (streak % 3 === 0) tip += 3;
      if (event.perfectBonus) tip += event.perfectBonus;
      if (customer.patient) tip++;
      if (state.upgrades.neon > 0 && Math.random() < Math.min(.55, state.upgrades.neon * .12)) tip += 2;
      earned += tip; shiftTips += tip;
      state.rating = Math.min(5, state.rating + .035);
      if (streak > state.bestStreak) state.bestStreak = streak;
      toast(streak % 3 === 0 ? `PERFECT STREAK ×${streak} · +${money(earned)}` : `ORDER PERFECT · +${money(earned)}`);
    } else {
      streak = 0; state.rating = Math.max(1, state.rating - .075);
      toast('WRONG ORDER… THEY ACCEPTED IT. +' + money(earned));
    }
    state.cash += earned; state.totalEarned += earned; shiftEarned += earned;
    customer = null; clearInterval(patienceTimer); $('patience-bar').style.width = '0%';
    $('customer-name').textContent = correct ? 'THANK YOU' : '…THANKS?';
    $('customer-order').textContent = correct ? (tip ? `That hit the spot. Here's a ${money(tip)} tip.` : 'That hit the spot.') : 'Well. It is technically food.';
    $('customer-mood').textContent = correct ? ' leaving happy' : ' walking away slowly';
    $('customer-avatar').textContent = correct ? '✦' : '?';
    $('scene-title').textContent = correct ? 'GOOD SERVICE' : 'QUESTIONABLE SERVICE';
    setCustomerButtons(false); updateHud(); save(); sound(correct ? 620 : 220, .12);
    if (shiftServed >= 8) nextCustomer(); else nextCustomer();
  }
  function startShift() {
    shiftEarned = 0; shiftServed = 0; shiftHappy = 0; shiftTips = 0; streak = 0;
    shiftOpen = true; event = chooseEvent(); show('game-screen');
    $('time-label').textContent = `12:00 AM · NIGHT SHIFT ${String(state.day).padStart(2, '0')}`;
    $('clock-time').textContent = '12:00';
    $('event-name').textContent = event.name;
    $('event-note').textContent = event.note;
    updateHud(); newCustomer(); save();
  }
  function endShift() {
    if (!shiftOpen) return;
    shiftOpen = false; clearInterval(patienceTimer); clearTimeout(customerTimeout); customer = null;
    const bonus = shiftHappy >= 6 ? 12 : shiftHappy >= 4 ? 8 : 5;
    const challengeBonus = shiftHappy >= 5 ? 5 : 0;
    state.cash += bonus + challengeBonus; state.totalEarned += bonus + challengeBonus;
    if (shiftHappy >= 5) unlock('five-star-service', 'FIVE-STAR SERVICE');
    if (state.totalServed >= 25) unlock('familiar-face', 'FAMILIAR FACE');
    if (state.bestStreak >= 5) unlock('perfect-run', 'PERFECT RUN');
    if (state.day >= 5) unlock('night-owl', 'NIGHT OWL');
    state.day++; save();
    $('result-title').textContent = shiftHappy >= 6 ? 'NIGHT WELL SPENT' : 'SHIFT COMPLETE';
    $('earned-label').textContent = money(shiftEarned + bonus + challengeBonus);
    $('result-served').textContent = shiftServed;
    $('result-happy').textContent = shiftHappy;
    $('result-rating').textContent = '★ ' + state.rating.toFixed(1);
    $('result-bonus').textContent = '+' + money(bonus + challengeBonus);
    $('result-tips').textContent = money(shiftTips);
    $('result-streak').textContent = '×' + state.bestStreak;
    $('result-note').textContent = shiftHappy >= 6 ? 'The regulars are starting to trust you. The soup is still unidentified.' : 'Not bad. The shop is still standing, and so are you. Probably.';
    show('result-screen'); sound(520, .2);
  }
  function modal(html) { $('modal-content').innerHTML = html; $('modal-backdrop').classList.remove('hidden'); }
  function closeModal() { $('modal-backdrop').classList.add('hidden'); }
  function openUpgrades() {
    const data = [
      ['counter', 'SOFTER STOOLS', 'Customers wait longer before leaving.', 15],
      ['stock', 'DEEP STORAGE', 'Restock gives you more items.', 20],
      ['quality', 'HOUSE RECIPE', 'Earn bigger tips on correct orders.', 25],
      ['neon', 'BRIGHTER NEON', 'A brighter sign attracts better tippers.', 35]
    ];
    modal(`<p class="eyebrow">REINVEST IN THE STRANGE</p><h3>SHOP UPGRADES</h3>${data.map(([id, name, desc, base]) => {
      const level = state.upgrades[id], cost = base + level * (id === 'neon' ? 18 : 10);
      return `<div class="upgrade-row"><div><b>${name} · LV ${level}</b><small>${desc}</small></div><button data-upgrade="${id}" ${state.cash < cost ? 'disabled' : ''}>${money(cost)}</button></div>`;
    }).join('')}<p>Every upgrade stays with you between shifts. No refunds. The stools are emotionally attached.</p>`);
    $('modal-content').querySelectorAll('[data-upgrade]').forEach(b => b.onclick = () => buyUpgrade(b.dataset.upgrade));
  }
  function buyUpgrade(id) {
    const base = { counter: 15, stock: 20, quality: 25, neon: 35 }[id];
    const cost = base + state.upgrades[id] * (id === 'neon' ? 18 : 10);
    if (state.cash < cost) return;
    state.cash -= cost; state.upgrades[id]++;
    if (id === 'counter') state.rating = Math.min(5, state.rating + .1);
    save(); updateHud(); openUpgrades(); sound(700, .1);
  }
  function restock() {
    const cost = 6 + state.upgrades.stock * 2;
    if (state.cash < cost) { toast('NOT ENOUGH CASH'); return; }
    state.cash -= cost; state.stock += 6 + state.upgrades.stock * 3;
    save(); updateHud(); toast('SHELVES REFILLED'); sound(480, .08);
  }
  function settings() {
    modal(`<p class="eyebrow">KEEP IT QUIET</p><h3>SETTINGS & RECORDS</h3><div class="setting-row"><span>Sound effects</span><button id="sound-toggle">${state.sound ? 'ON' : 'OFF'}</button></div><div class="setting-row"><span>Lifetime customers</span><b>${state.totalServed}</b></div><div class="setting-row"><span>Lifetime earnings</span><b>${money(state.totalEarned)}</b></div><div class="setting-row"><span>Best streak</span><b>×${state.bestStreak}</b></div><div class="setting-row"><span>Badges earned</span><b>${state.achievements.length}/4</b></div><div class="setting-row"><span>Save data</span><button id="save-now">SAVE NOW</button></div><p>Your progress saves automatically on this device.</p>`);
    $('sound-toggle').onclick = () => { state.sound = !state.sound; save(); settings(); };
    $('save-now').onclick = () => { save(); toast('GAME SAVED'); closeModal(); };
  }
  $('start-btn').onclick = () => { sound(500, .12); startShift(); };
  $('next-shift-btn').onclick = () => { sound(500, .12); startShift(); };
  $('end-shift-btn').onclick = endShift;
  $('restock-btn').onclick = restock;
  $('upgrade-btn').onclick = openUpgrades;
  $('settings-btn').onclick = settings;
  $('modal-close').onclick = closeModal;
  $('modal-backdrop').onclick = e => { if (e.target === $('modal-backdrop')) closeModal(); };
  $('reset-btn').onclick = () => { if (confirm('Reset all progress on this device? This cannot be undone.')) { state = fresh(); save(); updateHud(); show('title-screen'); } };
  document.querySelectorAll('.item-btn').forEach(b => b.onclick = () => serve(b.dataset.item));
  document.addEventListener('keydown', e => {
    if (e.key === '1') serve('soup'); if (e.key === '2') serve('snack'); if (e.key === '3') serve('tea'); if (e.key === 'Escape') closeModal();
  });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => {});
  updateHud();
})();
