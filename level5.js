// Level Five: space. Laid out like the other levels, in tiles (16 px). The hero jumps higher and falls slower here, and pits are empty space.
// Extra things a level can hold:
//   grav: how strongly the hero falls (1 is normal).   lasers: [x, top, bottom, steps, offset] gates that blink on and off.   rocket: [x, y].
LEVELS.push((() => {
  const w = 236, h = 14, map = Array.from({ length: h }, () => new Uint8Array(w));
  const ground = (a, b, top) => { for (let x = a; x <= b; x++) for (let y = top; y < h; y++) map[y][x] = 1; };
  const plank = (a, b, y) => { for (let x = a; x <= b; x++) map[y][x] = 2; };
  const L = { name: 'Space', theme: 'space', dart: 'meteor', grav: .6, w, h, map, start: [6, 11], spawns: [], signs: [], grass: [], trees: [], fences: [], loot: {}, checkpoints: [], movers: [], spikes: [], halls: [], lifts: [], lasers: [], rocket: [2, 11],
    armor: 'shield', intro: 'Find your cardboard shield!', cheer: 'You did it!', won: 'The cardboard shield is yours, and that is the whole set: helmet, chest plate, gloves, boots and shield. The kid who wanted to be a knight is one.' };
  const put = (t, x, y, o) => L.spawns.push({ t, x, y, id: t + x + '_' + y, ...o });
  const scraps = (x, y, n, arc = 0) => { for (let i = 0; i < n; i++) put('scrap', x + i, y - (arc ? Math.sin((i + .5) / n * Math.PI) * arc : 0)); };
  const crate = (x, y, loot = 'scrap') => { map[y][x] = 3; L.loot[x + ',' + y] = loot; };
  const sign = (x, y, text, touch) => L.signs.push({ x, y, text, touch });

  // 1. The landing
  ground(0, 20, 11); sign(8, 11, 'Space! You jump higher and fall slower here.'); crate(11, 7); crate(12, 7, 'heart'); crate(13, 7); put('crook', 17, 11); plank(23, 25, 9); scraps(23, 7, 3);
  // 2. Saucers
  ground(28, 46, 11); sign(29, 11, 'Saucers drop bombs. Keep moving!'); put('saucer', 36, 4); put('crook', 40, 11); put('robot', 44, 11); plank(32, 35, 7); scraps(32, 6, 4);
  // 3. Floating rocks
  L.movers.push([49, 10, 52, 9, 4, 260], [61, 9, 63, 10, 4, 260]); plank(57, 59, 8); scraps(49, 7, 4, 1); scraps(57, 6, 3); scraps(62, 7, 4, 1); put('drone', 58, 2); ground(69, 88, 10); L.checkpoints.push([70, 10]);
  put('guard', 76, 10); crate(78, 6); crate(79, 6, 'heart'); crate(80, 6); put('bomber', 82, 10); put('robot', 86, 10);
  // 4. The crater edge
  ground(89, 95, 7); put('crook', 93, 7); scraps(90, 5, 4, 1); ground(96, 105, 4); put('launcher', 104, 4); put('heart', 100, 4); put('saucer', 98, 1);
  // 5. The space station: laser gates
  ground(106, 150, 11); L.checkpoints.push([107, 11]); L.halls.push([109, 150, 1]); put('maskHat', 110, 11); put('toy', 111, 11); sign(112, 11, 'Laser gates blink on and off. Go when they are off.');
  L.lasers.push([116, 2, 11, 160, 0], [123, 2, 11, 160, 50], [130, 2, 11, 140, 0], [133, 2, 11, 140, 70]); put('guard', 120, 11); put('crook', 127, 11); scraps(117, 10, 4); scraps(124, 10, 4); plank(137, 140, 7); scraps(137, 6, 4); put('robot', 139, 11); put('bomber', 144, 11); put('heart', 148, 11);
  // 6. Deep space
  L.movers.push([153, 10, 153, 6, 4, 260], [165, 8, 168, 9, 4, 260]); plank(159, 162, 7); scraps(159, 5, 4); put('saucer', 161, 2); ground(175, 192, 10); L.checkpoints.push([176, 10]);
  put('guard', 181, 10); L.spikes.push([184, 10, 2]); put('crook', 188, 10); put('robot', 191, 10); crate(186, 6, 'heart'); crate(187, 6, 'toy');
  L.lifts.push([195, 13, 11]); scraps(195, 9, 1); scraps(195, 7, 1); scraps(195, 5, 1); ground(198, 208, 5); put('crook', 202, 5); put('launcher', 207, 5); put('saucer', 204, 1); ground(209, 235, 11);
  // 7. The final boss
  L.checkpoints.push([209, 11]); put('heart', 210, 11); put('heart', 211, 11); put('heart', 212, 11); sign(213, 11, 'Pitch Black Robot hides two giant cannons! After he pounces, his spring gets tangled. Hit him then.'); L.halls.push([211, 235, 1]);
  plank(215, 217, 6); plank(229, 231, 6); L.arena = { kind: 'final', name: 'Pitch Black Robot', x: 211, trigger: 217, boss: [229, 11], prize: [223, 11] };
  return L;
})());
