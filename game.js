// War World: the game itself. 60 fixed steps a second; every distance is in pixels of a 400 x 224 screen.
const G = (() => {
  const T = 16, W = 400, H = 224, { S, INK, mk, text } = ART;
  // The final boss has 50 lives and giant cannons (the designer's rules). The Furnace's 28 is Claude's number.
  // Level Three (Claude's numbers): Sir Clank has 26 lives; a guard is a robot whose shield stops the first hit.
  // Level Two (Claude's numbers): Captain Cyclone has 25 lives; wind is how hard gusts push; twisterSpeed is how fast the tornado chases.
  // the designer's rules: robbers have 1 life, robots 3; fists take 1, the cardboard sword 2, a gun 2.5 (he halved every gun on 2027-01-01). The boss has bossBars x bossBar lives.
  // Machine gun (the designer's rule): any villain has a 5% chance of dropping one, with 100 bullets, and a 5% chance of a shotgun instead. Claude's numbers: 20 shells, 8 pellets a shell, half a life a pellet. A bullet takes half a life too, and bosses take half of that from both
  const RULES = { coins: 2, bossCoins: 20, featCoins: 100, mgChance: .05, mgBullets: 100, mgHit: .5, shotgunChance: .05, shells: 20, pellets: 8, pelletHit: .5, hearts: 10, lives: { crook: 1, robot: 3, drone: 3, launcher: 3, glider: 1, guard: 3, bomber: 1, saucer: 3 }, bossBar: 10, fists: 1, sword: 2, gun: 2.5, sling: 2, stomp: 2, deflect: 5, gunShots: 4, disguise: 720, bossBars: 2, cyclone: 25, clank: 26, furnace: 28, final: 50, shell: 3, wind: .55, twisterSpeed: 1.3 };
  // Hard (the designer's rules): half the hearts; every enemy and boss has double the lives and fires double the projectiles; twice as many villains; and every boss gets back up for a second stage with double the lives of the first. Claude's choice: dying in the second stage starts him at the second stage again
  const tough = () => run && run.hard ? 2 : 1;
  const SPEED = { run: 1.75, walk: 1.25, sneak: .75 }; // pixels a step; jumps always carry at running speed, so every gap works in both modes
  // Suits of armor: beat this many of a kind of villain and the suit drops. Hearts add together.
  const SUITS = [{ id: 'iron', name: 'Iron armor', kind: 'crooks', need: 1, hearts: 3 }, { id: 'gold', name: 'Gold armor', kind: 'robots', need: 1, hearts: 5 }, { id: 'diamond', name: 'Diamond armor', kind: 'crooks', need: 10, hearts: 8 }, { id: 'titanium', name: 'Titanium armor', kind: 'robots', need: 10, hearts: 13 }];
  const WEAPONS = { fists: 'Fists', sword: 'Cardboard sword', sling: 'Slingshot', gun: 'Gun', shotgun: 'Shotgun', mg: 'Machine gun' };
  // The shop (the designer's idea): beat the last level to open it, pay with coins, which every villain drops. Prices and coin counts are Claude's. The wallet is kept apart from a run, so it lasts
  const OUTFITS = [{ id: 'ww2', name: 'WW2 uniform', price: 200, text: '+29 hearts, worn instead of metal armor' }, { id: 'clown', name: 'Clown outfit', price: 80, text: 'Just for laughs' }, { id: 'cat', name: 'Cat ears', price: 40, text: 'Just for looks' }, { id: 'robot', name: 'Robot disguise', price: 100, text: 'Fools robots and never runs out' }];
  // Achievements (the designer's idea): win a boss fight without losing a heart, both stages on Hard, for RULES.featCoins the first time. Titles are Claude's
  const FEATS = [{ id: 'baron', boss: 'The Scrap Baron', name: 'Scrap Master' }, { id: 'cyclone', boss: 'Captain Cyclone', name: 'Calm in the Storm' }, { id: 'clank', boss: 'Sir Clank', name: 'Not a Scratch' }, { id: 'furnace', boss: 'The Furnace', name: 'Fireproof' }, { id: 'final', boss: 'Pitch Black Robot', name: 'Untouchable' }];
  let feat = null; // the achievement banner on screen
  let wallet = { open: false, coins: 0, owned: [], worn: null, feats: [] };
  function unhurt(b) { const f = FEATS.find(f => f.id === b.kind); if (b.touched || p.dead || !f) return; if (wallet.feats.includes(f.id)) return word('No damage!', mid(p), p.y - 14, '#ffe25c'); wallet.feats.push(f.id); earn(RULES.featCoins); feat = { name: f.name, n: 330 }; SND.play('medal'); }
  const earn = n => { wallet.coins += n; on.wallet?.(wallet); };
  const low = mk(W, H); let g = low.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let L, bg, land, day, dark, wx = {}, movers = [], clock = 0, crumbs = {}, view, out, state = 'title', p, foes, items, shots, echo = [], fx, words, toy, warn, boss, cam = 0, shake = 0, freeze = 0, t = 0, amb = 0, arena = false, wonT = 0, msg = null;
  let run = null; // everything that is saved
  let cursor = null, mouse = null; // cursor: where the mouse points, in screen pixels. mouse: the same during play; null on touch screens or when the mouse leaves the page, which aims straight ahead
  const keys = {}, hit = {};
  const on = {}; // hooks the page fills in: hud, over, won, hint
  const newRun = name => ({ name, level: 0, cp: 0, weapons: ['fists', 'sword'], cur: 'sword', ammo: 0, bullets: 0, shells: 0, boots: false, toys: 0, robotBox: 0, maskHat: 0, taken: [], scraps: 0, kos: 0, hurts: 0, time: 0, armor: [], suits: [], crooks: 0, robots: 0, walk: false, hard: false, stage: 0 });

  // what the hero brings into a level: his gear from the last one, or a starter bag if he jumps straight in
  const kit = (name, level, old) => { const r = Object.assign(newRun(name), { level }); if (!level) return r;
    r.armor = LEVELS.slice(0, level).map(l => l.armor); if (level > 1) Object.assign(r, { suits: ['iron', 'gold'], crooks: 5, robots: 5 }); if (level > 3) Object.assign(r, { suits: ['iron', 'gold', 'diamond'], crooks: 10, robots: 7 });
    Object.assign(r, { weapons: ['fists', 'sword', 'sling'], boots: true, toys: 2, robotBox: 1, maskHat: 1 }); if (!old) return r; const { armor, suits, crooks, robots } = r;
    for (const k of ['weapons', 'cur', 'ammo', 'bullets', 'shells', 'boots', 'toys', 'robotBox', 'maskHat', 'armor', 'suits', 'crooks', 'robots', 'walk']) r[k] = JSON.parse(JSON.stringify(old[k] ?? r[k])); // skipping a level never leaves him worse off than starting fresh
    r.armor = [...new Set([...armor, ...r.armor])]; r.suits = [...new Set([...suits, ...r.suits])]; r.crooks = Math.max(crooks, r.crooks); r.robots = Math.max(robots, r.robots); r.boots = true; if (!r.weapons.includes('sling')) r.weapons.splice(2, 0, 'sling'); return r; };
  function loadLevel(i) { L = LEVELS[i]; L.base ??= L.map.map(r => r.slice()); L.map = L.base.map(r => r.slice()); day ||= ART.meadow(W, H); L.land ||= ART.terrain(L, T); land = L.land; bg = L.theme ? L.sky ||= ART[L.theme](W, H, day) : day; dark = null; if (L.storm) { bg = L.sky ||= ART.storm(W, H, day); dark = L.dark ||= ART.dusk(land, '#7482b4'); } SND.level(i); L.total ??= L.spawns.filter(s => s.t === 'scrap').length; }
  const SIZE = { robot: [14, 22], drone: [14, 22], crook: [12, 22], launcher: [14, 13], glider: [12, 22], guard: [14, 23], bomber: [12, 22], saucer: [26, 13] }, crooked = f => f.t === 'crook' || f.t === 'glider' || f.t === 'bomber';
  // Hard: a partner for a villain, a few steps away on the same footing
  function partner(f) {
    const air = f.t === 'drone' || f.t === 'glider' || f.t === 'saucer', spiky = x => (L.spikes || []).some(([a, , n]) => x + f.w > a * T - 4 && x < (a + n) * T + 4);
    for (const d of [34, -34, 46, -46, 26, -26, 60, -60, 18, -18]) { const x = f.x + d, y = f.y + (air ? (d > 0 ? -14 : 14) : 0); if (x < 24 || y < 8) continue;
      let ok = true; for (let i = 0; i <= 4 && ok; i++) { const X = x + f.w * i / 4; for (let Y = y + 1; Y < y + f.h; Y += 7) if (solid(X, Y)) ok = false; if (solid(X, y + f.h - 1)) ok = false; if (!air && !tile(X, f.y + f.h + 4)) ok = false; } if (!air && spiky(x)) ok = false;
      if (ok) return { ...f, x, y, hx: f.hx + d, hy: f.hy + y - f.y, cd: f.cd + 38, t0: f.t0 + 60 }; }
    return { ...f, x: f.x + 7, hx: f.hx + 7, cd: f.cd + 38, t0: f.t0 + 60 };
  }
  function populate() {
    foes = []; items = []; shots = []; echo = []; fx = []; words = []; toy = null; warn = null; boss = null; arena = false; amb = 120; wx = { mode: 'still', n: 120, dir: 1, push: 0, zap: 150, strikes: [], flash: 0, tor: null, chased: false, clear: 0, calm: false };
    movers = (L.movers || []).map(([x, y, x2, y2, n, time]) => ({ a: [x * T, y * T], b: [x2 * T, y2 * T], w: n * T, h: 9, time, x: x * T, y: y * T, dx: 0, dy: 0 })); clock = 0;
    for (const k in crumbs) { const [x, y] = k.split(','); if (L.base[y]?.[x] === 4) L.map[y][x] = 4; } crumbs = {};
    for (const id of run.taken) if (id[0] === '#') { const [x, y] = id.slice(1).split(','); L.map[y][x] = 0; }
    for (const s of L.spawns) {
      if (SIZE[s.t]) { const [w, h] = SIZE[s.t]; foes.push({ t: s.t, x: s.x * T + 8 - w / 2, y: s.y * T - h, hx: s.x * T, hy: s.y * T - h, w, h, vx: 0, vy: 0, dir: -1, hp: RULES.lives[s.t] * tough(), hurt: 0, alert: 0, mad: 0, cd: 60 + s.x % 5 * 12, t0: s.x * 37, stun: 0, shield: s.t === 'guard' }); if (run.hard) foes.push(partner(foes[foes.length - 1])); }
      else if (!run.taken.includes(s.id)) items.push({ t: s.t, id: s.id, must: s.must, x: s.x * T + 8, y: s.y * T - 7, vy: 0, fixed: true });
    }
  }
  function placePlayer() {
    for (const s of SUITS) if (run[s.kind] >= s.need && !run.suits.includes(s.id)) run.suits.push(s.id); // a suit already won is never lost
    const c = run.cp ? L.checkpoints[run.cp - 1] : L.start;
    p = { x: c[0] * T + 3, y: c[1] * T - 22, w: 10, h: 22, vx: 0, vy: 0, dir: 1, ground: false, coyote: 0, buf: 0, air: 0, crouch: false, hidden: false, hp: maxHp(), inv: 60, atk: 0, cd: 0, dis: null, disT: 0, drop: 0, dead: 0, safe: [c[0] * T + 3, c[1] * T - 22], step: 0, struck: null, seen: false }; on.hint?.(null);
    cam = clamp(p.x - 150, 0, L.w * T - W);
  }
  const maxHp = () => Math.ceil((RULES.hearts + run.armor.length + SUITS.reduce((n, s) => n + (wallet.worn === 'ww2' || run.suits.includes(s.id) ? s.hearts : 0), 0)) / tough()), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function begin(save) { run = Object.assign(newRun(save.name), save); loadLevel(run.level); populate(); placePlayer(); state = 'play'; feat = null; SND.music(true); if (!run.cp) say(L.intro, 170); hud(); }
  const say = (s, n = 110) => { msg = { s, n }; };

  // ---- world queries ----
  const tile = (x, y) => { const c = Math.floor(x / T), r = Math.floor(y / T); return c < 0 || c >= L.w ? 1 : r < 0 || r >= L.h ? 0 : L.map[r][c]; };
  const solid = (x, y) => { const k = tile(x, y); return k === 1 || k === 3; };
  const hitBox = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  function move(e) {
    e.x += e.vx; e.wall = 0;
    for (const s of [1, -1]) { const X = s > 0 ? e.x + e.w - .01 : e.x; if (s * e.vx < 0) continue; for (let y = e.y + 1; ; y += 8) { const Y = Math.min(y, e.y + e.h - 1); if (solid(X, Y)) { e.x = s > 0 ? Math.floor(X / T) * T - e.w : Math.floor(X / T) * T + T; e.wall = s; break; } if (Y === e.y + e.h - 1) break; } }
    const was = e.y + e.h; e.y += e.vy; e.ground = false; e.bonk = null;
    if (e.vy >= 0) { const Y = e.y + e.h; for (const X of [e.x + 1, e.x + e.w / 2, e.x + e.w - 1]) { const k = tile(X, Y), top = Math.floor(Y / T) * T; if (k === 1 || k === 3 || ((k === 2 || k === 4) && was <= top + .01 && !e.drop)) { e.y = top - e.h; e.vy = 0; e.ground = true; break; } } }
    else for (const X of [e.x + e.w / 2, e.x + 1, e.x + e.w - 1]) if (solid(X, e.y)) { e.bonk = [Math.floor(X / T), Math.floor(e.y / T)]; e.y = Math.floor(e.y / T) * T + T; e.vy = 0; break; }
  }
  const puff = (x, y, col, n = 8, s = 2) => { for (let i = 0; i < n; i++) fx.push({ x, y, vx: (Math.random() - .5) * s * 2, vy: -Math.random() * s * 1.4, n: 18 + Math.random() * 16, col, s: 1 + (Math.random() * 3 | 0) }); };
  const word = (s, x, y, col = '#fff') => words.push({ s, x, y, col, n: 55 });
  const mid = e => e.x + e.w / 2;

  function breakCrate(x, y) {
    if (L.map[y]?.[x] !== 3) return; L.map[y][x] = 0; run.taken.push('#' + x + ',' + y); SND.play('crate'); puff(x * T + 8, y * T + 8, '#edc386', 12);
    const k = L.loot[x + ',' + y]; for (let i = 0; i < (k === 'scrap' ? 3 : 1); i++) drop(k, x * T + 8, y * T + 6, i - 1);
  }
  const drop = (t, x, y, dx = 0) => items.push({ t, x, y, vx: dx * .7, vy: -2.6, age: 0 });

  // ---- the hero ----
  const cruel = () => boss && boss.kind === 'final'; // his shells take RULES.shell hearts, everything else of his takes 2, and the hero blinks for less time
  function hurt(n = 1, from) {
    if (p.inv || p.dead || state !== 'play') return; p.hp -= n; run.hurts++; if (boss && !boss.dead) boss.touched = true; p.inv = cruel() ? 50 : 75; SND.play('hurt'); shake = 6; freeze = 4; puff(mid(p), p.y + 8, '#e63946', 8);
    if (from !== undefined) { p.vx = mid(p) < from ? -2.6 : 2.6; p.vy = -2.4; p.knock = 12; }
    if (p.dis) undress(); if (p.hp <= 0) { p.hp = 0; p.dead = 1; p.vy = -4; SND.play('dead'); say('Up you get, knight!', 120); }
    hud();
  }
  const undress = () => { p.dis = null; p.disT = 0; puff(mid(p), p.y + 8, '#d9a55f', 10); };
  function wear() {
    if (p.dis) return undress(), hud();
    const near = foes.filter(f => Math.abs(f.x - p.x) < 220).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0], want = near && crooked(near) ? 'maskHat' : 'robotBox', other = want === 'maskHat' ? 'robotBox' : 'maskHat';
    const have = k => run[k] || k === 'robotBox' && wallet.owned.includes('robot'), k = have(want) ? want : have(other) ? other : null; if (!k) return say('No disguise yet', 60);
    if (!(k === 'robotBox' && wallet.owned.includes('robot'))) run[k]--; p.dis = k; p.disT = RULES.disguise; SND.play('disguise'); puff(mid(p), p.y + 8, '#fff', 12); word(k === 'robotBox' ? 'Beep boop' : 'Hey, boss', mid(p), p.y - 14); hud();
  }
  function swap() { const a = run.weapons; run.cur = a[(a.indexOf(run.cur) + 1) % a.length]; word(WEAPONS[run.cur], mid(p), p.y - 14, '#ffd23f'); hud(); }
  function pace() { if (state !== 'play') return; run.walk = !run.walk; word(run.walk ? 'Walk' : 'Run', mid(p), p.y - 14, '#ffd23f'); hud(); }
  function pick(w) { if (run.weapons.includes(w)) { run.cur = w; hud(); } }
  function attack() {
    if (p.cd) return; if (p.dis) { undress(); hud(); } p.struck = new Set(); p.noise = 40;
    if (run.cur === 'fists') { p.atk = 9; p.cd = 11; SND.play('swing'); }
    else if (run.cur === 'sword') { p.atk = 12; p.cd = 15; SND.play('swing'); }
    else if (run.cur === 'sling') { p.cd = 24; p.shoot = 10; SND.play('sling'); bullet('pellet', 4.8, { dmg: RULES.sling }); }
    else if (run.cur === 'mg') { p.cd = 6; p.shoot = 10; run.bullets--; SND.play('rattle'); const a = aim() + (Math.random() - .5) * .09; bullet('round', 7, { dmg: RULES.mgHit, light: 1 }, a);
      if (run.bullets <= 0) { run.weapons = run.weapons.filter(w => w !== 'mg'); run.cur = 'sword'; word('Out of bullets', mid(p), p.y - 14); } hud(); }
    else if (run.cur === 'shotgun') { p.cd = 34; p.shoot = 12; run.shells--; SND.play('blast'); shake = Math.max(shake, 4); p.vx -= Math.cos(aim()) * 1.6; for (let i = 0; i < RULES.pellets; i++) bullet('buck', 6 + Math.random() * 1.2, { dmg: RULES.pelletHit, light: 2, n: 24 }, aim() + (i - (RULES.pellets - 1) / 2) * .07);
      if (run.shells <= 0) { run.weapons = run.weapons.filter(w => w !== 'shotgun'); run.cur = 'sword'; word('Out of shells', mid(p), p.y - 14); } hud(); }
    else { p.cd = 20; p.shoot = 10; run.ammo--; SND.play('shot'); SND.play('crate'); p.vx -= Math.cos(aim()) * .8; bullet('shot', 6.5, { dmg: RULES.gun });
      if (run.ammo <= 0) { run.weapons = run.weapons.filter(w => w !== 'gun'); run.cur = 'sword'; word('Out of shots', mid(p), p.y - 14); } hud(); }
  }
  const handY = () => p.y + (p.crouch ? 8 : 12);
  const aim = () => mouse ? Math.atan2(mouse.y - handY(), mouse.x + Math.round(cam) - mid(p)) : p.dir > 0 ? 0 : Math.PI;
  const bullet = (t, v, o, a = aim()) => { const c = Math.cos(a), n = Math.sin(a); shots.push(shot(t, mid(p) + c * 11, handY() + n * 11, c * v, n * v, { mine: 1, ...o })); };
  const reach = () => mouse ? (([n, d]) => ({ x: mid(p) + Math.cos(aim()) * d - n / 2, y: handY() - 2 + Math.sin(aim()) * d - n / 2, w: n, h: n }))(run.cur === 'sword' ? [28, 13] : [17, 9]) : run.cur === 'sword' ? { x: p.dir > 0 ? p.x + 4 : p.x - 20, y: p.y - 5, w: 26, h: p.h + 5 } : { x: p.dir > 0 ? p.x + 4 : p.x - 9, y: p.y + 1, w: 15, h: p.h - 4 };
  function damage(f, n, x, sneaky, light) { // light: a machine gun bullet, which doesn't stop the action and barely counts toward a boss shoving the hero away. 2: a shotgun pellet, which adds its number to the last one's
    if (f.rise) return; // getting back up for the second stage
    if (light && f === boss && (f.ping = !f.ping)) { puff(x, f.y + f.h / 2, '#c9d7e3', 2, 1); return; } // bosses are armored: it takes two bullets or pellets to cost one a life
    if (f.shield) { f.shield = false; f.stun = 30; f.mad = 150; f.dir = mid(f) > x ? -1 : 1; f.vx = -f.dir * 1.2; freeze = 3; SND.play('clank'); word('Clang!', mid(f), f.y - 12, '#c5f2ff'); fx.push({ pic: S.shield, x: mid(f), y: f.y + 6, vx: -f.dir * 2, vy: -4, n: 70 }); return; } // the first hit only knocks the shield away
    if (sneaky && f.t !== 'launcher' && f !== boss) { n *= 2; word('Sneak attack!', mid(f), f.y - 22, '#ffd23f'); }
    if (f.mode === 'dizzy') { n *= 2; f.took = (f.took || 0) + n; } else if (f.kind && f.kind !== 'baron') f.fed = (f.fed || 0) + (light === 1 ? n / 3 : n); // dizzy bosses take double
    f.hp -= n; f.hurt = 8; f.bar = 120; if (f !== boss) { f.stun = 14; if (f.t !== 'launcher') f.vx = Math.sign(mid(f) - x) * 1.5; f.dir = mid(f) > x ? -1 : 1; f.mad = 150; }
    if (light === 2 && f.sum && f.sum.w.n > 50) { f.sum.n += n; f.sum.w.s = '-' + f.sum.n; } else { word('-' + n, mid(f), f.y - 10, '#ff9f8f'); f.sum = { n, w: words[words.length - 1] }; } puff(mid(f), f.y + f.h / 2, crooked(f) ? '#fff' : '#ffd23f', light ? 2 : 5); if (!light) freeze = 3; SND.play('hit');
    if (f.hp <= 0 && f !== boss) { f.dead = true; run.kos++; SND.play('ko'); puff(mid(f), f.y + 8, crooked(f) ? '#f0a03c' : '#9c9ca6', 18, 3); fx.push({ ghost: f, x: f.x, y: f.y, vx: Math.sign(mid(f) - x) * 1.2, vy: -3.5, n: 70 });
      const kind = crooked(f) ? 'crooks' : f.t === 'launcher' ? null : 'robots';
      if (kind) { run[kind]++; const s = SUITS.find(s => s.kind === kind && s.need === run[kind]); if (s && !run.suits.includes(s.id)) { drop('suit', mid(f), f.y + 6); items[items.length - 1].suit = s; } hud(); }
      for (let i = 0; i < RULES.coins; i++) drop('coin', mid(f), f.y + 4, (Math.random() - .5) * 3); if (crooked(f)) drop('gun', mid(f), f.y + 8); else for (const d of [-1, 1]) drop('scrap', mid(f), f.y + 8, d); const luck = Math.random(); if (luck < RULES.mgChance + RULES.shotgunChance) drop(luck < RULES.mgChance ? 'mg' : 'shotgun', mid(f), f.y, Math.sign(mid(p) - mid(f)) * 1.2); if (p.hp <= 4) drop('heart', mid(f), f.y, .4); }
  }
  const press = k => { const v = hit[k]; hit[k] = false; return v; };
  function hero() {
    if (p.inv) p.inv--; if (p.cd) p.cd--; if (p.atk) p.atk--; if (p.shoot) p.shoot--; if (p.noise) p.noise--; if (p.drop) p.drop--; if (p.knock) p.knock--;
    if (p.dead) { p.dead++; p.vy += .25; p.y += p.vy; if (p.dead > 100) { populate(); placePlayer(); SND.music(true); hud(); } return; }
    if (p.dis && --p.disT <= 0) { undress(); hud(); } else if (p.dis && p.disT % 60 === 0) hud();
    const dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), sneak = (keys.down || p.sneak) && p.ground;
    const wantH = sneak ? 14 : 22; if (wantH < p.h) { p.y += p.h - wantH; p.h = wantH; } else if (wantH > p.h && !solid(p.x + 1, p.y - 8) && !solid(p.x + p.w - 1, p.y - 8)) { p.y -= 8; p.h = 22; }
    if (press('sneak')) { p.sneak = !p.sneak; word(p.sneak ? 'Sneak' : 'Stand up', mid(p), p.y - 14, '#ffd23f'); }
    p.crouch = p.h === 14;
    if (mouse) p.dir = mouse.x + cam < mid(p) ? -1 : 1; else if (dx) p.dir = dx; const top = p.crouch ? SPEED.sneak : run.walk && p.ground ? SPEED.walk : SPEED.run, acc = p.ground ? .22 : .16;
    if (!p.knock) p.vx = dx ? clamp(p.vx + dx * acc, -top, top) : Math.abs(p.vx) < .2 ? 0 : p.vx - Math.sign(p.vx) * (p.ground ? .22 : .08);
    if (press('jump')) p.buf = 7; else if (p.buf) p.buf--;
    p.coyote = p.ground ? 6 : Math.max(0, p.coyote - 1); if (p.ground) p.air = 1;
    if (p.buf) {
      if (p.coyote && keys.down && tile(mid(p), p.y + p.h + 1) === 2) { p.drop = 10; p.buf = 0; p.coyote = 0; }
      else if (p.coyote) { p.vy = L.grav ? -4.1 : -4.82; p.sneak = false; p.buf = p.coyote = 0; SND.play('jump'); puff(mid(p), p.y + p.h, '#fff', 4, 1); }
      else if (p.air && run.boots) { p.vy = L.grav ? -3.7 : -4.35; p.air = 0; p.buf = 0; SND.play('spring'); puff(mid(p), p.y + p.h, '#ff6b8b', 8, 1.5); }
    }
    if (!keys.jump && p.vy < -2) p.vy = -2; p.vy = Math.min(p.vy + .2 * (L.grav || 1), L.grav ? 3.4 : 5);
    for (const [x, y, n] of L.lifts || []) if (Math.abs(mid(p) - x * T - 8) < 16 && p.y + p.h <= y * T + 20 && p.y + p.h > (y - n) * T) { p.vy = Math.max(p.vy - .5, -2.9); p.air = 1; if (t % 50 === 0) SND.play('wind'); }
    if (press('attack') || keys.attack && run.cur === 'mg') attack(); if (press('swap')) swap(); if (press('pace')) pace(); if (press('wear')) wear();
    if (press('toy')) { if (toy) say('The mouse is still running', 60); else if (!run.toys) say('No wind-up mouse left', 60); else { run.toys--; toy = { x: mid(p) - 5, y: p.y + p.h - 10, w: 10, h: 6, vx: p.dir * 2.2, vy: -2, dir: p.dir, n: 330 }; SND.play('toy'); hud(); } }
    const push = p.crouch && p.ground ? 0 : wx.push * (p.ground ? .6 : 1); p.vx += push; const was = p.y + p.h; move(p); ride(was); p.vx -= push; traps(); if (p.bonk) breakCrate(...p.bonk);
    if (arena) p.x = clamp(p.x, L.arena.x * T + 2, (L.w - 1) * T - p.w);
    p.step += Math.abs(p.vx);
    if (p.ground && !p.crouch && [p.x - 10, p.x + p.w + 10].every(x => solid(x, p.y + p.h + 4)) && t % 15 === 0) p.safe = [p.x, p.y];
    if (p.y > H + 20) { p.inv = 0; const s = p.safe; hurt(1); if (!p.dead) { p.x = s[0]; p.y = s[1] + 22 - p.h; p.vx = p.vy = 0; p.knock = 0; p.inv = 90; puff(mid(p), p.y + 10, '#fff', 12); } }
    p.hidden = p.crouch && !p.noise && L.grass.some(([x, y, n]) => mid(p) > x * T && mid(p) < (x + n) * T && Math.abs(p.y + p.h - y * T) < 6);
    // sword and fists
    const live = run.cur === 'sword' ? p.atk > 2 && p.atk < 11 : p.atk > 2;
    if (live) { const r = reach();
      for (const f of foes) if (!p.struck.has(f) && hitBox(r, f)) { p.struck.add(f); damage(f, RULES[run.cur], mid(p), !f.mad); }
      if (boss && !boss.dead && !p.struck.has(boss) && hitBox(r, boss)) { p.struck.add(boss); damage(boss, RULES[run.cur], mid(p)); }
      if (run.cur === 'sword') for (const s of shots) if (!s.mine && s.t !== 'wave' && hitBox(r, s)) { s.mine = 1; s.dmg = s.soft ? 1 : RULES.deflect; s.vx = Math.cos(aim()) * 4.2; s.vy = Math.sin(aim()) * 4.2; s.g = 0; s.back = 1; SND.play('deflect'); puff(s.x, s.y, '#fff', 6); word('Clang!', s.x, s.y - 14, '#c5f2ff'); }
      for (let x = Math.floor(r.x / T); x <= Math.floor((r.x + r.w) / T); x++) for (let y = Math.floor(r.y / T); y <= Math.floor((r.y + r.h) / T); y++) breakCrate(x, y);
    }
    L.checkpoints.forEach((c, i) => { if (i + 1 > run.cp && p.x > c[0] * T) { run.cp = i + 1; p.hp = Math.min(maxHp(), p.hp + 2); SND.play('check'); word('Checkpoint', c[0] * T + 8, c[1] * T - 40, '#ffd23f'); hud(); on.save?.(run); } });
    if (!arena && L.arena && !boss && p.x > L.arena.trigger * T) { arena = true; const [x, y] = L.arena.boss; const kind = L.arena.kind, h = { baron: 41, cyclone: 34, clank: 42, furnace: 44, final: 100 }[kind]; boss = { t: 'boss', kind: L.arena.kind, x: x * T - 14, y: -40, floor: y * T - h, w: 28, h, max: (RULES[kind] || RULES.bossBar * RULES.bossBars) * tough(), vx: 0, vy: 0, dir: -1, hurt: 0, mode: 'drop', n: 0, last: '' }; boss.hp = boss.max; boss.bars = boss.max / tough(); if (run.hard && run.stage) { boss.second = boss.touched = true; boss.max *= 2; boss.hp = boss.max; } shots = []; warn = null; SND.music(true, true); say(L.arena.name + '!', 120); }
  }

  // ---- villains ----
  const shot = (t, x, y, vx, vy, o) => { const s = S[t]; return { t, x: x - s.w / 2, y: y - s.h / 2, w: s.w, h: s.h, vx, vy, n: 260, ...o }; };
  const fooled = f => p.dis && (p.dis === 'maskHat') === crooked(f);
  function sees(f) {
    if (p.dead || p.hidden || fooled(f)) return false; if (toy && Math.abs(toy.x - f.x) < 150 && f.t !== 'launcher') return false;
    const dx = mid(p) - mid(f), dy = p.y + p.h / 2 - (f.y + 10);
    if (f.t === 'launcher') return dx < 0 && dx > -230; if (f.t === 'drone' || f.t === 'glider' || f.t === 'saucer') return Math.abs(dx) < 105 && dy > 0;
    if (Math.abs(dy) > 46 || Math.abs(dx) > (p.crouch ? 60 : 150) + (f.mad ? 40 : 0) || (!f.mad && dx * f.dir < 0 && Math.abs(dx) > 8)) return false;
    for (let i = 1; i < 10; i++) if (solid(mid(f) + dx * i / 10, f.y + 8 + (dy) * i / 10)) return false; return true;
  }
  function villain(f) {
    if (Math.abs(f.x - cam - W / 2) > 330) return; if (f.hurt) f.hurt--; if (f.bar) f.bar--; f.t0++;
    const feet = f.t === 'crook' || f.t === 'guard' || f.t === 'bomber', air = !feet && f.t !== 'launcher', s = sees(f);
    if (s) { if (!f.mad) { f.alert += p.crouch ? 1 : 2; if (f.alert >= 36) { f.mad = 150; f.alert = 0; f.cd = Math.min(f.cd, 25); SND.play('alert'); } } else f.mad = 150; p.seen ||= !!f.mad; } else { f.alert = Math.max(0, f.alert - 1); if (f.mad) f.mad--; if (f.mad && fooled(f)) f.mad = 0; }
    if (f.stun) { f.stun--; f.vx *= .85; }
    else if (f.t !== 'launcher') {
      const bait = toy && Math.abs(toy.x - f.x) < 150 && !(feet && Math.abs(toy.y - f.y) > 60);
      if (bait) { f.mad = 0; const d = toy.x - mid(f); f.dir = Math.sign(d) || 1; f.vx = Math.abs(d) > 16 ? f.dir * .7 : 0; }
      else if (f.mad && s) { const d = mid(p) - mid(f); f.dir = Math.sign(d) || 1; const gap = f.t === 'glider' ? 30 : f.t === 'drone' || f.t === 'saucer' ? 8 : 78; f.vx = Math.abs(d) > gap + 14 ? f.dir * .75 : Math.abs(d) < gap - 26 && f.t !== 'drone' && f.t !== 'saucer' ? -f.dir * .5 : 0; }
      else { if (f.x < f.hx - 40) f.dir = 1; if (f.x > f.hx + 40) f.dir = -1; f.vx = f.dir * .45; }
      if (f.mad && s && !bait) { if (--f.cd <= 0) fire(f); }
    } else if (s || f.cd < 22) { if (--f.cd <= 0) { f.cd = 105; SND.play('shot'); shots.push(shot('ball', f.x - 4, f.y + 4, -2.1, 0)); puff(f.x - 2, f.y + 4, '#fff', 4, 1); } }
    if (air) { f.x += f.vx; const y0 = f.t === 'robot' ? f.hy - 7 : f.hy; f.y = y0 + Math.sin(f.t0 / 22) * (f.t === 'glider' ? 12 : 4); if (solid(f.vx > 0 ? f.x + f.w : f.x, f.y + 10) || (f.t === 'robot' && !solid(f.vx > 0 ? f.x + f.w : f.x, f.hy + f.h + 4))) { f.x -= f.vx; if (!f.mad) f.dir *= -1; } }
    else if (feet) { const X = f.vx > 0 ? f.x + f.w : f.x; if (f.ground && f.vx && !tile(X, f.y + f.h + 4)) { f.vx = 0; if (!f.mad && !f.stun) f.dir *= -1; } f.vy = Math.min(f.vy + .27, 5); move(f); if (f.wall && !f.mad) f.dir = -f.wall; if (f.y > H + 30) f.dead = true; }
    if (!p.dead && hitBox(p, f)) {
      if (p.vy > .6 && p.y + p.h < f.y + 12) { const sn = !f.mad; p.vy = keys.jump ? -4.5 : -3.3; p.air = 1; damage(f, RULES.stomp, mid(p), sn); }
      else if (!fooled(f) && !f.stun && !p.hidden) hurt(1, mid(f));
    }
  }
  function fire(f) {
    const d = mid(p) - mid(f); SND.play('shot');
    if (f.t === 'robot') { f.cd = 78; f.low = !f.low; shots.push(shot('bolt', mid(f) + f.dir * 10, f.hy + (f.low ? 16 : 4), f.dir * 2.3, 0)); }
    else if (f.t === 'drone') { f.cd = 70; const a = Math.atan2(p.y - f.y - 20, d); shots.push(shot('bolt', mid(f), f.y + 22, Math.cos(a) * 1.9, Math.sin(a) * 1.9)); }
    else if (f.t === 'saucer') { f.cd = 75; shots.push(shot('bomb', mid(f), f.y + 16, 0, .6, { g: .05 })); }
    else if (f.t === 'bomber') { f.cd = 105; shots.push(shot('bomb', mid(f) + f.dir * 8, f.y, clamp(d / 50, -2.8, 2.8), -3.4, { g: .14 })); }
    else if (f.t === 'guard') { f.cd = 92; f.low = !f.low; shots.push(shot('spear', mid(f) + f.dir * 10, f.y + (f.low ? 17 : 6), f.dir * 2.5, 0)); }
    else if (f.t === 'glider') { f.cd = 88; const a = Math.atan2(p.y - f.y, d); shots.push(shot('knife', mid(f), f.y + 16, Math.cos(a) * 2, Math.sin(a) * 2, { spin: 1 })); }
    else { f.cd = 84; f.throw = 14; f.arc = !f.arc; shots.push(f.arc ? shot('knife', mid(f) + f.dir * 8, f.y + 2, clamp(d / 46, -3, 3), -3.1, { g: .13, spin: 1 }) : shot('knife', mid(f) + f.dir * 8, f.y + 12, f.dir * 2.6, 0)); }
  }
  // the end of any boss: bangs, then the prize. True while it is going on
  function beaten(b) {
    if (b.dead) { b.dead++; if (b.dead % 7 === 0 && b.dead < 90) { puff(b.x + Math.random() * 28, b.y + Math.random() * 40, ['#ffd23f', '#ff7a2f', '#fff'][b.dead % 3], 14, 3); SND.play('crate'); shake = 4; } if (b.dead === 92) { SND.play('ko'); SND.music(false); wx.calm = true; for (let i = 0; i < RULES.bossCoins; i++) drop('coin', mid(b), b.y + 20, (Math.random() - .5) * 6); const [x, y] = L.arena.prize; items.push({ t: 'prize', x: x * T, y: 40, vy: 0, vx: 0, land: y * T - 12, age: 0 }); say(L.cheer, 140); } return true; }
    if (b.hp <= 0 && run.hard && !b.second) { b.second = true; b.rise = 110; b.max *= 2; shots = []; echo = []; wx.strikes = []; wx.mode = 'still'; run.stage = 1; on.save?.(run); SND.play('slam'); SND.play('dead'); shake = 12; say('Second stage!', 130); for (const d of [-1, 0, 1]) drop('heart', mid(p) + d * 16, p.y, d); }
    if (b.rise) { b.rise--; b.hp = Math.max(1, Math.round(b.max * (1 - b.rise / 110))); if (b.rise % 8 === 0) { puff(mid(b) + (Math.random() - .5) * 40, b.y + Math.random() * b.h, b.rise % 16 ? '#c77dff' : '#ff4d5e', 8, 2); shake = Math.max(shake, 3); } if (!b.rise) { Object.assign(b, { hp: b.max, mode: 'drop', n: 0, vx: 0, vy: 0, fed: 0, took: 0, shots: 0, hops: 0, laps: 0, again: false }); SND.play('boom'); } return true; }
    if (b.second && b.n % 12 === 0) puff(mid(b) + (Math.random() - .5) * 30, b.y + Math.random() * b.h, '#c77dff', 2, 1);
    if (b.hp <= 0) { b.dead = 1; shots = []; wx.strikes = []; wx.mode = 'still'; run.kos++; SND.play('slam'); unhurt(b); return true; }
  }
  function bump(b) { if (p.dead || !hitBox(p, b)) return; const d = mid(p) - mid(b); if (p.vy > .6 && p.y + p.h < b.y + 14) { p.vy = -4.35; p.vx = d < 0 ? -2.4 : 2.4; p.knock = 10; damage(b, RULES.stomp, mid(p)); } else if (b.mode !== 'dizzy') hurt(cruel() ? 2 : 1, mid(b)); }
  // Captain Cyclone: flying planks, a gale, and a spin across the arena that leaves him dizzy
  function cyclone() {
    const b = boss, half = b.hp <= b.max / 2, d = mid(p) - mid(b), go = m => { b.mode = m; b.n = 0; }, L0 = L.arena.x * T + 4, R0 = (L.w - 2) * T - b.w; if (b.hurt) b.hurt--; b.n++; if (beaten(b)) return;
    if (b.fed >= 6 && b.mode !== 'spin' && b.mode !== 'drop') { b.fed = 0; p.vx = (Math.sign(d) || -1) * 4.6; p.vy = -3.2; p.knock = 30; word('Whoosh!', mid(b), b.y - 14, '#c7ecf7'); SND.play('wind'); puff(mid(b), b.y + 20, '#c7ecf7', 20, 4); go('spin'); } // too many hits in a row: he blows the hero away
    const float = k => b.y += (b.floor - k - b.y) * .12;
    if (b.mode === 'drop') { b.y = Math.min(b.floor - 16, b.y + 4); if (b.y === b.floor - 16) { SND.play('tornado'); shake = 8; go('hover'); } }
    else if (b.mode === 'hover') { float(16 + Math.sin(b.n / 14) * 4); b.dir = Math.sign(d) || 1; if (Math.abs(d) > 60) b.x += b.dir * .55; if (b.n > (half ? 45 : 65)) { const all = ['fling', 'spin', 'gale'].filter(m => m !== b.last); b.last = b.since >= 2 ? 'spin' : all[Math.random() * all.length | 0]; b.since = b.last === 'spin' ? 0 : (b.since || 0) + 1; go(b.last); } }
    else if (b.mode === 'fling') { float(20); if (b.n >= 30 && (b.n - 30) % 14 === 0) { const i = (b.n - 30) / 14; if (i >= (half ? 5 : 4)) return go('hover'); SND.play('swing'); shots.push(shot('plank', mid(b), b.y + 4, b.dir * (.9 + i * .75), -3.8, { g: .12, spin: 1 })); } }
    else if (b.mode === 'spin') { float(0); if (b.n === 45) { b.vx = (Math.sign(d) || 1) * (half ? 3 : 2.5); b.laps = 0; SND.play('tornado'); } if (b.n > 45) { b.x += b.vx; shake = Math.max(shake, 2); if (b.x < L0 || b.x > R0) { b.x = clamp(b.x, L0, R0); b.vx *= -1; SND.play('slam'); shake = 7; if (++b.laps > (half ? 1 : 0)) { b.vx = 0; go('dizzy'); word('Dizzy!', mid(b), b.y - 16, '#ffd23f'); } } } }
    else if (b.mode === 'dizzy') { float(0); if (b.n > 130) go('hover'); }
    else if (b.mode === 'gale') { float(16); if (b.n === 1) { wx.mode = 'warn'; wx.n = 40; wx.dir = Math.sign(-d) || 1; SND.play('wind'); } b.dir = Math.sign(d) || 1; if (b.n > 50 && b.n % 44 === 0) { b.flip = !b.flip; SND.play('shot'); shots.push(shot('bolt', mid(b) + b.dir * 18, b.floor + b.h - (b.flip ? 5 : 18), b.dir * 2.4, 0)); } if (b.n > 190) go('hover'); }
    b.x = clamp(b.x, L0, R0); bump(b);
  }

  // Sir Clank: sword waves to jump or duck, a stomp, and a charge that ends with him dizzy against the wall
  function clank() {
    const b = boss, half = b.hp <= b.max / 2, d = mid(p) - mid(b), go = m => { b.mode = m; b.n = 0; }, L0 = L.arena.x * T + 4, R0 = (L.w - 2) * T - b.w; if (b.hurt) b.hurt--; b.n++; if (beaten(b)) return;
    if (b.fed >= 8 && b.mode === 'walk') { b.fed = 0; p.vx = (Math.sign(d) || -1) * 4.4; p.vy = -3.2; p.knock = 28; word('Out of my castle!', mid(b), b.y - 14); SND.play('clank'); b.last = 'charge'; go('charge'); } // he shoves the hero away when he is crowded
    if (b.mode === 'drop') { b.y = Math.min(b.floor, b.y + 5); if (b.y === b.floor) { SND.play('slam'); SND.play('clank'); shake = 10; go('walk'); } }
    else if (b.mode === 'walk') { b.dir = Math.sign(d) || 1; b.x += b.dir * (half ? .7 : .45); if (b.n > (half ? 42 : 65)) { const all = ['slash', 'leap', 'charge'].filter(m => m !== b.last); b.last = b.since >= 2 ? 'charge' : all[Math.random() * all.length | 0]; b.since = b.last === 'charge' ? 0 : (b.since || 0) + 1; go(b.last); } }
    else if (b.mode === 'slash') { const gap = half ? 30 : 38; if (b.n === 1) b.flip = Math.random() < .5; if (b.n >= 32 && (b.n - 32) % gap === 0) { const i = (b.n - 32) / gap; if (i >= (half ? 4 : 3)) return go('walk'); b.cut = 10; SND.play('swing'); shots.push(shot('slash', mid(b) + b.dir * 20, b.floor + b.h - ((i + (b.flip ? 1 : 0)) % 2 ? 19 : 6), b.dir * 2.5, 0)); } if (b.cut) b.cut--; }
    else if (b.mode === 'leap') { if (b.n === 30) { b.vy = -6.4; b.vx = clamp(d / 48, -3, 3); SND.play('spring'); } if (b.n >= 30) { b.x += b.vx; b.vy += .27; b.y += b.vy; if (b.y >= b.floor) { b.y = b.floor; SND.play('slam'); shake = 9; for (const s of [-1, 1]) shots.push(shot('wave', mid(b) + s * 18, b.floor + b.h - 3, s * 2.2, 0)); if (half && !b.again) { b.again = true; b.n = 14; } else { b.again = false; go('walk'); } } } }
    else if (b.mode === 'charge') { if (b.n < 42) b.dir = Math.sign(d) || 1; if (b.n === 42) { b.vx = b.dir * (half ? 3.5 : 3); SND.play('dead'); } if (b.n > 42) { b.x += b.vx; if (b.n % 6 === 0) puff(mid(b) - b.dir * 14, b.floor + b.h - 2, '#cfcadb', 3, 1); if (b.x < L0 || b.x > R0) { b.x = clamp(b.x, L0, R0); SND.play('slam'); SND.play('clank'); shake = 10; go('dizzy'); word('Dizzy!', mid(b), b.y - 16, '#ffd23f'); } } }
    else if (b.mode === 'dizzy' && b.n > 130) { b.fed = 0; go('walk'); }
    b.x = clamp(b.x, L0, R0); bump(b);
  }

  // The Furnace: lobs fire, blows fireballs to jump or duck, and sets the ground alight, which makes him overheat
  function furnace() {
    const b = boss, half = b.hp <= b.max / 2, d = mid(p) - mid(b), go = m => { b.mode = m; b.n = 0; }, L0 = L.arena.x * T + 4, R0 = (L.w - 2) * T - b.w; if (b.hurt) b.hurt--; b.n++; if (b.hp <= 0) wx.pillars = [];
    for (const q of wx.pillars || []) { q.n--; if (q.n === 30) SND.play('boom'); if (q.n <= 30 && !p.dead && !p.inv && Math.abs(mid(p) - q.x) < 9 + p.w / 2 && p.y + p.h > b.floor + b.h - 84) hurt(1, q.x); } wx.pillars = (wx.pillars || []).filter(q => q.n > 0);
    if (beaten(b)) return;
    if (b.mode === 'dizzy' && b.took >= 12) b.fed = 8;
    if (b.fed >= 8 && !['drop', 'stoke'].includes(b.mode)) { b.fed = 0; b.took = 0; p.vx = (Math.sign(d) || -1) * 4.4; p.vy = -3.2; p.knock = 28; word('Too hot!', mid(b), b.y - 14, '#ffb54d'); puff(mid(b), b.y + 20, '#ff7a2f', 20, 4); SND.play('boom'); b.boings = (b.boings || 0) + 1; b.last = b.boings % 2 ? ['spit', 'breath'][Math.random() * 2 | 0] : 'stoke'; go(b.last); }
    if (b.mode === 'drop') { b.y = Math.min(b.floor, b.y + 5); if (b.y === b.floor) { SND.play('slam'); shake = 10; go('walk'); } }
    else if (b.mode === 'walk') { b.dir = Math.sign(d) || 1; b.x += b.dir * (half ? .65 : .4); if (b.n > (half ? 42 : 65)) { const all = ['spit', 'breath', 'stoke'].filter(m => m !== b.last); b.last = b.since >= 2 ? 'stoke' : all[Math.random() * all.length | 0]; b.since = b.last === 'stoke' ? 0 : (b.since || 0) + 1; go(b.last); } }
    else if (b.mode === 'spit') { if (b.n >= 30 && (b.n - 30) % 13 === 0) { const i = (b.n - 30) / 13; if (i >= (half ? 6 : 4)) return go('walk'); SND.play('shot'); shots.push(shot('fire', mid(b), b.y - 2, b.dir * (.8 + i * .7), -4, { g: .12 })); } }
    else if (b.mode === 'breath') { const gap = half ? 28 : 36; if (b.n === 1) b.flip = Math.random() < .5; if (b.n >= 32 && (b.n - 32) % gap === 0) { const i = (b.n - 32) / gap; if (i >= (half ? 4 : 3)) return go('walk'); SND.play('shot'); shots.push(shot('fire', mid(b) + b.dir * 18, b.floor + b.h - ((i + (b.flip ? 1 : 0)) % 2 ? 19 : 6), b.dir * 2.6, 0)); } }
    else if (b.mode === 'stoke') { const lay = o => { SND.play('slam'); shake = 9; for (let x = L0 + 8 + o; x < R0 + b.w; x += 64) wx.pillars.push({ x, n: 85 }); }; if (b.n === 30) lay(b.flip ? 32 : 0); if (half && b.n === 105) lay(b.flip ? 0 : 32); if (b.n === (half ? 200 : 125)) { b.flip = !b.flip; go('dizzy'); word('Overheated!', mid(b), b.y - 16, '#ffd23f'); } }
    else if (b.mode === 'dizzy') { if (b.n % 8 === 0) puff(mid(b) + (Math.random() - .5) * 20, b.y + 4, '#e9e4f0', 3, 1.5); if (b.n > 130) { b.fed = b.took = 0; go('walk'); } }
    b.x = clamp(b.x, L0, R0); bump(b);
  }
  // The final boss, from the designer's drawing: eye shots, hands that fly out and come back, red dots from the mesh eye, and a spring pounce that tangles him
  const eyes = b => [mid(b) - 6, b.y + 17];
  // His giant cannons fold out of his chest. b.cn: how far they are out, 0 to 1; b.ca: how far they tilt down. Shells are soft: knocking one back takes 1 life, or the barrage would beat him by itself
  const CANNON = ['rain', 'gatling', 'spiral'], muzzle = (b, s, a = b.ca) => [mid(b) + s * (8 + Math.cos(a) * 36), b.y + 44 + Math.sin(a) * 36];
  const shell = (b, s, x, y, vx, vy, o) => { shots.push(shot('shell', x, y, vx, vy, { soft: 1, ...o })); b['kick' + s] = 5; };
  function final() {
    const b = boss, half = b.hp <= b.max / 2, d = mid(p) - mid(b), go = m => { b.mode = m; b.n = 0; }, L0 = L.arena.x * T + 4, R0 = (L.w - 2) * T - b.w, low = b.floor + 100; if (b.hurt) b.hurt--; b.n++; b.air ??= 180; b.sq ??= 0;
    const pose = k => { b.sq += (k - b.sq) * .2; b.h = Math.round(100 - b.sq); b.y = low - b.h - b.air; }; if (beaten(b)) { b.air = Math.max(0, b.air - 3); pose(34); return; }
    const guns = CANNON.includes(b.mode), armed = guns || half && ['walk', 'stare', 'mesh', 'hands'].includes(b.mode); b.cn = clamp((b.cn || 0) + (armed ? .05 : -.08), 0, 1); b.ca ??= 0; for (const s of [-1, 1]) if (b['kick' + s]) b['kick' + s]--;
    const tilt = a => b.ca += (a - b.ca) * .15; if (!guns) tilt(b.mode === 'dizzy' ? .9 : -.5); if (b.mode !== 'dizzy') b.fed = Math.min(b.fed || 0, Math.abs(d) < 75 ? 99 : 4); // shells knocked back from far away never set off his shove
    b.lob ||= 0; if (armed && !guns && b.cn === 1 && ++b.lob % 30 === 0) { const k = Math.sign(d) || 1, [x, y] = muzzle(b, k), T1 = 62; SND.play('boom'); shell(b, k, x, y, clamp((mid(p) - x) / T1, -4, 4), (low - 8 - y - .05 * T1 * T1) / T1, { g: .1 }); } // half beaten: the cannons stay out and lob shells during his other attacks
    const next = () => { b.turn = (b.turn || 0) + 1; if (b.turn % 2) { b.gun = ((b.gun ?? Math.random() * 3 | 0) + 1 + (Math.random() * 2 | 0)) % 3; return CANNON[b.gun]; } const all = ['stare', 'hands', 'pounce', ...(half ? ['mesh'] : [])].filter(m => m !== b.last); b.last = b.since >= 1 ? 'pounce' : all[Math.random() * all.length | 0]; b.since = b.last === 'pounce' ? 0 : (b.since || 0) + 1; return b.last; };
    if (b.mode === 'dizzy' && b.took >= 10) b.fed = 9; // enough: he shakes the hero off
    if (b.fed >= 5 && !['drop', 'pounce'].includes(b.mode)) { b.fed = 0; p.vx = (Math.sign(d) || -1) * 4.6; p.vy = -3; p.knock = 28; b.took = 0; b.shots = 0; word('Boing!', mid(b), b.y - 14); SND.play('spring'); go(next()); }
    if (b.mode === 'drop') { b.air = Math.max(0, b.air - 4); pose(0); if (!b.air) { b.sq = 34; SND.play('slam'); shake = 12; go('walk'); } }
    else if (b.mode === 'walk') { pose(4 + Math.sin(b.n / 7) * 4); b.dir = Math.sign(d) || 1; b.x += b.dir * (half ? .75 : .5); if (b.n > (half ? 34 : 48)) go(next()); }
    else if (b.mode === 'rain') { // shells rain on the whole room except one lane near the hero; the floor glows where they land
      pose(6); tilt(-1.1); const T1 = 92, N = (half ? 44 : 32) * tough(), per = tough(); if (b.n === 1) { const wide = R0 + b.w - L0, c = clamp(mid(p) - L0 + (Math.random() < .5 ? -1 : 1) * (30 + Math.random() * 30), 24, wide - 24); b.drops = []; while (b.drops.length < N) { const x = 6 + Math.random() * (wide - 12); if (Math.abs(x - c) > 24) b.drops.push(L0 + x); } }
      if (b.n >= 40 && (b.n - 40) % 3 === 0) for (let i = 0; i < per && b.drops.length; i++) { const s = b.drops.length % 2 ? 1 : -1, [x, y] = muzzle(b, s), X = b.drops.pop(); SND.play('boom'); shake = Math.max(shake, 3); shell(b, s, x, y, (X - x) / T1, (low - 4 - y - .05 * T1 * T1) / T1, { g: .1, X, solo: 1 }); } if (b.n > 40 + N / per * 3 + 70) go('walk'); }
    else if (b.mode === 'gatling') { // he squats, and both cannons fire rows of shells along the floor: jump the low ones, duck the high ones
      pose(44); tilt(0); const gap = half ? 50 : 60, k = b.n - 48, i = Math.floor(k / gap), j = k % gap; if (k === -40) b.rows = Array.from({ length: (half ? 6 : 4) * tough() }, () => Math.random() < .5); if (k >= 0) { if (i >= b.rows.length) go('walk'); else if (j % 4 === 0 && j < 20) { if (!j) SND.play('boom'); SND.play('shot'); for (const s of [-1, 1]) shell(b, s, muzzle(b, s)[0], low - (b.rows[i] ? 20 : 6), s * 3.1, 0, { solo: 1 }); } } }
    else if (b.mode === 'spiral') { if (b.n === 1) b.spin = Math.random() * .5 - .75; // both cannons spin and spray shells all around
      pose(4); if (b.n < 40) tilt(b.spin ?? -.5); else { b.ca += .28 / 4; if ((b.n - 40) % 4 === 0) { SND.play('shot'); for (const s of [-1, 1]) for (let i = 0; i < tough(); i++) { const a = b.ca + i * Math.PI, [x, y] = muzzle(b, s); shell(b, s, x, y, s * Math.cos(a) * 2.1, Math.sin(a) * 2.1, { solo: 1 }); } } if (b.n > (half ? 210 : 160)) { b.ca = Math.atan2(Math.sin(b.ca), Math.cos(b.ca)); go('walk'); } } }
    else if (b.mode === 'stare') { pose(0); const k = b.n % 44, [x, y] = eyes(b); if (k === 8) b.aim = Math.atan2(p.y + p.h / 2 - y, mid(p) - x); if (k === 36) { SND.play('laser'); shots.push(shot('eye', x, y, Math.cos(b.aim) * 4.4, Math.sin(b.aim) * 4.4)); b.shots = (b.shots || 0) + 1; if (b.shots >= (half ? 5 : 3)) { b.shots = 0; go('walk'); } } }
    else if (b.mode === 'hands') { pose(8); if (b.n === 30 || b.n === 62) { const high = (b.n === 30) === !!b.flip; SND.play('swing'); shots.push(shot('hand', mid(b) + b.dir * 16, low - (high ? 20 : 8), b.dir * (half ? 5.4 : 4.8), 0, { ax: -b.dir * .06, back2: 1 })); } if (b.n > 210) { b.flip = !b.flip; go('walk'); } }
    else if (b.mode === 'mesh') { pose(0); if (b.n === 34 || b.n === 70) { const x = mid(b) + 7, y = b.y + 17, a = Math.atan2(p.y + 11 - y, mid(p) - x); SND.play('laser'); for (let i = -3; i < 4; i++) shots.push(shot('dot', x, y, Math.cos(a + i * .2) * 2.1, Math.sin(a + i * .2) * 2.1)); } if (b.n > 100) go('walk'); }
    else if (b.mode === 'pounce') { if (b.n < 34) pose(36); else if (b.n === 34) { b.vy = 6.2; b.vx = clamp(d / 58, -3.2, 3.2); SND.play('spring'); } else { b.air += b.vy; b.vy -= .21; b.x += b.vx; pose(b.vy > 0 ? -8 : 0); if (b.air <= 0) { b.air = 0; b.sq = 36; pose(36); SND.play('slam'); shake = 10; for (const s of [-1, 1]) shots.push(shot('wave', mid(b) + s * 16, low - 3, s * 2.3, 0)); b.hops = (b.hops || 0) + 1; if (b.hops >= (half ? 3 : 2)) { b.hops = 0; go('dizzy'); word('Tangled!', mid(b), b.y - 20, '#ffd23f'); } else b.n = 12; } } }
    else if (b.mode === 'dizzy') { pose(44); if (b.n > 120) { b.fed = b.took = 0; go('walk'); } }
    b.x = clamp(b.x, L0, R0); bump(b);
  }

  // ---- the castle: platforms that carry the hero, spikes and maces ----
  function glide() { clock++; for (const m of movers) { const k = (1 - Math.cos(clock * 2 * Math.PI / m.time)) / 2, x = m.a[0] + (m.b[0] - m.a[0]) * k, y = m.a[1] + (m.b[1] - m.a[1]) * k; m.dx = x - m.x; m.dy = y - m.y; m.x = x; m.y = y; } }
  function ride(was) { // was: where his feet were before this step
    const old = p.on; p.on = null; if (p.vy < 0 || p.drop) return;
    for (const m of movers) { const foot = p.y + p.h; if (p.x + p.w > m.x + 1 && p.x < m.x + m.w - 1 && was <= m.y - m.dy + 3 && foot >= m.y - (old === m ? 4 : 0)) { p.y = m.y - p.h; p.vy = 0; p.ground = true; p.on = m; const X = m.dx > 0 ? p.x + p.w + m.dx : p.x + m.dx; if (!solid(X, p.y + 4) && !solid(X, p.y + p.h - 2)) p.x += m.dx; return; } }
  }
  const swing = ([x, y, n, o]) => { const a = Math.sin(clock / 38 + o) * 1.05; return [x * T + 8 + Math.sin(a) * n, y * T + Math.cos(a) * n]; };
  const jet = ([x, h, n, o]) => { const k = ((clock + o) % n) / 75; return k < 1 ? [x * T + 8, 212 - h * 4 * k * (1 - k), k] : null; };
  const lit = ([, , , n, o]) => { const k = (clock + o) % n; return k < n * .42 ? 2 : k > n - 28 ? 1 : 0; }; // a laser gate: 2 on, 1 about to come on, 0 off
  function crack() { // cracked rock: shakes, falls, and grows back
    if (p.ground && !p.dead) for (const X of [p.x + 1, p.x + p.w - 1]) { const x = Math.floor(X / T), y = Math.floor((p.y + p.h + 2) / T); if (L.map[y]?.[x] === 4) crumbs[x + ',' + y] ||= 1; }
    for (const k in crumbs) { const [x, y] = k.split(',').map(Number), n = ++crumbs[k]; if (n === 34) { L.map[y][x] = 0; SND.play('crate'); puff(x * T + 8, y * T + 6, '#7a4a4a', 8); } if (n > 190 && !hitBox(p, { x: x * T, y: y * T, w: T, h: T })) { L.map[y][x] = 4; delete crumbs[k]; } }
  }
  function traps() {
    if (p.dead) return; const foot = p.y + p.h; crack();
    for (const j of L.jets || []) { const q = jet(j); if (q && !p.inv) { const nx = clamp(q[0], p.x, p.x + p.w), ny = clamp(q[1], p.y, foot); if ((q[0] - nx) ** 2 + (q[1] - ny) ** 2 < 49) hurt(1, q[0]); } }
    for (const l of L.lasers || []) if (lit(l) === 2 && !p.inv && Math.abs(mid(p) - l[0] * T - 8) < p.w / 2 + 2 && foot > l[1] * T && p.y < l[2] * T) hurt(1, l[0] * T + 8);
    for (const [x, y, n] of L.spikes || []) if (!p.inv && foot > y * T - 6 && p.y < y * T && p.x + p.w > x * T + 2 && p.x < (x + n) * T - 2) { hurt(1); if (!p.dead) p.vy = -3.6; }
    for (const m of L.maces || []) { const [X, Y] = swing(m), nx = clamp(X, p.x, p.x + p.w), ny = clamp(Y, p.y, foot); if (!p.inv && (X - nx) ** 2 + (Y - ny) ** 2 < 64) { hurt(1, X); SND.play('clank'); } }
  }

  // ---- the storm: gusts, the tornado, and lightning that is only for show (the designer's rule: it never hurts anyone) ----
  const strike = (x, n) => { const c = clamp(Math.floor(x / T), 0, L.w - 1); let r = 0; while (r < 13 && !L.map[r][c]) r++; wx.strikes.push({ x: Math.round(x), c, r, y: r * T, n }); };
  function weather() {
    if (!L.storm) return; if (wx.flash) wx.flash--;
    if (wx.calm) { wx.push *= .9; wx.clear = Math.min(1, wx.clear + 1 / 200); return; }
    wx.n--; if (wx.mode === 'still') { if (wx.n <= 0 && p.x > 12 * T && !arena && !wx.tor) { wx.mode = 'warn'; wx.n = 50; wx.dir = Math.random() < .5 ? -1 : 1; SND.play('wind'); } } else if (wx.n <= 0) { if (wx.mode === 'warn') { wx.mode = 'blow'; wx.n = 150; SND.play('wind'); } else { wx.mode = 'still'; wx.n = 260; } }
    wx.push += ((wx.mode === 'blow' ? wx.dir * RULES.wind : 0) - wx.push) * .06;
    if (p.x > 34 * T && !arena && !wx.tor && !p.dead && --wx.zap <= 0) { wx.zap = 190 + Math.random() * 130; strike(cam + 20 + Math.random() * (W - 40), 1); }
    for (const s of wx.strikes) if (--s.n === 0) { SND.play('thunder'); if (!boss) wx.flash = 8; shake = 5; puff(s.x, s.y, '#fff6b0', 12, 3); }
    wx.strikes = wx.strikes.filter(s => s.n > -12);
    const [a, z] = L.chase, T0 = wx.tor;
    if (!T0) { if (!wx.chased && !p.dead && p.x > a * T && p.x < (a + 8) * T) { wx.tor = { x: cam - 50, out: 0 }; wx.mode = 'still'; wx.n = 200; SND.play('tornado'); say('Tornado! Run!', 130); shake = 8; } return; }
    if (T0.out) { T0.x -= .6; if (++T0.out > 120) wx.tor = null; return; }
    if (t % 80 === 0) SND.play('tornado'); T0.x += mid(p) - T0.x > 125 ? 2.3 : RULES.twisterSpeed;
    for (const f of foes) if (!f.dead && Math.abs(mid(f) - T0.x) < 26) { f.dead = true; fx.push({ ghost: f, x: f.x, y: f.y, vx: 1.5, vy: -5, n: 90 }); }
    if (p.x > z * T) { T0.out = 1; wx.chased = true; SND.play('check'); say('You outran it!', 120); }
    else if (!p.dead && !p.inv && Math.abs(mid(p) - T0.x) < 24) { hurt(1); if (!p.dead) { p.vx = 3.2; p.vy = -5.2; p.knock = 26; p.air = 1; T0.x -= 60; word('Whoa!', mid(p), p.y - 14); } }
  }

  function baron() {
    const b = boss, rage = b.hp <= b.max / 4, second = b.hp <= b.max / 2; if (b.hurt) b.hurt--; b.n++;
    if (beaten(b)) return;
    const go = m => { b.mode = m; b.n = 0; }, d = mid(p) - mid(b);
    if (b.mode === 'drop') { b.y = Math.min(b.floor, b.y + 5); if (b.y === b.floor) { SND.play('slam'); shake = 10; go('walk'); } }
    else if (b.mode === 'walk') { b.dir = Math.sign(d) || 1; b.x += b.dir * (rage ? .75 : .45); if (b.n > (rage ? 40 : second ? 58 : 75)) { const all = ['volley', 'knives', 'leap'].filter(m => m !== b.last); b.last = all[Math.random() * all.length | 0]; go(b.last); } }
    else if (b.mode === 'volley') { const gap = rage ? 26 : 34; if (b.n >= 30 && (b.n - 30) % gap === 0) { const i = (b.n - 30) / gap; if (i >= (second ? 4 : 3)) return go('walk'); const lowS = (i + (b.flip ? 1 : 0)) % 2 === 0; SND.play('shot'); shots.push(shot('bolt', mid(b) + b.dir * 18, b.floor + 41 - (lowS ? 5 : 18), b.dir * (rage ? 3 : 2.5), 0)); } if (b.n === 1) b.flip = Math.random() < .5; }
    else if (b.mode === 'knives') { if (b.n >= 30 && (b.n - 30) % 12 === 0) { const i = (b.n - 30) / 12; if (i >= (second ? 5 : 4)) return go('walk'); SND.play('swing'); shots.push(shot('knife', mid(b), b.y + 4, b.dir * (.9 + i * .75), -4, { g: .12, spin: 1 })); } }
    else if (b.mode === 'leap') { if (b.n === 30) { b.vy = -6.6; b.vx = clamp(d / 48, -3, 3); SND.play('spring'); } if (b.n >= 30) { b.x += b.vx; b.vy += .27; b.y += b.vy; if (b.y >= b.floor) { b.y = b.floor; b.vy = b.vx = 0; SND.play('slam'); shake = 9; for (const s of [-1, 1]) shots.push(shot('wave', mid(b) + s * 18, b.floor + 38, s * 2.2, 0)); go('walk'); } } }
    b.x = clamp(b.x, L.arena.x * T + 4, (L.w - 2) * T - b.w);
    bump(b);
  }

  // ---- shots that fly in from off screen all through the level ----
  function sky() {
    if (arena || p.dead || p.x < 27 * T) return; const chase = !!wx.tor;
    if (!warn) { if (--amb <= 0) { const left = chase || p.x > 95 * T && Math.random() < .3, high = Math.random() < .5; warn = { left, y: Math.round((p.ground ? p.y + p.h : p.safe[1] + 22) - (high ? 19 : 5)), n: 45 }; amb = Math.max(75, (L.storm ? 210 : 170) - p.x / 32) + (chase ? 50 : 0) + Math.random() * 50; } }
    else if (--warn.n <= 0) { shots.push(shot(L.storm ? 'branch' : L.dart || 'dart', warn.left ? cam - 6 : cam + W + 6, warn.y, (warn.left ? 1 : -1) * 2.7, 0)); SND.play('shot'); warn = null; }
  }
  function boom(x, y) { SND.play('boom'); puff(x, y, '#ff7a2f', 14, 3); puff(x, y, '#ffd23f', 10, 2); shake = Math.max(shake, 4); if (!p.dead && Math.hypot(mid(p) - x, p.y + p.h / 2 - y) < 27) hurt(1, x); }
  function fly(s) {
    s.n--; s.vy += s.g || 0; s.x += s.vx; s.y += s.vy; const X = mid(s), Y = s.y + s.h / 2;
    if (s.t === 'bomb' && !s.mine && solid(X, Y)) { s.n = 0; boom(X, Y); return; } if (s.ax) { s.vx += s.ax; if (s.back2 && Math.sign(s.vx) === Math.sign(s.ax) && Math.abs(X - mid(boss || s)) < 16) s.n = 0; }
    if (s.t === 'wave' ? tile(X, Y) === 1 : solid(X, Y)) { if (s.mine && tile(X, Y) === 3) breakCrate(Math.floor(X / T), Math.floor(Y / T)); s.n = 0; puff(X, Y, '#fff', 4, 1); return; }
    if (s.mine) { const f = foes.find(f => !f.dead && hitBox(s, f)) || (boss && !boss.dead && hitBox(s, boss) ? boss : null); if (f) { damage(f, s.dmg, X - s.vx * 4, !f.mad && !s.back, s.light); s.n = 0; } }
    else if (!p.inv && !p.dead && hitBox({ x: s.x + 1, y: s.y + 1, w: s.w - 2, h: s.h - 2 }, p)) { hurt(s.soft ? RULES.shell : cruel() ? 2 : 1, X - s.vx * 5); s.n = 0; }
    if (s.y > H + 20 || (s.mine && s.y < -30) || s.x < cam - 90 || s.x > cam + W + 90) s.n = 0;
  }
  const NAMES = { boots: 'Spring boots', sling: 'Slingshot', robotBox: 'Robot disguise', maskHat: 'Crook disguise', toy: 'Wind-up mouse', gun: 'Gun', shotgun: 'Shotgun', mg: 'Machine gun' };
  function item(i) {
    i.age = (i.age || 0) + 1;
    if (i.t === 'prize') i.y = Math.min(i.land, i.y + 1.2);
    else if (!i.fixed) { i.vy = Math.min(i.vy + .18, 4); i.x += i.vx || 0; i.y += i.vy; if (i.vy > 0 && tile(i.x, i.y + 7)) { i.y = Math.floor((i.y + 7) / T) * T - 7; i.vy = 0; i.vx = 0; } if (i.y > H + 20) i.gone = true; }
    if (i.t === 'suit' && i.age > 45) { i.fixed = true; i.x += (mid(p) - i.x) * .12; i.y += (p.y + 11 - i.y) * .12; }
    if (i.t === 'coin' && i.age > 30) { i.fixed = true; const k = Math.min(.3, i.age / 300); i.x += (mid(p) - i.x) * k; i.y += (p.y + 11 - i.y) * k; }
    if (i.must && p.x > i.x + 6) { i.x += (mid(p) - i.x) * .25; i.y += (p.y + 8 - i.y) * .25; }
    if (p.dead || (!i.fixed && i.age < 14) || Math.abs(i.x - mid(p)) > 13 || Math.abs(i.y - (p.y + p.h / 2)) > p.h / 2 + 7) return;
    if (i.t === 'heart' && p.hp >= maxHp()) return; i.gone = true; if (i.id) run.taken.push(i.id);
    if (i.t === 'prize') return win();
    if (i.t === 'coin') { earn(1); SND.play('coin'); return; }
    if (i.t === 'scrap') { run.scraps++; SND.play('scrap'); puff(i.x, i.y, '#edc386', 3, 1); if (run.scraps % 25 === 0) { p.hp = Math.min(maxHp(), p.hp + 1); word('25 scraps: +1 heart', i.x, i.y - 16, '#ff9f8f'); SND.play('heart'); } }
    else if (i.t === 'heart') { p.hp = Math.min(maxHp(), p.hp + 2); SND.play('heart'); word('+2 hearts', i.x, i.y - 16, '#ff9f8f'); }
    else if (i.t === 'suit') { const was = maxHp(); run.suits.push(i.suit.id); const more = maxHp() - was; p.hp += more; SND.play('win'); p.inv = Math.max(p.inv, 60); puff(mid(p), p.y + 8, '#fff', 24, 3); say(i.suit.name + '!' + (more ? ' +' + more + (more === 1 ? ' heart' : ' hearts') : ''), 150); }
    else { SND.play('item'); word(NAMES[i.t] + '!', mid(p), p.y - 16, '#ffd23f');
      if (i.t === 'boots') run.boots = true; else if (i.t === 'sling') { run.weapons.splice(2, 0, 'sling'); run.cur = 'sling'; } else if (i.t === 'toy') run.toys += i.must ? 2 : 1;
      else if (i.t === 'gun') { if (!run.weapons.includes('gun')) run.weapons.push('gun'); run.ammo += RULES.gunShots; } else if (i.t === 'mg') { if (!run.weapons.includes('mg')) run.weapons.push('mg'); run.bullets += RULES.mgBullets; run.cur = 'mg'; } else if (i.t === 'shotgun') { if (!run.weapons.includes('shotgun')) run.weapons.push('shotgun'); run.shells += RULES.shells; run.cur = 'shotgun'; } else run[i.t] += 2; }
    hud();
  }
  function win() { state = 'won'; earn(items.filter(i => i.t === 'coin' && !i.gone).length); if (!LEVELS[run.level + 1]) { wallet.open = true; on.wallet?.(wallet); } wonT = 0; if (!run.armor.includes(L.armor)) run.armor.push(L.armor); p.hp = maxHp(); p.vx = 0; p.dis = null; shots = []; SND.play('win'); hud(); on.save?.(null); }

  // ---- one step ----
  // Hard: every enemy shot gets a twin. Lobbed ones land a little further on; straight ones follow close behind, so one good jump or duck still clears both
  function twins() {
    for (const s of shots) if (!s.mine && !s.seen) { s.seen = 1; if (s.solo) continue; const q = { ...s }; if (s.g) { q.vx = s.vx ? s.vx * 1.3 : (Math.random() < .5 ? -.6 : .6); echo.push({ q, n: 1 }); } else echo.push({ q, n: 9 }); }
    for (const e of echo) if (--e.n <= 0 && !(boss && boss.dead)) shots.push(e.q); echo = echo.filter(e => e.n > 0);
  }
  function step() {
    mouse = state === 'play' ? cursor : null; if (view) view.canvas.style.cursor = mouse ? 'none' : '';
    t++; if (msg && --msg.n <= 0) msg = null; if (feat && --feat.n <= 0) feat = null; if (shake) shake--;
    if (state === 'won') { wonT++; weather(); p.vy = Math.min(p.vy + .27, 5); p.vx = 0; move(p); if (wonT % 5 === 0 && wonT < 260) fx.push({ x: cam + Math.random() * W, y: -4, vx: (Math.random() - .5), vy: 1, n: 160, col: ['#ffd23f', '#ff6b8b', '#4cc9f0', '#fff', '#edc386'][wonT % 5 | Math.random() * 5], s: 3, soft: 1 }); if (wonT === 150) on.won?.(run, L); }
    if (state === 'play') { if (freeze) { freeze--; return; } run.time++; p.seen = false; glide(); hero(); foes.forEach(villain); foes = foes.filter(f => !f.dead); if (boss) ({ baron, cyclone, clank, furnace, final })[boss.kind](); sky(); if (run.hard) twins(); shots.forEach(fly); shots = shots.filter(s => s.n > 0); items.forEach(i => state === 'play' && item(i)); items = items.filter(i => !i.gone); if (state === 'play') weather();
      if (toy) { toy.n--; toy.vy = Math.min(toy.vy + .27, 5); if (toy.ground) toy.vx = Math.sin(t / 14) * .8; move(toy); if (toy.n % 24 === 0) SND.play('toy'); if (toy.n <= 0 || toy.y > H) { puff(toy.x, toy.y, '#fff', 6); toy = null; } }
      const st = p.dis ? 'Disguised' : p.hidden ? 'Hidden' : p.seen ? 'Spotted' : ''; if (st !== p.st) { p.st = st; hud(); }
      const sg = !arena && L.signs.find(s => Math.abs(s.x * T + 8 - mid(p)) < 34 && Math.abs(s.y * T - p.y - p.h) < 50); if ((sg || null) !== (p.sign || null)) { p.sign = sg; on.hint?.(sg); } }
    for (const f of fx) { f.n--; f.x += f.vx; f.y += f.vy; f.vy += f.soft ? 0 : .16; } fx = fx.filter(f => f.n > 0); for (const w of words) { w.n--; w.y -= .35; } words = words.filter(w => w.n > 0);
    if (state !== 'title') { const goal = arena ? L.arena.x * T : clamp(p.x - W / 2 + 5 + (p.look = !mouse ? p.dir * 34 : Math.abs(p.vx) > .5 && !p.knock ? Math.sign(p.vx) * 34 : p.look || 0), 0, L.w * T - W); cam += (goal - cam) * (arena ? .06 : .08); cam = clamp(cam, 0, L.w * T - W); } else cam = 300 + (calm ? 0 : Math.sin(t / 900) * 280);
  }

  // ---- drawing ----
  const put = (s, x, y, dir = 1, flash = false) => g.drawImage(s[(dir > 0 ? 'r' : 'l') + (flash ? 'w' : '')], Math.round(x) - 1, Math.round(y) - 1);
  const suit = () => { const s = SUITS.filter(s => run.suits.includes(s.id)).pop(); return s ? '_' + s.id : ''; }; // the hero wears the best suit won so far
  function body(x, y, d, pose, worn, armor = []) { const full = worn === 'ww2' || worn === 'clown'; put(S['kid_' + pose + (full ? '_' + worn : suit() + (armor.includes('boots') ? '_cb' : ''))], x, y, d); if (full && pose !== 'crouch') put(S[worn + 'Kit'], x + 2, y + 10, d); }
  function hat(x, y, d, worn) { if (worn === 'ww2') put(S.ww2Hat, x, y - 2, d); else if (worn === 'clown') { put(S.clownHat, x, y - 4, d); put(S.clownNose, d > 0 ? x + 9 : x + 3, y + 6, d); } else if (worn === 'cat') put(S.catEars, x, y - 3, d); }
  function look(canvas, id) { const keep = g; canvas.width = 24; canvas.height = 32; g = canvas.getContext('2d'); body(5, 7, 1, 'stand', id); if (id === 'robot') put(S.robotBox, 4, 4); else hat(5, 7, 1, id); g = keep; } // the hero in an outfit, for the shop
  function drawHero() {
    if (p.inv && !p.dead && t % 6 < 2 && state === 'play') return; const x = p.x - 2, d = p.dir; let pose = 'stand';
    if (p.crouch) pose = 'crouch'; else if (!p.ground || p.dead) pose = 'jump'; else if (Math.abs(p.vx) > .3) pose = ['run1', 'run3', 'run2', 'run3'][(p.step / 9 | 0) % 4];
    const y = p.y + (p.crouch && Math.abs(p.vx) > .2 && t % 16 < 8 ? 1 : 0), cx = x + 7, hand = y + (p.crouch ? 10 : 13); body(x, y, d, pose, wallet.worn, run.armor);
    const card = !['ww2', 'clown'].includes(wallet.worn); if (card && run.armor.includes('chest') && !p.dead) put(S.chest, x + 3, y + 10, d);
    if (card && run.armor.includes('gloves') && !p.dead) { const gy = y + (p.crouch ? 10 : 12); put(S.glove, x, gy, d); put(S.glove, x + 11, gy, d); }
    if (p.dis) put(S[p.dis], p.dis === 'robotBox' ? x - 1 : x, p.dis === 'robotBox' ? y - 3 : y, d); else if (!wallet.worn && run.armor.includes('helmet')) put(S.helmet, x, y - 1, d); else hat(x, y, d, wallet.worn);
    if (L.grav && !p.dis) put(S.bubble, x - 1, y - 3); if (run.armor.includes('shield') && !p.dead) put(S.a_shield, d > 0 ? x - 5 : x + 9, y + 9, d);
    const cur = run.cur; if (state === 'won') { put(S.swordUp, d > 0 ? x + 12 : x - 2, y - 2, d); return; }
    if (p.dead) return; if (cur === 'sword' && !p.atk) { if (!p.dis) put(S.swordUp, d > 0 ? cx + 4 : cx - 8, hand - 11, d); return; }
    // everything held is drawn pointing right, then turned toward the aim
    g.save(); g.translate(Math.round(cx), Math.round(hand)); if (mouse) { const a = aim(); g.rotate(a); if (Math.cos(a) < 0) g.scale(1, -1); } else g.scale(d, 1);
    if (cur === 'sword') { if (p.atk > 9) put(S.swordUp, 4, -15); else { put(S.sword, 5, -2); g.fillStyle = '#fff'; if (p.atk > 3) for (let i = -8; i < 4; i++) g.fillRect(Math.round(Math.sqrt(Math.max(0, 260 - i * i * 3.4))) + 5, i - 1, i > -5 && i < 2 ? 3 : 1, 1); } }
    else if (cur === 'fists') { if (p.atk > 1) put(S.fist, p.atk > 5 ? 10 : 7, -3); }
    else if (cur === 'shotgun') { const k = p.shoot > 8; put(S.shotgun, k ? -2 : 1, -3); if (k) { g.fillStyle = '#ff7a2f'; ART.disc(g, 21, -1, 5); g.fillStyle = '#ffe25c'; ART.disc(g, 20, -1, 3); } }
    else if (cur === 'mg') { const k = p.shoot > 7; put(S.mg, k ? 0 : 1, -4); if (k) { g.fillStyle = '#ffe25c'; ART.disc(g, 23, -2, 3); g.fillStyle = '#fff'; g.fillRect(22, -3, 3, 2); } }
    else put(S[cur], (cur === 'gun' ? 4 : 5) - (p.shoot > 6 ? 2 : 0), cur === 'gun' ? -3 : -4);
    g.restore();
  }
  function pips(f) { const n = RULES.lives[f.t] * tough(), x = Math.round(mid(f) - n * 2.5), y = Math.round(f.y - 8); g.fillStyle = INK; g.fillRect(x - 1, y - 1, n * 5 + 1, 6); for (let i = 0; i < n; i++) { g.fillStyle = '#5a4d70'; g.fillRect(x + i * 5, y, 4, 4); g.fillStyle = '#ff4d5e'; g.fillRect(x + i * 5, y, Math.ceil(clamp(f.hp - i, 0, 1) * 4), 4); } }
  const stars = (x, y) => { for (let i = 0; i < 3; i++) { const a = t / 9 + i * 2.1; g.fillStyle = INK; g.fillRect(Math.round(x + Math.cos(a) * 18) - 2, Math.round(y + Math.sin(a) * 4) - 2, 5, 5); g.fillStyle = '#ffd23f'; g.fillRect(Math.round(x + Math.cos(a) * 18) - 1, Math.round(y + Math.sin(a) * 4) - 1, 3, 3); } };
  // the designer's final boss, drawn in parts so that the spring can squash and stretch and the arms can bend
  function drawFinal(b) {
    const cx = Math.round(mid(b)), low = Math.round(b.y + b.h), tied = b.mode === 'dizzy', fl = b.hurt > 4 || (['stare', 'hands', 'pounce', 'mesh', ...CANNON].includes(b.mode) && b.n < 28 && b.n % 14 < 4), legs = Math.round(clamp(24 - b.sq * .25, 14, 26)), up = b.air > 0;
    const limb = (pts, r = 2) => { for (const [k, col] of [[r + 1, INK], [r, fl ? '#fff' : '#6c7690']]) { g.fillStyle = col; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(1, Math.hypot(x1 - x0, y1 - y0)); for (let j = 0; j <= n; j++) g.fillRect(Math.round(x0 + (x1 - x0) * j / n - k / 2), Math.round(y0 + (y1 - y0) * j / n - k / 2), k, k); } } };
    const block = (x, y, w, h) => { g.fillStyle = INK; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = fl ? '#fff' : '#3b4258'; g.fillRect(x, y, w, h); g.fillStyle = fl ? '#fff' : '#6c7690'; g.fillRect(x, y, w, 1); };
    const walk = b.mode === 'walk' ? Math.sin(b.n / 6) * 3 : 0, hip = low - 5 - legs, chest = Math.round(b.y + 38), top = Math.round(b.y), lean = tied ? Math.round(Math.sin(t / 8) * 4) : 0;
    for (const s of [-1, 1]) { const fx = cx + s * 7 + (s > 0 ? walk : -walk); limb([[cx + s * 4, hip + 4], [fx, low - 5]], 3); block(Math.round(fx + (s > 0 ? -2 : -9)), low - 6, 11, 6); }
    const guns = () => { if (b.cn > 0) for (const s of [-1, 1]) { const k = b.cn, q = S.cannon, kick = b['kick' + s] || 0; g.save(); g.translate(cx + s * 8 + lean, top + 44); g.scale(s, 1); g.rotate(b.ca); g.scale(k, k); g.drawImage(fl ? q.rw : q.r, -8 - kick, -q.h / 2); if (kick > 2) { g.fillStyle = '#ffe25c'; ART.disc(g, q.w - 6, 0, 7); g.fillStyle = '#fff'; ART.disc(g, q.w - 6, 0, 4); } g.restore(); } };
    for (const q of shots) if (q.X && !q.mine) { g.fillStyle = t % 8 < 4 ? '#ffe25c' : '#ff4d5e'; g.fillRect(Math.round(q.X) - 6, low, 12, 2); }
    // the coiled spring, with its loops
    const n = Math.max(6, hip - chest - 5), pts = []; for (let i = 0; i <= 90; i++) { const k = i / 90, a = k * Math.PI * 2 * 3; pts.push([cx + Math.sin(a) * (7 + b.sq * .08) + lean * (1 - k), chest + 6 + n * k + (1 - Math.cos(a)) * Math.min(3.5, n / 8)]); } limb(pts, 1);
    block(cx - 6, hip, 12, 5); guns(); block(cx - 8 + lean, chest, 16, 6);
    const swing = Math.sin(t / 14) * 3, out = b.mode === 'hands' && b.n > 28; for (const s of [-1, 1]) { const hx = cx + s * (out && s === b.dir ? 28 : 23) + lean, hy = Math.min(low - 8, chest + (up ? -6 : 17) + (s > 0 ? swing : -swing)); limb([[cx + s * 8 + lean, chest + 2], [cx + s * 15 + lean, chest - 1], [hx, hy]]); if (!(out && s === b.dir && shots.some(q => q.t === 'hand'))) put(S.hand, hx - S.hand.w / 2, hy - 3, s, fl); }
    limb([[cx + lean, top + 30], [cx + lean, chest]]); put(S[b.hp <= b.max / 2 ? 'finalHead2' : 'finalHead'], cx - S.finalHead.w / 2 + lean * 1.5, top - 9, 1, fl);
    if (b.mode === 'stare' && b.n % 44 > 8 && b.n % 44 < 36 && t % 6 < 4) { const [x, y] = eyes(b); g.fillStyle = '#ff4d5e'; for (let i = 14; i < 330; i += 9) g.fillRect(Math.round(x + Math.cos(b.aim) * i), Math.round(y + Math.sin(b.aim) * i), 2, 2); }
    if (tied) stars(cx, top - 10);
  }
  function drawFoe(f) {
    const fl = f.hurt > 4; let s; if (f.t === 'launcher') s = S.launcher; else if (f.t === 'glider') { s = S.crook1; put(S.umbrella, f.x + 6 - 8, f.y - 9, f.dir); } else if (f.t === 'bomber') s = f.vx && f.ground && (f.t0 >> 3) % 2 ? S.bomber2 : S.bomber1; else if (f.t === 'saucer') s = (f.t0 >> 3) % 2 ? S.saucer1 : S.saucer2; else if (f.t === 'guard') s = Math.abs(f.vx) > .1 && (f.t0 >> 3) % 2 ? S.guard2 : S.guard1; else if (f.t === 'crook') s = f.vx && f.ground ? S[['crook2', 'crook1', 'crook3', 'crook1'][(f.t0 / 8 | 0) % 4]] : S.crook1; else s = (f.t0 >> 3) % 2 ? S.robot1 : S.robot2;
    put(s, f.x + f.w / 2 - s.w / 2, f.y + (crooked(f) ? -1 : f.t === 'launcher' ? 0 : -1), f.t === 'launcher' ? -1 : f.dir, fl);
    if (f.t === 'launcher' && f.cd < 22 && t % 6 < 3) { g.fillStyle = '#fff'; ART.disc(g, f.x - 2, f.y + 4, 3); }
    if (L.grav && crooked(f)) put(S.bubble, f.x + f.w / 2 - 8, f.y - 3);
    if (f.shield) put(S.shield, f.x + f.w / 2 + (f.dir > 0 ? 3 : -10), f.y + 7, f.dir);
    if (f.bar) pips(f); if (f.t !== 'launcher') { if (f.alert) text(g, '?', mid(f), f.y - 18, '#fff'); else if (f.mad > 110) text(g, '!', mid(f), f.y - 18, '#ff4d5e'); }
  }
  const ICON = { scrap: 'scrap', heart: 'heart', boots: 'boots', sling: 'sling', robotBox: 'robotBox', maskHat: 'crook1', toy: 'toy', gun: 'gun', shotgun: 'shotgun', mg: 'mg', coin: 'coin' }, PRIZE = { helmet: 'helmet', chest: 'a_chest', gloves: 'a_gloves', boots: 'a_boots', shield: 'a_shield' };
  function draw() {
    const c = Math.round(cam), sx = shake && !calm ? Math.round((Math.random() - .5) * shake) : 0; g.setTransform(1, 0, 0, 1, 0, 0); const clear = L.storm ? wx.clear || 0 : 1, moat = L.theme === 'castle', hot = L.theme === 'volcano', gloom = clear < .5;
    for (const [b, a] of L.storm ? [[bg, 1], [day, clear]] : [[bg, 1]]) { if (!a) continue; g.globalAlpha = a; g.drawImage(b.sky, 0, 0);
    for (const [im, k] of b.layers) { if (k === .15 && L.storm && b !== day && !wx.tor) { g.globalAlpha = 1 - clear; ART.twister(g, 290 - c * .06, 152, 156, 5, 58, calm ? 0 : t, ['#2a3157', '#39426b', '#4c5680']); g.globalAlpha = a; } const o = Math.round(c * k + (k < .1 && !calm ? t * .05 : 0)) % bg.P; g.drawImage(im, -o, 0); if (bg.P - o < W) g.drawImage(im, bg.P - o, 0); } }
    g.globalAlpha = 1;
    // water in the gaps
    for (let x = Math.floor(c / T); x <= (c + W) / T; x++) if (L.theme !== 'space' && L.map[13][x] !== 1) { const X = x * T - c; g.fillStyle = gloom ? '#1f3c78' : hot ? '#d9381e' : moat ? '#2f4a7d' : '#2c7fd0'; g.fillRect(X, 208, 16, 16); g.fillStyle = gloom ? '#335a9c' : hot ? '#ff7a2f' : moat ? '#4b6ea6' : '#4fa8ec'; g.fillRect(X, 208, 16, 4); g.fillStyle = gloom ? '#8fb2dc' : hot ? '#ffe25c' : moat ? '#f6c58a' : '#d6f4ff'; for (let i = 0; i < 4; i++) g.fillRect(X + i * 4, 207 + Math.round(Math.sin(t / 14 + x * 4 + i)), 4, 2); }
    g.translate(sx - c, 0); g.drawImage(dark || land, c, 0, W, H, c, 0, W, H); if (dark && clear) { g.globalAlpha = clear; g.drawImage(land, c, 0, W, H, c, 0, W, H); g.globalAlpha = 1; }
    if (hot) for (let x = Math.floor(c / T); x <= (c + W) / T; x++) { if (L.map[13][x] !== 1) for (let i = 0; i < 4; i++) { g.fillStyle = '#ff7a2f1c'; g.fillRect(x * T, 208 - 12 * (i + 1) - Math.round(Math.sin(t / 20 + i) * 2), T, 12 * (i + 1)); } for (let y = 0; y < L.h; y++) if (L.map[y][x] === 4) { const n = crumbs[x + ',' + y] || 0, X = x * T + (n ? (t >> 1) % 2 : 0), Y = y * T; g.fillStyle = INK; g.fillRect(X, Y, T, 11); g.fillStyle = '#8a5a52'; g.fillRect(X + 1, Y + 1, 14, 8); g.fillStyle = '#c98a6a'; g.fillRect(X + 1, Y + 1, 14, 2); g.fillStyle = n ? '#ffd23f' : '#3a2430'; g.fillRect(X + 4, Y + 2, 1, 4); g.fillRect(X + 5, Y + 5, 3, 1); g.fillRect(X + 8, Y + 3, 1, 6); g.fillRect(X + 12, Y + 2, 1, 5); } }
    for (const j of L.jets || []) { const q = jet(j), X = j[0] * T + 8; if (q) { const up = q[2] < .5; g.fillStyle = '#ff7a2f55'; ART.disc(g, X, q[1], 11); put(S.fireball, X - 6, q[1] - 6); g.fillStyle = '#ff7a2f'; for (let i = 1; i < 4; i++) g.fillRect(X - 3 + (i + (t >> 2)) % 3 * 2, Math.round(q[1] + (up ? 6 + i * 5 : -8 - i * 5)), 3, 4); } else if ((clock + j[3]) % j[2] > j[2] - 40) { g.fillStyle = '#ffe25c'; for (let i = 0; i < 4; i++) ART.disc(g, X - 9 + i * 6, 206 - (t + i * 5) % 12, 2); } }
    for (const l of L.lasers || []) { const on = lit(l), X = l[0] * T + 8, y = l[1] * T, h = (l[2] - l[1]) * T; if (on === 2) { g.fillStyle = '#ff4d5e44'; g.fillRect(X - 6, y, 12, h); g.fillStyle = '#ff4d5e'; g.fillRect(X - 3, y, 6, h); g.fillStyle = '#fff'; g.fillRect(X - 1, y, 2, h); } else if (on === 1 && t % 6 < 3) { g.fillStyle = '#ff4d5e99'; for (let i = 0; i < h; i += 8) g.fillRect(X - 1, y + i, 2, 4); } for (const Y of [y - 2, y + h - 6]) { g.fillStyle = INK; g.fillRect(X - 8, Y, 16, 8); g.fillStyle = '#c9d7e3'; g.fillRect(X - 7, Y + 1, 14, 6); g.fillStyle = on ? '#ff4d5e' : '#7dff6a'; g.fillRect(X - 2, Y + 2, 4, 4); } }
    for (const q of wx.pillars || []) { const y = L.arena.boss[1] * T; if (q.n > 30) { const k = (85 - q.n) / 55; g.fillStyle = t % 8 < 4 ? '#ffe25c' : '#ff7a2f'; g.fillRect(Math.round(q.x - 4 - k * 6), y, Math.round(8 + k * 12), 4); } else { const h = Math.min(84, (30 - q.n) * 14, q.n * 9); for (const [r, col] of [[11, '#d9381e'], [8, '#ff7a2f'], [4, '#ffe25c']]) { g.fillStyle = col; for (let i = 0; i < h; i += 4) { const o = Math.round(Math.sin(t / 3 + i * .3) * 2); g.fillRect(q.x - r + o, y - i - 4, r * 2, 4); } } } }
    if (L.rocket) put(S.rocket, L.rocket[0] * T - 6, L.rocket[1] * T - S.rocket.h);
    for (const [x, y] of L.torches || []) if (x * T > c - 40 && x * T < c + W + 40) { const X = x * T + 8, Y = y * T - 2, f = calm ? 0 : Math.round(Math.sin(t / 5 + x) * 1.5); g.fillStyle = '#ffb54d22'; ART.disc(g, X, Y, 22 + f); ART.disc(g, X, Y, 13 + f); g.fillStyle = '#e8542c'; ART.disc(g, X, Y - 1, 4); g.fillRect(X - 2, Y - 8 - f, 4, 6); g.fillStyle = '#ffd23f'; ART.disc(g, X, Y, 2); g.fillRect(X - 1, Y - 5 - f, 2, 4); }
    for (const [x, y, n] of L.spikes || []) for (let i = 0; i < n * 2; i++) { const X = x * T + i * 8, Y = y * T; for (let k = 0; k < 9; k++) { const w = k / 9 * 3.5; g.fillStyle = INK; g.fillRect(Math.round(X + 4 - w) - 1, Y - 9 + k, Math.round(w * 2) + 2, 1); g.fillStyle = '#c9d7e3'; g.fillRect(Math.round(X + 4 - w), Y - 9 + k, Math.max(1, Math.round(w)), 1); g.fillStyle = '#5d6f88'; g.fillRect(X + 4, Y - 9 + k, Math.round(w), 1); } }
    for (const m of movers) { const X = Math.round(m.x), Y = Math.round(m.y); if (!moat) { put(S[hot ? 'raft' : 'asteroid'], X, Y); continue; } g.fillStyle = INK; g.fillRect(X, Y, m.w, 9); g.fillStyle = '#a39cb8'; g.fillRect(X + 1, Y + 1, m.w - 2, 7); g.fillStyle = '#e4e0ee'; g.fillRect(X + 1, Y + 1, m.w - 2, 2); g.fillStyle = '#ffd23f'; for (let i = 5; i < m.w - 3; i += 11) g.fillRect(X + i, Y + 4, 5, 2); }
    for (const [x, y, n] of L.lifts || []) { g.globalAlpha = .6; ART.twister(g, x * T + 8, y * T + (y > 12 ? 2 : 0), n * T, 7, 17, t, hot ? ['#b9a6ac', '#ddd0d4', '#ffffff'] : L.grav ? ['#7a5bd0', '#b28dff', '#eadcff'] : ['#9cc9e6', '#c7ecf7', '#ffffff']); g.globalAlpha = 1; }
    for (let y = 0; y < L.h; y++) for (let x = Math.floor(c / T); x <= (c + W) / T; x++) if (L.map[y][x] === 3) g.drawImage(ART.crate, x * T, y * T);
    L.checkpoints.forEach(([x, y], i) => { const X = x * T + 6, Y = y * T, up = run && run.cp > i; g.fillStyle = INK; g.fillRect(X - 1, Y - 37, 4, 37); g.fillStyle = '#edc386'; g.fillRect(X, Y - 36, 2, 36); const fy = up ? Y - 35 : Y - 14; for (let k = 0; k < 16; k++) { const o = Math.round(Math.sin(t / 9 + k / 3) * 1.5); g.fillStyle = INK; g.fillRect(X + 2 + k, fy + o - 1, 1, 12); g.fillStyle = up ? (k > 4 && k < 11 ? '#ffd23f' : '#e63946') : '#b9b2a4'; g.fillRect(X + 2 + k, fy + o, 1, 10); } });
    for (const i of items) if (i.x > c - 20 && i.x < c + W + 20) { const s = i.t === 'scrap' && (t + i.x | 0) % 40 < 10 ? S.scrap2 : i.t === 'coin' && (t + i.x | 0) % 24 < 8 ? S.coin2 : i.t === 'suit' ? S['suit_' + i.suit.id] : S[i.t === 'prize' ? PRIZE[L.armor] : ICON[i.t]], big = !['scrap', 'heart', 'gun', 'coin'].includes(i.t), y = i.y + (i.fixed || i.t === 'prize' ? Math.sin(t / 16 + i.x) * 1.5 : 0) + 7 - s.h; if (big) { g.fillStyle = 'rgba(255,248,214,.55)'; ART.disc(g, i.x, y + s.h / 2, 13 + Math.round(Math.sin(t / 10))); } put(s, i.x - s.w / 2, y); }
    for (const f of foes) if (f.x > c - 30 && f.x < c + W + 30) drawFoe(f);
    if (boss && boss.kind === 'cyclone' && !(boss.dead > 92)) { const b = boss, by = b.floor + b.h, wob = b.mode === 'spin' ? Math.round(Math.sin(t / 2) * 3) : 0, tell = ['fling', 'spin', 'gale'].includes(b.mode) && b.n < 30 && b.n % 8 < 3;
      const face = b.mode === 'spin' && b.n > 45 ? ((t >> 2) % 2 ? 1 : -1) : b.dir, tone = ['#3a4470', '#5b6894', '#93a2c8'];
      if (!b.dead && b.mode !== 'dizzy') ART.twister(g, mid(b), by, Math.max(6, by - b.y - 32), 6, 17, t * 1.5, tone);
      put(S[(t >> (b.mode === 'dizzy' ? 4 : 2)) % 2 ? 'cyclone1' : 'cyclone2'], b.x - 3 + wob, b.y - 2, face, b.hurt > 4 || tell);
      if (b.mode === 'spin') { g.globalAlpha = .55; ART.twister(g, mid(b), by, 44, 14, 26, t * 2, tone); g.globalAlpha = 1; }
      if (b.mode === 'dizzy') for (let i = 0; i < 3; i++) { const a = t / 9 + i * 2.1; g.fillStyle = INK; g.fillRect(Math.round(mid(b) + Math.cos(a) * 15) - 2, Math.round(b.y - 6 + Math.sin(a) * 4) - 2, 5, 5); g.fillStyle = '#ffd23f'; g.fillRect(Math.round(mid(b) + Math.cos(a) * 15) - 1, Math.round(b.y - 6 + Math.sin(a) * 4) - 1, 3, 3); } }
    if (boss && boss.kind === 'furnace' && !(boss.dead > 92)) { const b = boss, tell = ['spit', 'breath', 'stoke'].includes(b.mode) && b.n < 30 && b.n % 8 < 3, s = S[(b.mode === 'walk' && (b.n >> 3) % 2 ? 'furnace2' : 'furnace1') + (b.mode === 'dizzy' ? 'hot' : '')], cx = mid(b);
      put(s, cx - s.w / 2, b.y - 2 + (b.mode === 'stoke' && b.n < 30 ? -Math.round(Math.sin(b.n / 30 * Math.PI) * 9) : 0), b.dir, b.hurt > 4 || tell); if (b.mode !== 'dizzy' && !b.dead) { const f = calm ? 0 : Math.round(Math.sin(t / 4) * 2); g.fillStyle = '#ff7a2f'; ART.disc(g, cx, b.y - 5, 5); g.fillRect(cx - 2, b.y - 14 - f, 4, 8); g.fillStyle = '#ffe25c'; ART.disc(g, cx, b.y - 4, 3); } else if (!b.dead) stars(cx, b.y - 8); }
    if (boss && boss.kind === 'final' && !(boss.dead > 92)) drawFinal(boss);
    if (boss && boss.kind === 'clank' && !(boss.dead > 92)) { const b = boss, tell = ['slash', 'leap', 'charge'].includes(b.mode) && b.n < 30 && b.n % 8 < 3, moving = b.mode === 'walk' || b.mode === 'charge', s = S[moving && (b.n >> (b.mode === 'charge' ? 2 : 3)) % 2 ? 'clank2' : 'clank1'], y = b.y - 1 + (b.mode === 'leap' && b.n < 30 ? 2 : 0), fl = b.hurt > 4 || tell, cx = mid(b);
      put(s, cx - s.w / 2, y - 1, b.dir, fl); g.save(); g.translate(Math.round(cx + b.dir * 15), Math.round(y + 33)); g.scale(b.dir, 1); g.rotate(b.mode === 'charge' || b.cut > 3 ? 0 : b.mode === 'dizzy' ? .9 : -1.25); g.drawImage(S.bigSword[fl ? 'rw' : 'r'], -5, -5); g.restore();
      if (b.mode === 'dizzy') for (let i = 0; i < 3; i++) { const a = t / 9 + i * 2.1; g.fillStyle = INK; g.fillRect(Math.round(cx + Math.cos(a) * 15) - 2, Math.round(y - 5 + Math.sin(a) * 4) - 2, 5, 5); g.fillStyle = '#ffd23f'; g.fillRect(Math.round(cx + Math.cos(a) * 15) - 1, Math.round(y - 5 + Math.sin(a) * 4) - 1, 3, 3); } }
    if (boss && boss.kind === 'baron' && !(boss.dead > 92)) { const b = boss; put(S.boss, b.x - 3, b.y - (b.mode === 'walk' && b.n % 20 < 10 ? 1 : 0) + (b.mode === 'leap' && b.n < 30 ? 2 : 0), b.dir, b.hurt > 4 || (['volley', 'knives', 'leap'].includes(b.mode) && b.n < 30 && b.n % 8 < 3)); }
    for (const m of L.maces || []) { const [X, Y] = swing(m), x0 = m[0] * T + 8, y0 = m[1] * T; for (let i = 0; i < 1; i += 7 / m[2]) { const a = Math.round(x0 + (X - x0) * i), b = Math.round(y0 + (Y - y0) * i); g.fillStyle = INK; g.fillRect(a - 2, b - 2, 5, 5); g.fillStyle = '#9c9ca6'; g.fillRect(a - 1, b - 1, 3, 3); } put(S.ballMace, X - 5, Y - 5); }
    if (toy) put((t >> 2) % 2 ? S.toy : S.toy2, toy.x, toy.y, toy.vx < 0 ? -1 : 1);
    if (p && state !== 'title') drawHero();
    for (const s of shots) { let k = S[s.t]; if (s.mine && s.vy) { g.save(); g.translate(Math.round(mid(s)), Math.round(s.y + s.h / 2)); g.rotate(Math.atan2(s.vy, s.vx)); g.drawImage(k.r, -k.w / 2 - 1, -k.h / 2 - 1); g.restore(); continue; } if (s.spin && (t >> 2) % 2) k = S[s.t + '2']; put(k, mid(s) - k.w / 2, s.y + s.h / 2 - k.h / 2, s.vx < 0 ? -1 : 1); }
    for (const [x, y, n] of L.grass) for (let i = 0; i < n * T; i += 2) { g.globalAlpha = p && state !== 'title' && Math.abs(x * T + i - mid(p)) < 14 ? .5 : 1; const h = 13 + (i * 7 + x) % 9, X = x * T + i, sway = Math.round(Math.sin(t / 26 + i / 9) * 1.4), near = p && Math.abs(X - mid(p)) < 9 && Math.abs(p.vx) > .3 ? Math.sign(p.vx) * 2 : 0; g.fillStyle = gloom ? (i % 4 ? '#1f5a58' : '#2f7560') : i % 4 ? '#2f8f4e' : '#4fb553'; g.fillRect(X, y * T - h, 2, h); g.fillRect(X + sway + near, y * T - h - 4, 2, 5); g.fillStyle = gloom ? '#6fa87c' : '#b9ee62'; if (i % 6 === 0) g.fillRect(X + sway + near, y * T - h - 5, 1, 3); }
    g.globalAlpha = 1;
    for (const s of wx.strikes || []) if (s.n <= 0) { let x = s.x, y = s.y; for (const [q, col] of [[7, '#7db8ff'], [3, '#fff']]) { g.fillStyle = col; for (let i = y, j = 0; i > -12; i -= 12, j++) { const o = [0, 5, -4, 7, 1, -6, 3][(j + s.c) % 7] * (j ? 1 : 0), o2 = [0, 5, -4, 7, 1, -6, 3][(j + 1 + s.c) % 7]; for (let m = 0; m < 12; m += 2) g.fillRect(Math.round(x + o + (o2 - o) * m / 12 - q / 2), i - m - 2, q, 2); } } }
    if (wx.tor) { const q = wx.tor; g.globalAlpha = q.out ? 1 - q.out / 121 : 1; ART.twister(g, q.x, 212, 216, 15, 84, t * 1.4, ['#343d66', '#4d5883', '#8391ba']);
      for (let i = 0; i < 9; i++) { const k = (i * .37 + t / 260) % 1, a = t / (7 + i % 3) + i * 1.7, s = [S.branch, S.plank, S.scrap][i % 3]; put(s, q.x + Math.cos(a) * (22 + 72 * k ** 1.5) - s.w / 2, 205 - k * 190 + Math.sin(a) * 6, a % 2 < 1 ? 1 : -1); } g.globalAlpha = 1; }
    for (const f of fx) if (f.pic) put(f.pic, f.x - f.pic.w / 2, f.y); else if (f.ghost) { const s = f.ghost.t === 'crook' || f.ghost.t === 'glider' ? S.crook1 : f.ghost.t === 'launcher' ? S.launcher : f.ghost.t === 'guard' ? S.guard1 : f.ghost.t === 'bomber' ? S.bomber1 : f.ghost.t === 'saucer' ? S.saucer1 : S.robot1; g.save(); g.translate(Math.round(f.x + 7), Math.round(f.y + 11)); g.scale(1, -1); g.drawImage(s.r, -s.w / 2 | 0, -s.h / 2 | 0); g.restore(); } else { g.fillStyle = f.col; g.fillRect(Math.round(f.x), Math.round(f.y), f.s, f.s); }
    for (const w of words) text(g, w.s, clamp(w.x, c + w.s.length * 4 + 4, c + W - w.s.length * 4 - 4), w.y, w.col);
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (hot && !calm) for (let i = 0; i < 26; i++) { const y = H - (i * 41 + t * (.5 + i % 4 * .2)) % (H + 10), x = (((i * 73 - c * .6 + Math.sin(t / 30 + i) * 8) % W) + W) % W; g.fillStyle = ['#ffe25c', '#ff7a2f', '#ff4d2e'][i % 3]; g.fillRect(Math.round(x), Math.round(y), 1 + i % 2, 1 + i % 2); }
    if (L.storm && clear < 1) { const w = wx.push || 0, blow = Math.abs(w) > .15, sl = -1 + w * 7, tt = calm ? 0 : t; g.globalAlpha = .5 * (1 - clear); g.fillStyle = '#a9c4f5';
      for (let i = 0; i < 90; i++) { const v = 5 + i % 3, y = (i * 37 + tt * v) % (H + 12) - 12, x = (((i * 53.7 + y * sl * .3 + i * i * 3 - c * .9) % W) + W) % W; for (let k = 0; k < 3; k++) g.fillRect(Math.round(x + k * sl * .9), Math.round(y + k * 3), 1, 3); }
      if (wx.mode === 'warn' || blow) { g.globalAlpha = .6 * (1 - clear); g.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { const x = (((i * 131 + tt * 7 * wx.dir) % (W + 80)) + W + 80) % (W + 80) - 60, n = 30 + i % 3 * 14; g.fillRect(x, 24 + i * 19, n, 1); g.fillRect(x + (wx.dir > 0 ? n - 3 : 0), 23 + i * 19, 3, 1); } }
      g.globalAlpha = 1; if (wx.flash && !calm) { g.globalAlpha = wx.flash / 8 * .3; g.fillStyle = '#dfe9ff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      if (wx.mode === 'warn' && t % 16 < 11) text(g, wx.dir > 0 ? 'Wind >>>' : '<<< Wind', W / 2, 40, '#c7ecf7'); }
    if (warn && t % 10 < 6) { const X = warn.left ? 4 : W - 14, d = warn.left ? 1 : -1; g.fillStyle = INK; g.fillRect(X - 1, warn.y - 6, 12, 13); g.fillStyle = '#ff4d5e'; g.fillRect(X, warn.y - 5, 10, 11); g.fillStyle = '#fff'; g.fillRect(X + 4, warn.y - 3, 2, 4); g.fillRect(X + 4, warn.y + 2, 2, 2); }
    if (boss && !boss.dead) { text(g, L.arena.name + (boss.second ? ': stage 2' : ''), W / 2, 6); const n = boss.bars, two = boss.max / n, w = n > 34 ? 7 : n > 20 ? 9 : 10, x0 = Math.round(W / 2 - n * w / 2); for (let i = 0; i < n; i++) { const x = x0 + i * w; g.fillStyle = INK; g.fillRect(x - 1, 20, w, 8); g.fillStyle = '#5a4d70'; g.fillRect(x, 21, w - 2, 6); g.fillStyle = boss.second ? (i < n / 2 ? '#d6336c' : '#c77dff') : i < n / 2 ? '#ff4d5e' : '#ff9f3f'; g.fillRect(x, 21, Math.ceil(clamp(boss.hp / two - i, 0, 1) * (w - 2)), 6); } }
    if (mouse && state === 'play') { const X = Math.round(mouse.x), Y = Math.round(mouse.y); for (const [c, o] of [[INK, 1], ['#ff4d5e', 0]]) { g.fillStyle = c; for (const [a, b, w, h] of [[-7, -1, 4, 2], [3, -1, 4, 2], [-1, -7, 2, 4], [-1, 3, 2, 4]]) g.fillRect(X + a - o, Y + b - o, w + o * 2, h + o * 2); } g.fillStyle = '#fff'; g.fillRect(X - 1, Y - 1, 2, 2); }
    if (boss && !boss.dead && !boss.touched && FEATS.some(f => f.id === boss.kind) && !wallet.feats.includes(boss.kind)) { g.drawImage(S.medal.r, W - 16, 32); text(g, 'No damage yet', W - 126, 33, '#ffe25c', 'left'); }
    if (feat) { const y = calm ? 8 : Math.round(8 - 50 * Math.max(0, (feat.n - 312) / 18, (18 - feat.n) / 18)), x = W / 2 - 100; g.fillStyle = INK; g.fillRect(x, y, 200, 40); g.fillStyle = '#ffd23f'; g.fillRect(x + 2, y + 2, 196, 36); g.fillStyle = '#3a2f55'; g.fillRect(x + 4, y + 4, 192, 32); g.drawImage(S.medal.r, x + 10, y + 9, S.medal.r.width * 2, S.medal.r.height * 2); text(g, 'Achievement!', x + 32, y + 8, '#fff', 'left'); text(g, feat.name, x + 32, y + 22, '#ffe25c', 'left'); text(g, '+' + RULES.featCoins, x + 154, y + 8, '#ffe25c', 'left'); }
    if (msg) text(g, msg.s, W / 2, 62, '#ffd23f');
    if (view) { const k = out.k; view.imageSmoothingEnabled = false; view.drawImage(low, 0, 0, W * k, H * k); }
  }
  const hud = () => run && p && on.hud?.({ run, hp: p.hp, max: maxHp(), dis: p.dis, disT: p.disT, status: p.st || '' });
  let last = 0, acc = 0, raf;
  function loop(now) { raf = requestAnimationFrame(loop); acc += Math.min(100, now - last); last = now; let n = 0; while (acc >= 1000 / 60 && n++ < 6) { if (state !== 'paused') step(); acc -= 1000 / 60; } if (n) draw(); }
  function boot(canvas) { const fit = () => { const w = canvas.clientWidth * (devicePixelRatio || 1), k = clamp(Math.ceil(w / W), 1, 5); if (canvas.width !== W * k) { canvas.width = W * k; canvas.height = H * k; } out.k = k; }; out = { k: 1 }; view = canvas.getContext('2d'); new ResizeObserver(fit).observe(canvas); fit(); run = newRun(''); loadLevel(0); populate(); raf = requestAnimationFrame(loop); }
  return { boot, begin, newRun, kit, on, SUITS, keys, hit, step, draw, pick, pace, aimAt(x, y) { cursor = x == null ? null : { x: clamp(x, 0, W), y: clamp(y, 0, H) }; }, WEAPONS, RULES, OUTFITS, FEATS, look, get wallet() { return wallet; }, set wallet(w) { wallet = w; }, hud, get state() { return state; }, stop: () => cancelAnimationFrame(raf), clear() { for (const k in keys) keys[k] = false; for (const k in hit) hit[k] = false; },
    pause(v) { if (v && state === 'play') state = 'paused'; else if (!v && state === 'paused') state = 'play'; return state === 'paused'; }, title(i = 0) { state = 'title'; run = newRun(''); loadLevel(i); populate(); SND.music(false); on.hint?.(null); },
    get peek() { return { p, foes, shots, items, boss, run, cam, warn, wx, movers, arena, L, tile, solid }; } };
})();
