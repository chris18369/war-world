// Level Four: the volcano. Laid out like level1.js and level3.js, in tiles (16 px). Here the pits are full of lava.
// Extra things a level can hold:
//   jets: [x, height, steps, offset] fireballs that leap out of a pit.   Tile 4 (crumble) falls a moment after the hero stands on it.
LEVELS.push((() => {
  const w = 236, h = 14, map = Array.from({ length: h }, () => new Uint8Array(w));
  const ground = (a, b, top) => { for (let x = a; x <= b; x++) for (let y = top; y < h; y++) map[y][x] = 1; };
  const plank = (a, b, y) => { for (let x = a; x <= b; x++) map[y][x] = 2; };
  const crumble = (a, b, y) => { for (let x = a; x <= b; x++) map[y][x] = 4; };
  const L = { name: 'The Volcano', theme: 'volcano', dart: 'fire', w, h, map, start: [2, 11], spawns: [], signs: [], grass: [], trees: [], fences: [], loot: {}, checkpoints: [], movers: [], spikes: [], halls: [], lifts: [], jets: [],
    armor: 'boots', intro: 'Find your cardboard boots!', cheer: 'The fire is out!', won: 'The volcano is beaten and the cardboard boots are yours. That makes four of five cardboard armor pieces, and they add a heart. Only the shield is left.' };
  const put = (t, x, y, o) => L.spawns.push({ t, x, y, id: t + x + '_' + y, ...o });
  const scraps = (x, y, n, arc = 0) => { for (let i = 0; i < n; i++) put('scrap', x + i, y - (arc ? Math.sin((i + .5) / n * Math.PI) * arc : 0)); };
  const crate = (x, y, loot = 'scrap') => { map[y][x] = 3; L.loot[x + ',' + y] = loot; };
  const sign = (x, y, text, touch) => L.signs.push({ x, y, text, touch });

  // 1. The foot of the volcano
  ground(0, 15, 11); sign(4, 11, 'Hot, hot, hot! Don\'t fall in the lava.'); crate(8, 8); crate(9, 8, 'heart'); crate(10, 8); put('crook', 13, 11); scraps(16, 9, 3, 1.5);
  ground(19, 34, 11); sign(20, 11, 'Bombers throw bombs! Hit a bomb with your sword to send it back.', 'Bombers throw bombs! Hit one with your sword to send it back.'); put('bomber', 27, 11); plank(24, 27, 8); scraps(24, 7, 4); put('robot', 32, 11);
  // 2. Fireballs
  sign(33, 11, 'Fireballs leap out of the lava. Wait for one to fall, then jump.'); L.jets.push([36, 120, 170, 0], [48, 130, 170, 85]); ground(38, 46, 10); put('crook', 43, 10); scraps(39, 9, 4); ground(50, 58, 11); put('drone', 54, 4); put('guard', 56, 11); L.checkpoints.push([51, 11]);
  // 3. Crumbling rock
  sign(57, 11, 'Cracked rock falls when you stand on it. Keep moving!'); crumble(60, 62, 10); crumble(65, 67, 9); crumble(70, 72, 9); scraps(60, 8, 3); scraps(65, 7, 3); scraps(70, 7, 3); ground(75, 92, 10); L.checkpoints.push([76, 10]);
  put('robot', 82, 10); put('bomber', 88, 10); plank(80, 83, 7); scraps(80, 6, 4); crate(86, 7, 'heart'); crate(87, 7);
  // 4. Steam up to the ridge
  ground(93, 98, 11); sign(94, 11, 'Steam lifts you up.'); L.lifts.push([97, 11, 8]); scraps(97, 8, 1); scraps(97, 6, 1); ground(99, 112, 5); put('crook', 103, 5); put('guard', 107, 5); put('launcher', 111, 5); put('heart', 105, 5); ground(113, 118, 8); put('bomber', 117, 8);
  // 5. The lava lake
  ground(119, 125, 11); L.checkpoints.push([120, 11]); put('heart', 122, 11); L.movers.push([128, 10, 131, 10, 4, 240], [141, 10, 144, 10, 4, 240]); ground(137, 138, 10); L.jets.push([136, 110, 190, 0], [139, 110, 190, 95]); scraps(129, 8, 5, 1); scraps(142, 8, 5, 1); crumble(150, 152, 9); scraps(150, 7, 3); ground(155, 182, 11);
  // 6. The red cave
  L.checkpoints.push([156, 11]); put('maskHat', 158, 11); put('toy', 159, 11); put('bomber', 164, 11); plank(162, 165, 8); scraps(162, 7, 4); put('guard', 169, 11); L.spikes.push([172, 11, 2]); put('crook', 176, 11); put('drone', 174, 4); crate(178, 8, 'heart'); crate(179, 8, 'toy'); put('robot', 181, 11);
  // 7. Steam over the lava
  L.lifts.push([185, 13, 9]); scraps(185, 9, 1); scraps(185, 7, 1); ground(189, 201, 7); put('crook', 193, 7); put('bomber', 196, 7); put('launcher', 200, 7); scraps(190, 6, 4); ground(202, 235, 11);
  // 8. The Furnace
  L.checkpoints.push([204, 11]); put('heart', 206, 11); put('heart', 207, 11); sign(208, 11, 'The Furnace has your boots! Get off the glowing ground. Hit him when he overheats.');
  plank(216, 219, 7); plank(227, 230, 7); L.arena = { kind: 'furnace', name: 'The Furnace', x: 211, trigger: 216, boss: [229, 11], prize: [223, 11] };
  return L;
})());
