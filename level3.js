// Level Three: the stone castle that stands far away in the first two levels. Laid out like level1.js, in tiles (16 px).
// Extra things a level can hold:
//   movers: [x, y, x2, y2, width, steps] platforms that glide between two places.   spikes: [x, y, width] standing on ground y.
//   maces: [x, y, length, offset] balls on chains, swinging from a block.   halls: [from, to, top] indoor walls.   torches: [x, y].   banners: [x, y].
LEVELS.push((() => {
  const w = 236, h = 14, map = Array.from({ length: h }, () => new Uint8Array(w));
  const ground = (a, b, top) => { for (let x = a; x <= b; x++) for (let y = top; y < h; y++) map[y][x] = 1; };
  const block = (a, b, y, y2 = y) => { for (let x = a; x <= b; x++) for (let r = y; r <= y2; r++) map[r][x] = 1; };
  const plank = (a, b, y) => { for (let x = a; x <= b; x++) map[y][x] = 2; };
  const L = { name: 'The Castle', theme: 'castle', dart: 'arrow', w, h, map, start: [2, 11], spawns: [], signs: [], grass: [], trees: [], fences: [], loot: {}, checkpoints: [], movers: [], spikes: [], maces: [], halls: [], torches: [], banners: [],
    armor: 'gloves', intro: 'Find your cardboard gloves!', cheer: 'The castle is yours!', won: 'The castle is yours, and so are the cardboard gloves. That makes three of five cardboard armor pieces, and they add a heart.' };
  const put = (t, x, y, o) => L.spawns.push({ t, x, y, id: t + x + '_' + y, ...o });
  const scraps = (x, y, n, arc = 0) => { for (let i = 0; i < n; i++) put('scrap', x + i, y - (arc ? Math.sin((i + .5) / n * Math.PI) * arc : 0)); };
  const crate = (x, y, loot = 'scrap') => { map[y][x] = 3; L.loot[x + ',' + y] = loot; };
  const sign = (x, y, text, touch) => L.signs.push({ x, y, text, touch });

  // 1. Over the drawbridge and through the gate
  ground(0, 14, 11); plank(15, 20, 11); ground(21, 40, 11); crate(8, 8); crate(9, 8, 'heart'); crate(10, 8); scraps(15, 9, 6, 1); put('crook', 12, 11);
  L.halls.push([24, 60, 1]); block(24, 25, 1, 6); L.torches.push([28, 7], [36, 7], [47, 6], [56, 7]); L.banners.push([33, 3], [41, 3], [49, 3]);
  sign(27, 11, 'Guards carry a shield. Your first hit knocks it away.'); put('guard', 35, 11); plank(30, 33, 8); scraps(30, 7, 4); put('crook', 39, 11);
  // 2. Spikes
  ground(41, 48, 10); sign(41, 10, 'Jump over the spikes!'); L.spikes.push([44, 10, 2], [52, 11, 3]); ground(49, 60, 11); crate(47, 7, 'heart'); crate(48, 7); scraps(52, 8, 3, 1); put('robot', 58, 11);
  // 3. Moving platforms over the moat
  L.movers.push([63, 10, 67, 10, 4, 260]); scraps(63, 8, 6, 1); put('drone', 66, 3); ground(72, 88, 10); L.checkpoints.push([73, 10]); put('guard', 79, 10); crate(76, 7); crate(77, 7); put('crook', 84, 10); sign(86, 10, 'This platform goes up. Hop on!');
  // 4. Up to the wall
  L.movers.push([89, 10, 89, 5, 3, 240]); ground(92, 104, 5); scraps(93, 4, 4); put('crook', 97, 5); put('launcher', 103, 5); put('heart', 101, 5); L.fences.push([93, 5, 3]);
  // 5. The hall of maces
  ground(105, 130, 11); L.checkpoints.push([106, 11]); L.halls.push([105, 130, 1]); sign(108, 11, 'Wait for the swing, then run.'); L.torches.push([107, 7], [115, 7], [121, 7], [128, 7]); L.banners.push([114, 2], [122, 2]);
  for (const [i, x] of [112, 118, 124].entries()) { block(x - 1, x + 1, 1); L.maces.push([x, 2, 118, i * 2]); } scraps(114, 10, 3); scraps(120, 10, 3); put('heart', 129, 11); put('guard', 128, 11);
  // 6. Across the big moat
  L.movers.push([133, 10, 136, 10, 4, 240], [144, 9, 144, 5, 3, 260]); plank(140, 142, 9); scraps(132, 8, 5, 1); scraps(140, 8, 3); put('drone', 141, 3); scraps(145, 4, 1); ground(149, 183, 10);
  // 7. The long gallery
  L.checkpoints.push([150, 10]); put('maskHat', 152, 10); put('toy', 153, 10); L.halls.push([155, 183, 1]); block(155, 156, 1, 5); L.torches.push([159, 6], [167, 6], [175, 6], [181, 6]); L.banners.push([164, 2], [172, 2], [180, 2]);
  put('guard', 159, 10); plank(160, 163, 7); scraps(160, 6, 4); put('crook', 163, 10); L.spikes.push([166, 10, 2]); put('robot', 170, 10); crate(172, 7, 'heart'); crate(173, 7, 'toy'); L.spikes.push([175, 10, 2]); put('crook', 179, 10); put('guard', 182, 10);
  // 8. The high tower
  L.movers.push([184, 10, 184, 4, 3, 300]); ground(187, 202, 4); put('guard', 192, 4); put('crook', 197, 4); put('launcher', 201, 4); scraps(188, 3, 4); put('drone', 198, 1); ground(203, 235, 11);
  // 9. Sir Clank
  L.checkpoints.push([204, 11]); put('heart', 206, 11); put('heart', 207, 11); sign(208, 11, 'Sir Clank has your gloves! Jump over his charge. When he hits the wall, hit him.'); L.halls.push([210, 235, 1]); L.torches.push([213, 7], [222, 6], [231, 7]); L.banners.push([219, 2], [227, 2]);
  plank(216, 219, 7); plank(227, 230, 7); L.arena = { kind: 'clank', name: 'Sir Clank', x: 211, trigger: 216, boss: [229, 11], prize: [223, 11] };

  L.trees.push([1, 11, 20], [6, 11, 15], [21, 11, 12]); L.fences.push([3, 11, 3]);
  return L;
})());
