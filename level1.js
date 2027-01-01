// Level One: the grassy place. Everything is placed in tiles (16 px). Row 0 is the top, row 13 the bottom.
// To add another level, copy this file, change the scenery and placements, and add it to LEVELS.
const LEVELS = window.LEVELS || (window.LEVELS = []);
LEVELS.push((() => {
  const w = 228, h = 14, map = Array.from({ length: h }, () => new Uint8Array(w));
  const ground = (a, b, top) => { for (let x = a; x <= b; x++) for (let y = top; y < h; y++) map[y][x] = 1; };
  const plank = (a, b, y) => { for (let x = a; x <= b; x++) map[y][x] = 2; };
  const L = { name: 'The Meadow', w, h, map, start: [2, 11], spawns: [], signs: [], grass: [], trees: [], fences: [], loot: {}, checkpoints: [], armor: 'helmet', intro: 'Find your cardboard helmet!', cheer: 'Your helmet!', won: 'The cardboard helmet is yours. It is the first of five cardboard armor pieces, and it adds a heart.' };
  const put = (t, x, y, o) => L.spawns.push({ t, x, y, id: t + x + '_' + y, ...o });
  const scraps = (x, y, n, arc = 0) => { for (let i = 0; i < n; i++) put('scrap', x + i, y - (arc ? Math.sin((i + .5) / n * Math.PI) * arc : 0)); };
  const crate = (x, y, loot = 'scrap') => { map[y][x] = 3; L.loot[x + ',' + y] = loot; };
  const sign = (x, y, text, touch) => L.signs.push({ x, y, text, touch });
  const must = { must: true };

  // 1. The garden: learn to walk and jump
  ground(0, 16, 11); ground(17, 20, 10); ground(21, 24, 11);
  sign(4, 11, 'Arrow keys move. Space jumps, hold it to go higher. 8 switches walk and run.', 'Arrows move. Hold Jump to go higher.');
  crate(9, 8); crate(10, 8, 'heart'); crate(11, 8); scraps(6, 10, 3); scraps(17, 8, 4, 1); put('heart', 22, 11); scraps(25, 9, 3, 1.5);
  // 2. First crooks and robots
  ground(28, 46, 11); sign(29, 11, '6 attacks, 1 changes weapon. Move the mouse to aim. Swing at a knife to knock it back.', 'Hit attacks, Swap changes weapon. Swing at a knife to knock it back.');
  put('crook', 36, 11); plank(38, 41, 8); scraps(38, 7, 4); put('robot', 44, 11); scraps(47, 9, 3, 1.5);
  // 3. Tall grass: sneak
  ground(50, 62, 10); sign(50, 10, '5 starts and stops sneaking. Sneak into tall grass and nobody sees you.', 'Hold Sneak. Crouch in tall grass and nobody sees you.');
  L.grass.push([52, 10, 5], [58, 10, 3]); put('robot', 57, 10); put('crook', 61, 10); crate(55, 7, 'heart'); crate(56, 7);
  // 4. Robot disguise and the launchers
  ground(63, 76, 11); L.checkpoints.push([64, 11]); put('robotBox', 67, 11, must); sign(68, 11, '7 wears a disguise. Robots ignore a robot, until you attack.', 'Disguise fools robots, until you attack.');
  put('robot', 71, 11); put('crook', 73, 11); put('robot', 75, 11); scraps(70, 10, 6); ground(77, 82, 9); put('launcher', 81, 9); plank(84, 85, 9); scraps(83, 7, 4, 1);
  // 5. Drones
  ground(87, 104, 11); put('sling', 90, 11, must); sign(91, 11, 'New weapon! Press 1 for the slingshot. Point the mouse up at the flying robots.', 'New weapon! Swap to the slingshot to hit robots up high.');
  L.checkpoints.push([88, 11]); put('heart', 89, 11); put('drone', 95, 5); put('drone', 102, 6); plank(93, 96, 8); plank(98, 101, 6); scraps(98, 5, 4); put('heart', 96, 8); put('crook', 100, 11);
  // 6. The stream
  plank(106, 107, 10); plank(109, 110, 9); plank(112, 113, 9); plank(115, 115, 10); scraps(106, 8, 2); scraps(109, 7, 2); scraps(112, 7, 2); put('drone', 111, 4);
  // 7. Spring boots and the tall hill
  ground(117, 125, 11); L.checkpoints.push([118, 11]); put('boots', 121, 11, must); sign(122, 11, 'Spring boots! Press Space again in the air.', 'Spring boots! Press Jump again in the air.');
  ground(126, 131, 7); scraps(126, 5, 6, 1); put('crook', 130, 7); ground(132, 150, 11); put('toy', 134, 11, must); sign(135, 11, '2 drops a wind-up mouse. Guards go and look at it.', 'Toy drops a wind-up mouse. Guards go and look.');
  // 8. Crook country
  put('robot', 137, 11); put('crook', 140, 11); put('maskHat', 142, 11, must); L.grass.push([144, 11, 6]); put('crook', 147, 11); put('robot', 149, 11); plank(153, 153, 10); scraps(151, 8, 5, 2);
  ground(156, 175, 10); L.checkpoints.push([157, 10]); put('crook', 161, 10); L.grass.push([163, 10, 4]); put('crook', 167, 10); crate(164, 7, 'toy'); crate(165, 7, 'heart');
  plank(158, 160, 7); plank(162, 163, 4); plank(166, 170, 4); scraps(166, 3, 5); put('heart', 162, 4); ground(173, 175, 8); put('launcher', 174, 8); put('drone', 170, 5); put('crook', 171, 10); scraps(176, 6, 3, 1);
  // 9. Last stretch
  ground(179, 198, 11); put('robot', 184, 11); put('drone', 188, 5); put('crook', 191, 11); put('crook', 196, 11); L.grass.push([186, 11, 4]); plank(181, 183, 8); scraps(181, 7, 3); crate(194, 8, 'heart'); crate(195, 8, 'toy');
  // 10. The Scrap Baron
  ground(199, 227, 11); L.checkpoints.push([200, 11]); sign(202, 11, 'The Scrap Baron has your helmet. Jump the low shots and duck the high ones.'); L.arena = { kind: 'baron', name: 'The Scrap Baron', x: 203, trigger: 208, boss: [221, 11], prize: [215, 11] };

  L.trees.push([1, 11, 20], [13, 11, 17], [31, 11, 22], [42, 11, 15], [60, 10, 18], [73, 11, 20], [88, 11, 16], [97, 11, 21], [119, 11, 19], [124, 11, 14], [137, 11, 22], [145, 11, 16], [159, 10, 18], [171, 10, 15], [180, 11, 19], [192, 11, 22], [204, 11, 17], [226, 11, 22]);
  L.fences.push([6, 11, 5], [33, 11, 4], [65, 11, 3], [127, 7, 4], [196, 11, 3], [217, 11, 6]);
  return L;
})());
