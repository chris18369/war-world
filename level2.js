// Level Two: the same meadow after the storm hits. Laid out like level1.js, in tiles (16 px).
// Extra things a storm level can hold:
//   lifts: [x, y, height] little whirlwinds that carry the hero up.   chase: [from, to] where the tornado hunts him.
LEVELS.push((() => {
  const w = 233, h = 14, map = Array.from({ length: h }, () => new Uint8Array(w));
  const ground = (a, b, top) => { for (let x = a; x <= b; x++) for (let y = top; y < h; y++) map[y][x] = 1; };
  const plank = (a, b, y) => { for (let x = a; x <= b; x++) map[y][x] = 2; };
  const L = { name: 'The Storm', storm: true, w, h, map, start: [2, 11], spawns: [], signs: [], grass: [], trees: [], fences: [], loot: {}, checkpoints: [], lifts: [],
    armor: 'chest', intro: 'Find your cardboard chest plate!', cheer: 'The storm is over!', won: 'The storm is over and the cardboard chest plate is yours. That makes two of five cardboard armor pieces, and it adds a heart.' };
  const put = (t, x, y, o) => L.spawns.push({ t, x, y, id: t + x + '_' + y, ...o });
  const scraps = (x, y, n, arc = 0) => { for (let i = 0; i < n; i++) put('scrap', x + i, y - (arc ? Math.sin((i + .5) / n * Math.PI) * arc : 0)); };
  const crate = (x, y, loot = 'scrap') => { map[y][x] = 3; L.loot[x + ',' + y] = loot; };
  const sign = (x, y, text, touch) => L.signs.push({ x, y, text, touch });

  // 1. The same garden as Level One, now in the wind
  ground(0, 16, 11); ground(17, 20, 10); ground(21, 30, 11);
  sign(4, 11, 'A storm is here! Wind pushes you around. Press 5 to crouch and it can\'t move you.', 'A storm is here! Hold Sneak and the wind can\'t move you.');
  crate(9, 8); crate(10, 8, 'heart'); crate(11, 8); scraps(6, 10, 3); scraps(17, 8, 4, 1); put('crook', 26, 11); scraps(31, 9, 3, 1.5);
  // 2. Lightning, just for show
  ground(34, 50, 11); sign(35, 11, 'Lightning is loud, but it can\'t hurt you.'); plank(39, 42, 8); scraps(39, 7, 4); put('crook', 41, 11); put('robot', 47, 11); put('drone', 44, 4); crate(45, 8); crate(46, 8, 'heart'); scraps(51, 8, 3, 1.5);
  // 3. Crooks on umbrellas
  ground(54, 70, 10); L.checkpoints.push([55, 10]); L.grass.push([57, 10, 4]); put('glider', 62, 5); put('crook', 65, 10); put('robot', 69, 10); plank(63, 66, 7); scraps(63, 6, 4); put('robotBox', 58, 10);
  // 4. Whirlwind up to the hill
  ground(71, 78, 11); sign(73, 11, 'Stand in a little whirlwind and it lifts you up.'); L.lifts.push([77, 11, 8]); scraps(77, 8, 1); scraps(77, 6, 1); scraps(77, 4, 1);
  ground(79, 90, 5); put('crook', 83, 5); put('launcher', 89, 5); put('heart', 86, 5); put('robot', 94, 8); scraps(80, 4, 3); ground(91, 96, 8); scraps(91, 6, 5, 1);
  // 5. The tornado
  ground(97, 112, 11); L.checkpoints.push([98, 11]); sign(101, 11, 'A tornado is coming. Run!'); L.chase = [106, 160];
  scraps(108, 10, 4); scraps(113, 9, 3, 1.5); ground(116, 124, 10); scraps(117, 9, 4); put('crook', 122, 10); ground(125, 127, 8); scraps(125, 7, 3); ground(128, 136, 11); put('heart', 130, 11); scraps(132, 10, 4);
  plank(138, 139, 10); ground(141, 147, 10); scraps(141, 9, 5); plank(149, 150, 9); scraps(149, 8, 2); plank(152, 153, 9); scraps(152, 8, 2); ground(155, 180, 11); scraps(156, 10, 3); put('crook', 158, 11);
  // 6. Crook country
  L.checkpoints.push([161, 11]); put('maskHat', 163, 11); put('toy', 164, 11); L.grass.push([166, 11, 5]); put('crook', 168, 11); put('glider', 171, 5); put('crook', 174, 11); put('robot', 172, 11); put('robot', 178, 11); plank(170, 173, 8); scraps(170, 7, 4); crate(176, 8, 'heart'); crate(177, 8, 'toy');
  // 7. Whirlwind over the water, and the last hill
  L.lifts.push([183, 13, 9]); scraps(183, 9, 1); scraps(183, 7, 1); scraps(183, 5, 1); put('glider', 189, 2);
  ground(186, 198, 7); put('robot', 191, 7); put('crook', 194, 7); put('drone', 193, 2); put('launcher', 197, 7); scraps(187, 6, 4); ground(199, 232, 11);
  // 8. Captain Cyclone
  L.checkpoints.push([201, 11]); put('heart', 203, 11); put('heart', 204, 11); sign(205, 11, 'Captain Cyclone made this storm! Jump over his spin. He gets dizzy after it, so hit him then.');
  plank(214, 217, 7); plank(224, 227, 7); L.arena = { kind: 'cyclone', name: 'Captain Cyclone', x: 208, trigger: 213, boss: [226, 11], prize: [220, 11] };

  L.trees.push([1, 11, 20], [13, 11, 17], [23, 11, 16], [37, 11, 22], [49, 11, 15], [60, 10, 18], [75, 11, 20], [88, 5, 16], [99, 11, 21], [110, 11, 17], [120, 10, 19], [134, 11, 20], [144, 10, 15], [159, 11, 22], [172, 11, 16], [190, 7, 18], [202, 11, 19], [212, 11, 17], [231, 11, 22]);
  L.fences.push([6, 11, 2], [9, 11, 1], [34, 11, 2], [56, 10, 2], [103, 11, 3], [157, 11, 2], [187, 7, 3], [209, 11, 2], [221, 11, 2]);
  return L;
})());
