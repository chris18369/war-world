// War World: pixel art. Sprites are text; each letter is a colour. A dark outline is added automatically.
const ART = (() => {
  const INK = '#1d1630';
  const PAL = {
    h:'#7a4322', H:'#a9632f', s:'#f6c49a', e:'#1d1630', p:'#e58f7c', y:'#ffd23f', Y:'#e8a92c', b:'#3a5bd0', B:'#2a3f9c',
    g:'#7b3b2a', r:'#e63946', R:'#a81f3a', c:'#d9a55f', C:'#edc386', d:'#a8743a', t:'#e9e4d4', T:'#b9b2a4',
    m:'#8fa3b8', M:'#c9d7e3', n:'#5d6f88', k:'#1d1630', G:'#7dff6a', o:'#ff7a2f', O:'#ffd23f', v:'#3b4258', u:'#6c7690',
    j:'#3d2f5c', J:'#5b4788', w:'#ffffff', q:'#4cc9f0', x:'#c97f5c', a:'#3b3148', A:'#5d4f70', z:'#f0a03c', i:'#9c9ca6', I:'#c3c3cb', D:'#74747f'
  };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function spr(rows, outline = INK) {
    const w = Math.max(...rows.map(r => r.length)) + 2, h = rows.length + 2, c = mk(w, h), g = c.getContext('2d');
    const on = (x, y) => { const r = rows[y]; return r && r[x] && r[x] !== '.'; };
    for (let y = -1; y <= rows.length; y++) for (let x = -1; x < w - 1; x++) {
      if (on(x, y)) g.fillStyle = PAL[rows[y][x]];
      else if (outline && (on(x-1,y) || on(x+1,y) || on(x,y-1) || on(x,y+1))) g.fillStyle = outline;
      else continue;
      g.fillRect(x + 1, y + 1, 1, 1);
    }
    return variants(c);
  }
  function variants(c) {
    const f = mk(c.width, c.height), g = f.getContext('2d');
    g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0);
    const white = s => { const o = mk(s.width, s.height), q = o.getContext('2d'); q.drawImage(s, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff'; q.fillRect(0, 0, 99, 99); return o; };
    return { r: c, l: f, rw: white(c), lw: white(f), w: c.width - 2, h: c.height - 2 };
  }
  const S = {};
  // The hero, from the designer's drawing: jagged fringe, big smile, T-shirt, oversized boots.
  const head = ['....aaaaaa....','...aAAaaaaa...','..aAaaaaaaaa..','..aaasaasaaa..','..assssssssa..','..sssessssess.','..sssessssess.','..sssssssxsss.','...sssessses..','....sseeees...'];
  const torso = ['...yyyyyyyy...','..Yyyyyyyyyy..','.YyYyyyyyyYyy.','.ssYyyyyyyYss.','.ss.Yyyyyy.ss.','....Yyyyyy....'];
  const legs = {
    stand:['....bbbbbb....','....bb..bb....','...bbb..bbb...','...ggg..ggg...','...ggg..gggg..','..gggg..ggggg.'],
    run1: ['....bbbbbb....','...bbb..bbb...','..bbb....bbb..','.ggg......ggg.','.gg.......gggg','.g............'],
    run2: ['....bbbbbb....','....bbbbbb....','.....bbbb.....','..ggggbbb.....','..gg.ggg......','.....ggggg....'],
    run3: ['....bbbbbb....','....bbbbb.....','....bbbbb.....','....gggbbb....','....ggg.ggg...','...gggg.gggg..'],
    jump: ['....bbbbbbb...','...bbb..bbbb..','..bbb....ggg..','..ggg....gggg.','.ggg..........','.gg...........']
  };
  // Suits of armor recolour the shirt, trousers and boots. Order: light, shade, trousers, boots.
  const SUITS = { '': 'yYbg', _iron: '1234', _gold: '5678', _diamond: '90@#', _titanium: '$%&*', _ww2: '{}[]', _clown: '(),;' };
  Object.assign(PAL, { '{':'#8a8f5a', '}':'#5f6639', '[':'#757a48', ']':'#5a3a24', '(':'#ff8fc8', ')':'#d9569b', ',':'#4cc9f0', ';':'#e63946', 1:'#dfe5ec', 2:'#8c98a8', 3:'#7a8798', 4:'#4c5666', 5:'#ffe25c', 6:'#d9941f', 7:'#e0a52c', 8:'#8f5a14', 9:'#d9fbff', 0:'#58c9ea', '@':'#3fb0dc', '#':'#1f6fa8', $:'#b9a8f0', '%':'#5d4bb0', '&':'#4a3d86', '*':'#2a2354' });
  for (const n in SUITS) { const [y, Y, b, g] = SUITS[n], re = a => a.map(r => r.replace(/[yYbg]/g, c => ({ y, Y, b, g })[c]));
    for (const k in legs) S['kid_' + k + n] = spr([...head, ...re([...torso, ...legs[k]])]);
    S['kid_crouch' + n] = spr([...head, ...re(['.ssYyyyyyyyss.', '.ssbbbbbbbbss.', '..gggg..gggg..', '..gggg..ggggg.'])]);
    if (n) S['suit' + n] = spr(re(['yy......yy','yyy....yyY','yyyyyyyyyY','.yyybbyyY.','.yybbbbyY.','.yyybbyyY.','.yyyyyyyY.','..YYYYYY..'])); }
  // Shop outfits: what goes on over the recoloured clothes. All are 14 wide, so that they flip with the hero
  Object.assign(PAL, { '<':'#4f5632', '>':'#6b7344', '?':'#c9b98a', '!':'#9a8a5c', '^':'#f48fb1' });
  S.ww2Hat = spr(['....>>>>>>....','..>>>>>>>><<..','.>>>>>>>>>><<.','.>>>>>>>>>><<.','<<<<<<<<<<<<<<','..!........!..','..!........!..','..!........!..','...!......!...','....!!!!!!....'].map((r, i) => i > 4 ? r.replace(/!/g, (c, k) => i === 9 ? '.' : k < 7 ? '!' : '.') : r));
  S.ww2Kit = spr(['.!......!.','.!}....}!.','.!......!.','.!......!.','!!!!??!!!!','.??....??.'], null);
  S.clownHat = spr(['......;;......','.....;OO;.....','..rr.;;;;.,,..','.rrrr....,,,,.','rrrr......,,,,','zzz........GGG','zzz........GGG','.zz........GG.'], INK);
  S.clownNose = spr(['rr','rr'], null);
  S.clownKit = spr(['w.ww.ww.ww','.wwwwwwww.','..w..O....','.....,..O.','..O.....,.','...,..O...'], null);
  S.catEars = spr(['..a.......a...','.aaa.....aaa..','.a^aa...aa^a..','.a^^aaaaa^^a..']);
  S.medal = spr(['rrr.rrr','.rrrrr.','..YYY..','.YwYYO.','YwYYYOO','YYYYYOO','.YYYOO.','..OOO..']);
  S.coin = spr(['.YOO.','YOwOO','YOOOO','YOOOO','.YOO.']); S.coin2 = spr(['.O.','YwO','YOO','YOO','.O.']);
  S.helmet = spr(['.....rrrr.....','....rrRcccc...','...cCCccccc...','..cCCccccccc..','..cCcccccccd..','..tttttttttt..','..cckkkkkkkkk.','..cckkGkkkGkk.','..cccccccccd..','...ccdcdcdc...','....cccccc....']);
  S.maskHat = spr(['..............','..............','..............','..............','.kkkkkkkkkkkk.','.kkkkwkkkkwkk.','..kkkkk.kkkkk.']);
  S.robotBox = spr(['.......rr.......','.......rr.......','.......v........','.CCCCCCCCCCCCCC.','.CccccccccccccdC','.CckkkkcckkkkcdC','.CckwwkcckwwkcdC','.CckwwkcckwwkcdC','.CckkkkcckkkkcdC','.CccccccccccccdC','.CckkkkkkkkkkcdC','.CckwkwkwkwkwcdC','.CckkkkkkkkkkcdC','.CcctttttttcccdC','.CccccccccccccdC','.CddddddddddddCC']);
  // The robot, from the designer's drawing: lopsided grey box, red ball aerial, grid eyes and mouth, red thruster.
  const rb = ['.......rrr......','......rprrr.....','......rrrrR.....','.......rRR......','........k.......','........kIIIII..','..IIIIIIIiiiiii.','..IikkkiiikkkiD.','..IkwkwkikwkwkD.','..IkkkkkikkkkkD.','..IkwkwkikwkwkD.','..IikkkiiikkkiD.','.IiiiiiiiiiiiiD.','.IikkkkkkkkkiiD.','.IikwwkwwkwkiiD.','.IikkkkkkkkkiiD.','.IikwwkwwkwkiiD.','.IikkkkkkkkkiiD.','.IiiiiiiiiiDDD..','.....IiiiD......','.....rrrrR......','.....rrrrR......'];
  S.robot1 = spr([...rb, '.....krrkk......','......k.k.......']); S.robot2 = spr([...rb, '.....rkrkr......','.....k.k.k......','......o.o.......']);
  // The crook, from the designer's drawing: spiky hair, black mask, striped suit, big black shoes.
  const ch = ['..k.k.k.k.k...','..kzkzkzkzkz..','...zzzzzzzzz..','..zzzkzzzkzz..','..zzzzkzkzzz..','.kkkkkkkkkkkk.','.kkkkwkkkwkkk.','.zzzkkkzkkkzz.','..zzzzzzzxxz..','..zzzzkkkkzz..','...zzkzzzzk...','..wwwwwwwwww..','.kkkkkkkkkkkk.','.wwwwwwwwwwww.','.zzkkkkkkkkzz.','.zzwwwwwwwwzz.','...kkkkkkkk...','...wwwwwwww...'];
  S.crook1 = spr([...ch,'...kkk..kkk...','...www..www...','...kkk..kkk...','.kkkkk..kkkkk.','.kkkkk..kkkkkk']);
  S.crook2 = spr([...ch,'...kkk..kkk...','..www....www..','.kkk......kkk.','kkkk.....kkkkk','kk.......kkkkk']);
  S.crook3 = spr([...ch,'...kkkkkk.....','....wwwww.....','..kkkkkkk.....','..kk.kkkkk....','.....kkkkkk...']);
  S.launcher = spr(['..........mmm...','.....mmmmmmmnnkk','....mMMMMMMmnnkk','...mMMkkkMMmnnkk','...mMkoOokMmnnkk','...mMkOwOkMmnnkk','...mMkoOokMmnnkk','...mMMkkkMMmn...','...nmmmmmmmnn...','....nnnnnnnn....','...vv..vv..vv...','..vv...vv...vv..','.vvv..vvvv..vvv.']);
  S.boss = spr([
    '............k.k.k.k.k.............','............zzzzzzzzzz............','...........zzzkzzzkzzzz...........','...........zzzzkzkzzzzz...........',
    '..........kkkkkkkkkkkkkk..........','..........kkkkkwkkkwkkkk..........','...........zzkkkzkkkzzz...........','...........zzzzkkkkzzzz...........',
    '....mmmmmmmmmmmmmmmmmmmmmmmmmm....','...mMMMMMMMMMMMMMMMMMMMMMMMMmmn...','...mMMMMMMMMMMMMMMMMMMMMMMMMmmn...','...mMMkkkkkkkkkkkkkkkkkkkkkkmmn...',
    '...mMMkkooookkkkkkkkkkooookkmmn...','...mMMkkoOOokkkkkkkkkkoOOokkmmn...','...mMMkkooookkkkkkkkkkooookkmmn...','.vvmMMkkkkkkkkkkkkkkkkkkkkkkmmnvv.',
    'vuvmMMmmmmmmmmmmmmmmmmmmmmmmmmnvuv','vuvmMMkwkwkwkwkwkwkwkwkwkwkmmmnvuv','vuvmMMwkwkwkwkwkwkwkwkwkwkwmmmnvuv','.vvmmmmmmmmmmmmmmmmmmmmmmmmmmnnvv.',
    '.vv.nnnnnnnnnnnnnnnnnnnnnnnnnn.vv.','ooo..mMMmmcccccccccccccmmmmn..ooo.','oOo..mMMmmcCCCCrrCCCCcdmmmmn..oOo.','ooo..mMMmmcCCCrrrrCCCcdmmmmn..ooo.',
    '.....mMMmmcCCCCrrCCCCcdmmmmn......','.....mmmmmcccccccccccddmmmnn......','......nnnnnnnnnnnnnnnnnnnnn.......','......vvvvv..........vvvvv........',
    '......vuuvv..........vuuvv........','......vuuvv..........vuuvv........','....mmmmmmmmm......mmmmmmmmm......','...mMMMMMMMmmn....mMMMMMMMmmn.....','...nnnnnnnnnnn....nnnnnnnnnnn.....']);
  S.sword = spr(['....d...........','dddcCCCCCCCCCCC.','dddccccccccccccc','....d...........']);
  S.swordUp = spr(['..C.','.Cc.','.Cc.','.Cc.','.Cc.','.Cc.','.Cc.','.Cc.','.Cc.','.Cc.','dddd','.dd.','.dd.']);
  S.sling = spr(['d...d','dr.rd','.drd.','..d..','..d..','..d..']);
  S.boots = spr(['.rr...rr..','.rr...rr..','.rrr..rrr.','.rrrr.rrrr','.uuu..uuu.','..u....u..','.uuu..uuu.']);
  S.toy = spr(['..oo...oo.','..oomm.oo.','.mMMmmmm..','mMMmmmmkm.','mmmmmmmmmo','.kk...kk..']); S.toy2 = spr(['..oo...oo.','..oomm.oo.','.mMMmmmm..','mMMmmmmkm.','mmmmmmmmmo','..kk.kk...']);
  S.heart = spr(['.rr..rr.','rwrrrrrr','rwrrrrrr','rrrrrrrR','.rrrrrR.','..rrrR..','...rR...']);
  S.heartOff = spr(['.jj..jj.','jjjjjjjj','jjjjjjjj','jjjjjjjj','.jjjjjj.','..jjjj..','...jj...']);
  S.scrap = spr(['.CCCCC.','CcccccC','CcdcdcC','CcccccC','.ddddd.']); S.scrap2 = spr(['..CC..','..Cc..','..Cc..','..Cc..','..dd..']);
  S.bolt = spr(['.kkkkkk.','kkrrrrkk','kkrpprkk','kkrrrrkk','.kkkkkk.'], '#ffe9a8');
  S.fist = spr(['.sss..','sssss.','sspsss','ssssss','.pppp.']); S.gun = spr(['vvvvvvvvvvv','vuuuuuuuuuO','vvvvvvvvvvv','.dddv.v....','.ddd.v.....','.ddd.......']);
  S.shotgun = spr(['.....vvvvvvvvvvvvv','....vuuuuuuuuuuuuO','dddvvvvvvvvvvvvvvv','dddd.v.dDDDd......','ddd....dddd.......','dd................']); S.buck = spr(['OO','OO']);
  S.mg = spr(['.......uu...........','vvvvvvvvvvvvvv......','vuuuuuuuuuuuuvvvvvvv','vvvvvvvvvvvvvvuuuuuO','dd.dv..rRr..vvvvvvvv','d..dd..rRr..........','...dd..rRr..........']); S.round = spr(['OOww']);
  S.shot = spr(['OOOOww','oOOwww','OOOOww']);
  S.dart = spr(['rr..........','.rrwwwwww...','..Owwwwwwwoo','.rrTTTTTT...','rr..........']);
  S.knife = spr(['....tttttt.','gggdttttttt','....TTTTTT.'], '#fff'); S.knife2 = spr(['.tt.','ttTt','ttTt','ttTt','ttTt','ttTt','.dd.','.gg.','.gg.','.gg.'], '#fff');
  S.ball = spr(['..ooo..','.oOOoo.','oOwOooo','oOOoooR','ooooooR','.ooooR.','..RRR..']);
  S.wave = spr(['..O...','.OwO..','.OwOo.','OwwOo.','OwwwOo']);
  S.pellet = spr(['.qq.','qwwq','qwwq','.qq.']);
  // Armour set for the whole adventure; only the helmet is found in Level One.
  S.a_helmet = S.helmet;
  S.a_chest = spr(['cc......cc','cCc....ccd','cCCccccccd','.cCcrrccd.','.cCcrrccd.','.cCcccccd.','.cccccccd.','..dddddd..']);
  S.a_gloves = spr(['.cc.....cc','cCcc..cCcc','cCcc..cCcc','cccc..cccc','.dd....dd.','tttt..tttt','cccc..cccc','cccc..cccc']);
  S.a_boots = spr(['.ccc..ccc.','.cCc..cCc.','.cCc..cCc.','.ttt..ttt.','.cCcc.cCcc','.cccccccccc'.slice(0,10),'.dddd.dddd']);
  S.a_shield = spr(['cccccccccc','cCCCrrCCcd','cCCCrrCCcd','crrrrrrrrd','cCCCrrCCcd','.cCCrrCcd.','..cCrrcd..','...cccd...']);

  // ---- Level Two ----
  S.chest = spr(['cCCccccc','cCcrrccd','cCcrrccd','cCcccccd','.dddddd.']); // worn over the shirt
  S.umbrella = spr(['........j.......','.....jjJJJj.....','...jjJJjJJJjj...','..jJJJjjJJJJjj..','.jJJJJjjJJJJJjj.','jj..jj.jj..jj.jj','.......k........','.......k........','.......k........','.......k........']);
  S.branch = spr(['....gg......g.','.gg..gg....gg.','hhhhhhhhhhhhhh','.hHHHhhHHHhhh.','...gg....gg...','..gg......g...']);
  S.plank = spr(['cccccccccccc','CCcCCCCcCCCC','cdccccccdccc','dddddddddddd']); S.plank2 = spr(['Ccdc','Cccd','Cdcd','Cccd','Cccd','Ccdd','Cccd','Cdcd','Cccd','Cccd','Ccdd','cddd']);
  { // Captain Cyclone: a boxy robot in a captain's hat, with a big fan in his chest. His whirlwind is drawn by the game.
    const make = fan => { const c = mk(36, 40), g = c.getContext('2d'), b = (k, ...a) => { g.fillStyle = k; g.fillRect(...a); };
      b(PAL.j, 9, 1, 18, 5); b(PAL.J, 10, 1, 16, 2); b('#ffd23f', 16, 2, 4, 3); b(INK, 6, 6, 24, 2); b(PAL.J, 7, 6, 22, 1); // hat
      b(PAL.m, 8, 8, 20, 10); b(PAL.M, 8, 8, 20, 2); b(PAL.M, 8, 8, 2, 10); b(PAL.n, 26, 9, 2, 9); b(INK, 10, 10, 7, 5); b(INK, 19, 10, 7, 5); b('#7df3ff', 13, 11, 3, 3); b('#7df3ff', 22, 11, 3, 3); b('#fff', 15, 11, 1, 1); b('#fff', 24, 11, 1, 1); b(INK, 11, 16, 14, 1); for (let i = 0; i < 7; i++) b('#e9e4d4', 11 + i * 2, 16, 1, 1); // face
      b(PAL.n, 5, 18, 26, 17); b(PAL.m, 6, 18, 24, 15); b(PAL.M, 6, 18, 24, 2); b(INK, 11, 20, 14, 13); b(PAL.v, 12, 21, 12, 11); g.fillStyle = '#ffd23f'; // chest and fan
      for (let i = -5; i < 6; i++) { const [x, y] = fan ? [i, 0] : [0, i], [u, v] = fan ? [0, i] : [i, 0]; g.fillStyle = Math.abs(i) > 3 ? '#d9941f' : '#ffe25c'; if (fan) { g.fillRect(17 + Math.round(i * .7), 26 + Math.round(i * .7), 2, 2); g.fillRect(17 + Math.round(i * .7), 26 - Math.round(i * .7), 2, 2); } else { g.fillRect(17 + x, 26 + y, 2, 2); g.fillRect(17 + u, 26 + v, 2, 2); } } b(INK, 17, 26, 2, 2);
      b(PAL.v, 1, 20, 4, 9); b(PAL.v, 31, 20, 4, 9); b(PAL.r, 1, 28, 4, 5); b(PAL.r, 31, 28, 4, 5); b(PAL.R, 1, 31, 4, 2); b(PAL.R, 31, 31, 4, 2); b(PAL.v, 9, 35, 18, 3); b(PAL.u, 9, 35, 18, 1);
      const im = g.getImageData(0, 0, 36, 40).data, on = (x, y) => x >= 0 && y >= 0 && x < 36 && y < 40 && im[(y * 36 + x) * 4 + 3]; g.fillStyle = INK; for (let y = 0; y < 40; y++) for (let x = 0; x < 36; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) g.fillRect(x, y, 1, 1);
      return variants(c); };
    S.cyclone1 = make(0); S.cyclone2 = make(1);
  }
  // ---- Level Three ----
  // draw a sprite with rectangles; the dark outline is added around it
  const built = (w, h, draw) => { const c = mk(w, h), g = c.getContext('2d'); draw((k, ...a) => { g.fillStyle = PAL[k] || k; g.fillRect(...a); });
    const im = g.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && im[(y * w + x) * 4 + 3]; g.fillStyle = INK; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) g.fillRect(x, y, 1, 1); return variants(c); };
  S.arrow = spr(['rr.........M..','.rrddddddddMMM','rr.........M..']);
  S.spear = spr(['............MM..','hhhhhhhhhhhhMwMM','............MM..']);
  S.slash = spr(['qq....','.wqq..','..wwq.','...wwq','...wwq','..wwq.','.wqq..','qq....']);
  S.ballMace = spr(['....kk....','..vvuuvv..','.vuuwuuvv.','.vuwuuuvv.','kvuuuuvvvk','kvuuuvvvvk','.vvuvvvvv.','.vvvvvvvv.','..vvvvvv..','....kk....']);
  // the castle guard: a walking tin robot with a plume, a grid visor and a big shield
  const guard = step => built(18, 26, b => { b('r', 7, 1, 3, 2); b('r', 5, 2, 3, 3); b('R', 5, 4, 2, 2); b('i', 4, 4, 10, 8); b('I', 4, 4, 10, 2); b('D', 12, 6, 2, 6); b('k', 6, 7, 8, 3); b('w', 8, 8, 1, 1); b('w', 11, 8, 1, 1); b('D', 6, 10, 7, 1);
    b('i', 3, 12, 12, 7); b('I', 3, 12, 3, 5); b('D', 12, 12, 3, 7); b('r', 7, 13, 4, 5); b('#ffd23f', 8, 14, 2, 3); const [a, c] = step ? [3, 11] : [5, 9]; b('D', a, 19, 3, 4); b('D', c, 19, 3, 4); b('v', a - 1, 22, 5, 3); b('v', c, 22, 5, 3); });
  S.guard1 = guard(0); S.guard2 = guard(1);
  S.shield = built(9, 16, b => { b('m', 1, 1, 7, 10); b('m', 2, 11, 5, 2); b('m', 3, 13, 3, 1); b('M', 1, 1, 7, 2); b('M', 1, 1, 2, 9); b('r', 4, 3, 1, 9); b('r', 2, 6, 5, 1); });
  // Sir Clank: a huge tin knight
  const clank = step => built(42, 46, b => { b('r', 15, 1, 8, 3); b('r', 11, 2, 7, 5); b('R', 9, 5, 5, 6); b('m', 13, 5, 16, 14); b('M', 13, 5, 16, 3); b('M', 13, 5, 3, 13); b('n', 26, 7, 3, 12); b('k', 17, 10, 12, 4); b('#ff4d5e', 19, 11, 3, 2); b('#ff4d5e', 25, 11, 3, 2); for (let i = 0; i < 4; i++) b('k', 18 + i * 3, 16, 1, 2);
    b('#ffd23f', 12, 19, 18, 2); b('m', 10, 21, 22, 14); b('M', 10, 21, 5, 11); b('n', 28, 21, 4, 14); b('j', 15, 22, 13, 12); b('J', 15, 22, 13, 2); b('#ffd23f', 19, 25, 5, 5); b('#d9941f', 21, 25, 1, 8); b('n', 5, 20, 7, 7); b('M', 5, 20, 7, 2); b('n', 30, 20, 7, 7); b('M', 30, 20, 7, 2); b('m', 6, 27, 4, 7); b('m', 32, 27, 4, 7); b('v', 5, 33, 6, 4); b('v', 32, 33, 6, 4);
    const [a, c] = step ? [9, 24] : [12, 22]; b('n', a, 35, 7, 6); b('n', c, 35, 7, 6); b('v', a - 2, 40, 11, 5); b('v', c - 1, 40, 11, 5); b('u', a - 2, 40, 11, 1); b('u', c - 1, 40, 11, 1); });
  S.clank1 = clank(0); S.clank2 = clank(1);
  S.bigSword = built(34, 9, b => { b('d', 1, 3, 6, 3); b('#ffd23f', 7, 1, 3, 7); b('M', 10, 2, 20, 5); b('w', 10, 2, 20, 2); b('m', 10, 6, 20, 1); b('M', 30, 3, 2, 3); });
  S.glove = spr(['CcC','ccd','tTt']); // worn on the hero's hands
  // ---- Level Four ----
  for (const k of Object.keys(S)) if (k.startsWith('kid_')) { const [, pose, suit] = k.match(/^kid_([a-z0-9]+?)(_.*)?$/), [y, Y, b] = SUITS[suit || '']; // the same hero in cardboard boots
    const re = a => a.map(r => r.replace(/[yYbg]/g, q => ({ y, Y, b, g: 'c' })[q])); S[k + '_cb'] = spr([...head, ...(pose === 'crouch' ? re(['.ssYyyyyyyyss.', '.ssbbbbbbbbss.', '..gggg..gggg..', '..gggg..ggggg.']) : re([...torso, ...legs[pose]]))]); }
  const hat = ['.....oooooo...','...ooOOOOooo..','..oooooooooooo'], bm = [...hat, ...ch.slice(3)];
  S.bomber1 = spr([...bm,'...kkk..kkk...','...www..www...','...kkk..kkk...','.kkkkk..kkkkk.','.kkkkk..kkkkkk']); S.bomber2 = spr([...bm,'...kkkkkk.....','....wwwww.....','..kkkkkkk.....','..kk.kkkkk....','.....kkkkkk...']);
  S.bomb = spr(['......Ow','.....o..','..vvvv..','.vuuvvv.','vuwuvvvv','vuuvvvvv','vvvvvvvv','.vvvvvv.','..vvvv..']);
  S.fire = spr(['..ooo....','.oOOooo..','oOwwOOooo','oOwwOOoo.','.oOOooo..','..ooo....'], '#a81f3a'); S.fireball = spr(['...oooo...','..ooOOoo..','.ooOOOOoo.','ooOOwwOOoo','oOOwwwwOOo','oOOwwwwOOo','ooOOwwOOoo','.ooOOOOoo.','..ooOOoo..','...oooo...'], '#a81f3a');
  S.raft = built(64, 13, b => { b('#5a3a42', 1, 1, 62, 8); b('#8a5a5c', 1, 1, 62, 3); b('#c98a6a', 2, 1, 60, 1); b('#5a3a42', 5, 9, 52, 2); b('#ff7a2f', 8, 10, 46, 1); for (const x of [12, 29, 47]) { b('#ff7a2f', x, 4, 2, 4); b('#ffe25c', x, 5, 1, 2); } });
  const furnace = (step, hot) => built(44, 48, b => { const M = hot ? '#ff9a5c' : '#7d5a62', D = hot ? '#d9543a' : '#4f3640', Lt = hot ? '#ffd0a0' : '#ab8288'; b(D, 16, 1, 12, 5); b(M, 17, 1, 10, 2); b(M, 7, 6, 30, 32); b(Lt, 7, 6, 30, 3); b(Lt, 7, 6, 3, 30); b(D, 33, 9, 4, 29);
    b('k', 11, 11, 8, 6); b('k', 24, 11, 8, 6); b('#ffe25c', 14, 13, 4, 3); b('#ffe25c', 27, 13, 4, 3); b('k', 12, 10, 3, 1); b('k', 29, 10, 3, 1); b('k', 10, 20, 24, 15); b('#d9381e', 11, 24, 22, 10); b('#ff7a2f', 12, 27, 20, 7); b('#ffe25c', 15, 30, 14, 4); for (let i = 0; i < 5; i++) b('#3b2a32', 12 + i * 5, 20, 2, 15);
    for (const [x, y] of [[9, 8], [34, 8], [9, 35], [34, 35]]) b('#ffd23f', x, y, 1, 1); b(D, 1, 19, 6, 6); b(D, 37, 19, 6, 6); b('v', 1, 25, 6, 9); b('v', 37, 25, 6, 9); b('u', 1, 25, 2, 9); b('u', 37, 25, 2, 9); const [x, y] = step ? [9, 27] : [12, 24]; b(D, x, 38, 8, 5); b(D, y, 38, 8, 5); b('v', x - 2, 42, 12, 5); b('v', y - 2, 42, 12, 5); });
  S.furnace1 = furnace(0); S.furnace2 = furnace(1); S.furnace1hot = furnace(0, 1); S.furnace2hot = S.furnace1hot;
  // ---- Level Five ----
  { const c = mk(20, 20), g = c.getContext('2d'); for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) { const r = Math.hypot(x - 9.5, y - 9.5); if (r > 8 && r < 9.3) { g.fillStyle = '#c5f2ffcc'; g.fillRect(x, y, 1, 1); } else if (r <= 8) { g.fillStyle = '#9fe0ff22'; g.fillRect(x, y, 1, 1); } } g.fillStyle = '#fff'; g.fillRect(4, 5, 2, 3); g.fillRect(6, 3, 2, 2); S.bubble = variants(c); }
  S.meteor = spr(['oo..........','.ooo.iiii...','..OoiIIiii..','.oOoiIiDiii.','..OoiiiiDi..','.ooo.iiii...','oo..........']); S.eye = spr(['..rrrr..','.rrpprr.','rrpwwprr','rrpwwprr','.rrpprr.','..rrrr..'], '#fff'); S.dot = spr(['.RR.','RrrR','RrrR','.RR.'], '#ffe9a8');
  S.asteroid = built(64, 16, b => { b('#8782a8', 1, 1, 62, 7); b('#c9c6e0', 2, 1, 60, 2); b('#8782a8', 5, 8, 52, 3); b('#6a6590', 12, 11, 36, 3); b('#6a6590', 20, 5, 7, 3); b('#6a6590', 41, 6, 9, 3); b('#a8a3c6', 21, 7, 5, 1); });
  const saucer = f => built(32, 18, b => { b('#9fe0ff', 10, 1, 12, 7); b('#d9fbff', 11, 2, 3, 4); b('k', 13, 4, 2, 2); b('k', 17, 4, 2, 2); b('i', 5, 8, 22, 3); b('I', 2, 10, 28, 3); b('D', 5, 13, 22, 2); for (let i = 0; i < 5; i++) b((i + f) % 2 ? 'r' : '#ffd23f', 5 + i * 5, 11, 2, 2); b('v', 12, 15, 8, 2); });
  S.saucer1 = saucer(0); S.saucer2 = saucer(1);
  S.rocket = built(44, 66, b => { for (let i = 0; i < 16; i++) b('r', 22 - i * .75 | 0, 1 + i, Math.max(2, i * 1.5 | 0), 1); b('c', 10, 17, 24, 38); b('C', 10, 17, 6, 38); b('d', 30, 17, 4, 38); b('t', 10, 30, 24, 4); b('T', 30, 30, 4, 4); b('k', 16, 20, 12, 9); b('#9fe0ff', 17, 21, 10, 7); b('#fff', 18, 22, 3, 2); b('d', 13, 38, 18, 1); b('d', 13, 46, 18, 1); b('r', 3, 44, 7, 14); b('r', 34, 44, 7, 14); b('R', 3, 55, 7, 3); b('R', 34, 55, 7, 3); b('v', 15, 55, 14, 5); b('d', 20, 40, 4, 5); b('k', 6, 58, 2, 7); b('k', 36, 58, 2, 7); });
  // The final boss's head and hands, from the designer's drawing: a boxy grey head, two aerials, one round eye with a dark red pupil and one dark red mesh eye, no mouth
  const fhead = mad => built(38, 42, b => { for (const [x, y, s] of [[9, 8, 1], [27, 8, -1]]) { b('v', x, y, 2, 3); b('v', x - s, y - 2, 2, 3); b('r', x - s * 2 - 2, y - 7, 6, 6); b('p', x - s * 2 - 1, y - 6, 2, 2); }
    b('#3b4258', 3, 11, 32, 29); b('i', 5, 13, 28, 25); b('I', 5, 13, 28, 2); for (let i = 0; i < 9; i++) b('#adadb8', 7 + i * 3, 29 + i % 3, 1, 7); b('D', 30, 15, 3, 23);
    b('k', 8, 16, 10, 14); b('k', 7, 18, 12, 10); b('w', 9, 18, 8, 10); b('w', 10, 17, 6, 12); b(mad ? 'r' : '#7a1f33', 10, 20, 5, 5); b('k', 12, 22, 1, 1); b('#7a1f33', 21, 16, 10, 14); b('#7a1f33', 20, 18, 12, 10); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) b(mad ? '#ff4d5e' : '#d9a0a0', 21 + x * 3, 18 + y * 3, 1, 1); if (mad) { b('k', 6, 15, 7, 2); b('k', 11, 16, 7, 2); } });
  S.finalHead = fhead(0); S.finalHead2 = fhead(1);
  S.cannon = built(46, 24, b => { b('#232838', 1, 4, 34, 16); b('#3b4258', 2, 5, 32, 13); b('#6c7690', 2, 6, 32, 3); b('#9aa4bd', 3, 6, 30, 1); for (const x of [9, 20]) { b('r', x, 3, 4, 18); b('p', x, 5, 4, 2); b('R', x, 17, 4, 3); } b('#232838', 33, 1, 11, 22); b('#6c7690', 34, 2, 8, 20); b('#9aa4bd', 34, 3, 8, 2); b('k', 41, 5, 4, 14); });
  S.shell = spr(['..kkk..','.kOOOk.','kOwwOOk','kOwwOok','kOOOook','.kooOk.','..kkk..'], '#ffe25c');
  S.hand = spr(['...vvv.vv.','..vIiivIiv','.vIiiiviiv','.viiiiiiv.','vIiiiiivv.','viiiiiiiiv','.viiiiDiiv','.vviiivvv.','...vvv....']);
  const url = s => 'url(' + s.r.toDataURL() + ')';

  // ---- text drawn as hard-edged pixels ----
  const tc = new Map();
  function text(g, str, x, y, col = '#fff', align = 'center') {
    const key = str + col; let c = tc.get(key);
    if (!c) {
      c = mk(str.length * 8 + 4, 13); const q = c.getContext('2d', { willReadFrequently: true });
      q.font = '8px "Press Start 2P", monospace'; q.textBaseline = 'top'; q.fillStyle = col; q.fillText(str, 2, 2);
      const im = q.getImageData(0, 0, c.width, 13), a = im.data, W = c.width, on = new Uint8Array(W * 13);
      for (let i = 0; i < on.length; i++) on[i] = a[i * 4 + 3] > 110 ? 1 : 0;
      for (let i = 0; i < on.length; i++) {
        if (on[i]) { a[i*4+3] = 255; continue; }
        const e = on[i-1] || on[i+1] || on[i-W] || on[i+W] || on[i-W-1];
        a[i*4] = 29; a[i*4+1] = 22; a[i*4+2] = 48; a[i*4+3] = e ? 255 : 0;
      }
      q.putImageData(im, 0, 0); if (tc.size > 200) tc.clear(); if (fontReady) tc.set(key, c);
    }
    g.drawImage(c, Math.round(align === 'center' ? x - c.width / 2 : x), Math.round(y));
  }
  let fontReady = false;
  document.fonts?.load('8px "Press Start 2P"').finally(() => { fontReady = true; tc.clear(); });

  // ---- meadow scenery ----
  const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function meadow(W, H) {
    const sky = mk(W, H), g = sky.getContext('2d');
    const bands = ['#39a7e0','#4fb8e8','#6bc8ee','#8dd8f0','#b2e6ee','#d8f1de','#fbf0c0'];
    bands.forEach((c, i) => { const y = i * 26; g.fillStyle = c; g.fillRect(0, y, W, H);
      for (let x = 0; x < W; x += 4) { g.fillRect(x + (i % 2) * 2, y - 2, 2, 2); if (x % 8 === 0) g.fillRect(x, y - 5, 2, 2); } });
    g.fillStyle = '#fff3b0'; disc(g, 312, 42, 19); g.fillStyle = '#ffe066'; disc(g, 312, 42, 15); g.fillStyle = '#fff8d6'; disc(g, 308, 38, 7);
    const P = 800, layer = (f, col, edge, extra) => { const c = mk(P, H), q = c.getContext('2d');
      extra?.(q, f); for (let x = 0; x < P; x++) { const y = Math.round(f(x)); q.fillStyle = col; q.fillRect(x, y, 1, H); q.fillStyle = edge; q.fillRect(x, y, 1, 3); } return c; };
    const w = (x, n, p = 0) => Math.sin(x / P * Math.PI * 2 * n + p);
    const tri = (x, n, p = 0) => Math.abs(((x / P * n + p) % 1) * 2 - 1);
    const clouds = mk(P, H), cg = clouds.getContext('2d'), r = rnd(77);
    for (let i = 0; i < 9; i++) { const x = 30 + i * 85, y = 16 + r() * 62, s = 8 + r() * 7;
      for (const [col, dy] of [['#bfe3f2', 3], ['#ffffff', 0]]) { cg.fillStyle = col; disc(cg, x, y + dy, s); disc(cg, x + s * 1.2, y + dy + 3, s * .75); disc(cg, x - s * 1.2, y + dy + 4, s * .65); } }
    const far = layer(x => 138 - 40 * (1 - tri(x, 5)) - 16 * (1 - tri(x, 9, .3)), '#8fc6dc', '#c4e4ea', (q, f) => {
      // the castle of Level Three, far away
      const x = 520, y = 92; q.fillStyle = '#7bb0cc'; q.fillRect(x, y, 54, 60); q.fillRect(x - 8, y - 16, 14, 80); q.fillRect(x + 48, y - 16, 14, 80); q.fillRect(x + 19, y - 30, 16, 80);
      for (const [a, b, n] of [[x - 8, y - 20, 3], [x + 48, y - 20, 3], [x + 19, y - 34, 3], [x, y - 4, 10]]) for (let i = 0; i < n; i++) q.fillRect(a + i * 5.5 | 0, b, 3, 5);
      q.fillStyle = '#e88a8a'; q.fillRect(x + 27, y - 46, 1, 13); q.fillRect(x + 28, y - 46, 8, 5); });
    const mid = layer(x => 150 + 13 * w(x, 3) + 6 * w(x, 7, 1), '#7ccf94', '#aee6a4');
    const near = layer(x => 172 + 9 * w(x, 4, 2) + 4 * w(x, 11), '#4dab6d', '#7fd07c', (q, f) => {
      const r = rnd(5); for (let x = 12; x < P - 14; x += 14 + r() * 40) { const y = f(x), s = 7 + r() * 8; q.fillStyle = '#4a6d5c'; q.fillRect(x - 1, y - 14, 3, 18); q.fillStyle = '#3b9465'; disc(q, x, y - 16, s); q.fillStyle = '#5cb878'; disc(q, x - s * .25, y - 16 - s * .3, s * .6); } });
    return { sky, layers: [[clouds, .08], [far, .15], [mid, .3], [near, .5]], P };
  }
  // the same picture in storm light
  function dusk(c, col) { const o = mk(c.width, c.height), q = o.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'multiply'; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'destination-in'; q.drawImage(c, 0, 0); return o; }
  function storm(W, H, day) {
    const sky = mk(W, H), g = sky.getContext('2d'); ['#141731','#1b2142','#252e55','#323f69','#43547c','#58708e','#7590a0'].forEach((c, i) => { const y = i * 26; g.fillStyle = c; g.fillRect(0, y, W, H); for (let x = 0; x < W; x += 4) { g.fillRect(x + (i % 2) * 2, y - 2, 2, 2); if (x % 8 === 0) g.fillRect(x, y - 5, 2, 2); } });
    const P = day.P, clouds = mk(P, H), q = clouds.getContext('2d'), r = rnd(31), puffs = Array.from({ length: 34 }, (_, i) => [i * P / 34, 4 + r() * 20, 15 + r() * 13]);
    for (const [col, dy, k] of [['#10122a', 7, 1.05], ['#232848', 0, 1], ['#343b63', -7, .8]]) { q.fillStyle = col; for (const [x, y, s] of puffs) for (const o of [-P, 0, P]) disc(q, x + o, y + dy, s * k); }
    const tone = ['#5a6c9c', '#56689a', '#5c6f98'];
    return { sky, P, layers: [[clouds, .08], ...day.layers.slice(1).map(([c, k], i) => [dusk(c, tone[i]), k])] };
  }
  // a whirlwind of any size, standing on (x, y)
  function twister(g, x, y, h, r0, r1, t, cols) {
    for (let i = 0; i < h; i += 3) { const k = i / h, r = Math.round(r0 + (r1 - r0) * k ** 1.5 + Math.sin(t / 5 + i * .6) * (1 + r1 * .05)), cx = Math.round(x + Math.sin(t / 17 + k * 4) * k * r1 * .3), Y = Math.round(y - i - 3), a = Math.sin(t / 5 + i * .35);
      g.fillStyle = cols[0]; g.fillRect(cx - r, Y, r * 2, 3); g.fillStyle = cols[1]; g.fillRect(cx - r + 1, Y, Math.max(1, r * 1.3 | 0), 3); g.fillStyle = cols[2]; g.fillRect(Math.round(cx + a * r * .6 - r * .25), Y, Math.max(1, r * .5 | 0), 2); }
  }
  const bandsky = (W, H, cols) => { const sky = mk(W, H), g = sky.getContext('2d'); cols.forEach((c, i) => { const y = i * 26; g.fillStyle = c; g.fillRect(0, y, W, H); for (let x = 0; x < W; x += 4) { g.fillRect(x + (i % 2) * 2, y - 2, 2, 2); if (x % 8 === 0) g.fillRect(x, y - 5, 2, 2); } }); return [sky, g]; };
  // jagged ridges that repeat every P pixels
  const ridge = (P, H, base, amp, n, seed, col, edge) => { const c = mk(P, H), q = c.getContext('2d'), r = rnd(seed), pts = Array.from({ length: n }, (_, i) => base - (i % 2 ? amp * (.5 + r() * .5) : r() * amp * .25)); for (let x = 0; x < P; x++) { const k = x / P * n, i = Math.floor(k), f = k - i, y = Math.round(pts[i] + (pts[(i + 1) % n] - pts[i]) * f + Math.sin(x * .9) * 1.5); q.fillStyle = col; q.fillRect(x, y, 1, H); q.fillStyle = edge; q.fillRect(x, y, 1, 2); } return c; };
  function volcano(W, H, day) {
    const [sky] = bandsky(W, H, ['#1c0f1f','#34142a','#561c30','#822a30','#b0432f','#d9652f','#f08c3c']), P = day.P, r = rnd(21), smoke = mk(P, H), q = smoke.getContext('2d');
    for (let i = 0; i < 26; i++) { const x = i * P / 26, y = 6 + r() * 26, s = 13 + r() * 13; for (const o of [-P, 0, P]) { q.fillStyle = '#150b18'; disc(q, x + o, y, s); q.fillStyle = '#2b1524'; disc(q, x + o - 2, y - 6, s * .8); } }
    const far = mk(P, H), f = far.getContext('2d'); for (const cx of [250, 660]) { const big = cx === 250, top = big ? 62 : 104, w0 = big ? 17 : 10; for (let y = top; y < H; y++) { const w = w0 + (y - top) * (big ? .95 : .9) + Math.sin(y * .6) * 1.5; f.fillStyle = '#4a1d30'; f.fillRect(cx - w, y, w * 2, 1); f.fillStyle = '#6b2a38'; f.fillRect(cx - w, y, w * .35, 1); }
      f.fillStyle = '#ffe25c'; f.fillRect(cx - w0, top, w0 * 2, 3); f.fillStyle = '#ff7a2f'; f.fillRect(cx - w0, top + 3, w0 * 2, 2); for (const [o, n, a] of [[-6, 74, .25], [3, 100, -.1], [9, 56, .4]]) for (let i = 0; i < n; i++) { f.fillStyle = i % 9 < 6 ? '#ff7a2f' : '#ffe25c'; f.fillRect(Math.round(cx + o + i * a + Math.sin(i / 7) * 3), top + 3 + i, big ? 4 : 2, 1); } }
    return { sky, P, layers: [[smoke, .06], [far, .12], [ridge(P, H, 172, 46, 14, 4, '#351626', '#7a2f35'), .28], [ridge(P, H, 196, 40, 20, 9, '#1f0f1c', '#56222e'), .5]] };
  }
  function space(W, H, day) {
    const [sky, g] = bandsky(W, H, ['#07071a','#0b0a24','#100e30','#17123d','#1f174a','#281c56','#322260']), P = day.P, r = rnd(44); for (let i = 0; i < 130; i++) { g.fillStyle = ['#fff', '#b9c8ff', '#ffe9a8', '#7f86b8'][i % 4]; const s = i % 17 ? 1 : 2; g.fillRect(r() * W | 0, r() * H | 0, s, s); }
    const far = mk(P, H), q = far.getContext('2d'); q.fillStyle = '#5a3a86'; for (let i = 0; i < 60; i++) { q.globalAlpha = .1; disc(q, r() * P, 50 + r() * 70, 8 + r() * 22); } q.globalAlpha = 1;
    { const x = 150, y = 62; q.fillStyle = '#153a6e'; disc(q, x, y, 31); q.fillStyle = '#2c7fd0'; disc(q, x - 2, y - 2, 28); q.fillStyle = '#6fce4b'; disc(q, x - 10, y - 9, 9); disc(q, x - 2, y - 13, 6); disc(q, x + 9, y + 7, 8); disc(q, x + 2, y + 11, 5); q.fillStyle = '#3f9d46'; disc(q, x + 12, y + 10, 4); q.fillStyle = '#ffffffcc'; q.fillRect(x - 22, y + 2, 20, 2); q.fillRect(x + 2, y - 4, 17, 2); q.fillRect(x - 8, y + 20, 18, 2); } // home
    { const x = 540, y = 74; q.fillStyle = '#8a4a86'; disc(q, x, y, 24); q.fillStyle = '#c9707a'; disc(q, x - 2, y - 2, 21); q.fillStyle = '#e6a07a'; q.fillRect(x - 18, y - 6, 32, 3); q.fillRect(x - 20, y + 4, 36, 2); q.fillStyle = '#f8cb7a'; for (let i = -44; i < 45; i++) { const k = Math.sqrt(1 - (i / 45) ** 2) * 8; q.fillRect(x + i, Math.round(y + k - i * .18), 1, 2); if (Math.abs(i) > 21) q.fillRect(x + i, Math.round(y - k - i * .18), 1, 2); } }
    return { sky, P, layers: [[far, .07], [ridge(P, H, 178, 34, 10, 6, '#3a3468', '#6a639a'), .22], [ridge(P, H, 198, 26, 16, 13, '#262250', '#4c4580'), .45]] };
  }
  // rocky ground for the volcano and the moon
  const ROCK = { volcano: { base: '#4a2c38', specks: ['#35202a', '#5f3a46', '#3d2530'], lip: ['#a8685c', '#7d4a4a', '#35202a'], side: ['#6b4250', '#2c1a24'], plank: ['#5d6f88', '#8fa3b8', '#3b4258'] }, space: { base: '#7d78a2', specks: ['#6a6590', '#918cb5', '#726d98'], lip: ['#dcd9ee', '#aaa5c8', '#5f5a86'], side: ['#a8a3c6', '#5f5a86'], plank: ['#8fa3b8', '#dfe5ec', '#5d6f88'] } };
  function rocky(g, L, T, at, r) {
    const c = ROCK[L.theme], box = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    for (const [a, b, top] of L.halls) { for (let x = a; x <= b; x++) for (let y = top; y < L.h; y++) { const X = x * T, Y = y * T; box('#3c4468', X, Y, T, T); box('#4a5480', X, Y, T, 1); if (x % 3 === 0) { box('#2d3454', X, Y, 1, T); box('#4a5480', X + 1, Y, 1, T); } if (y % 3 === 0) box('#2d3454', X, Y + 15, T, 1); if (x % 3 === 0 && y % 3 === 0) box('#7f8ab8', X + 3, Y + 3, 2, 2); }
      box(INK, a * T, top * T - 5, (b - a + 1) * T, 6); box('#8fa3b8', a * T, top * T - 4, (b - a + 1) * T, 3); for (let x = a + 1; x < b; x += 4) box('#ffe9a8', x * T, top * T + 2, 20, 2);
      for (let x = a + 4; x < b - 2; x += 7) { const X = x * T + 8, Y = (top + 4) * T; g.fillStyle = INK; disc(g, X, Y, 19); g.fillStyle = '#8fa3b8'; disc(g, X, Y, 18); g.fillStyle = '#0b0a24'; disc(g, X, Y, 15); for (let i = 0; i < 9; i++) box(i % 3 ? '#fff' : '#ffe9a8', X - 10 + (r() * 20 | 0), Y - 10 + (r() * 20 | 0), 1, 1); box('#ffffff33', X - 9, Y - 9, 3, 9); } }
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const t = at(x, y), X = x * T, Y = y * T;
      if (t === 1) { box(c.base, X, Y, T, T); for (let i = 0; i < 4; i++) box(c.specks[r() * 3 | 0], X + (r() * 12 | 0), Y + (r() * 12 | 0), 3 + (r() * 3 | 0), 2);
        if (L.theme === 'volcano' && r() < .16) { const a = X + 3 + (r() * 7 | 0); box('#ff7a2f', a, Y + 3, 2, 5); box('#ff7a2f', a + 2, Y + 7, 4, 2); box('#ffe25c', a, Y + 4, 1, 3); } if (L.theme === 'space' && r() < .12) { box('#5f5a86', X + 3, Y + 6, 9, 5); box('#a8a3c6', X + 4, Y + 10, 7, 1); }
        if (at(x - 1, y) !== 1) { box(INK, X, Y, 1, T); box(c.side[0], X + 1, Y, 2, T); } if (at(x + 1, y) !== 1) { box(INK, X + 15, Y, 1, T); box(c.side[1], X + 13, Y, 2, T); }
        if (at(x, y - 1) !== 1) { box(INK, X, Y, T, 1); box(c.lip[0], X, Y + 1, T, 2); box(c.lip[1], X, Y + 3, T, 3); box(c.lip[2], X, Y + 6, T, 1); for (let i = 0; i < 16; i += 5) box(c.lip[1], X + i, Y + 6, 3, 1 + (r() * 3 | 0)); if (r() < .16) { box(INK, X + 4, Y - 4, 8, 4); box(c.lip[1], X + 5, Y - 3, 6, 3); box(c.lip[0], X + 5, Y - 3, 4, 1); } } }
      else if (t === 2) { box(INK, X, Y, T, 9); box(c.plank[0], X, Y + 1, T, 6); box(c.plank[1], X, Y + 1, T, 2); box(c.plank[2], X, Y + 6, T, 1); box(c.plank[2], X + 7, Y + 3, 2, 2); } }
  }
  // the castle at sunset: hills, towers with lit windows, and a near wall
  function castle(W, H, day) {
    const sky = mk(W, H), g = sky.getContext('2d'); ['#40305f','#5d3b6e','#83486f','#ae5a68','#d4785f','#eea05e','#f8cb7a'].forEach((c, i) => { const y = i * 26; g.fillStyle = c; g.fillRect(0, y, W, H); for (let x = 0; x < W; x += 4) { g.fillRect(x + (i % 2) * 2, y - 2, 2, 2); if (x % 8 === 0) g.fillRect(x, y - 5, 2, 2); } });
    g.fillStyle = '#ffdf8e'; disc(g, 300, 128, 22); g.fillStyle = '#fff0b8'; disc(g, 300, 128, 17);
    const P = day.P, r = rnd(12), clouds = mk(P, H), q = clouds.getContext('2d'); for (let i = 0; i < 12; i++) { const x = i * P / 12 + r() * 30, y = 20 + r() * 70, n = 26 + r() * 44; for (const [c, d] of [['#6d3f6c', 2], ['#c9707a', 0]]) { q.fillStyle = c; q.fillRect(x, y + d, n, 4); q.fillRect(x + n * .2, y - 3 + d, n * .5, 4); } }
    const towers = (c1, c2, win, base, n, seed, big) => { const c = mk(P, H), q = c.getContext('2d'), r = rnd(seed), merlon = (x, y, w, s) => { for (let i = 0; i < w; i += s * 2) q.fillRect(x + i, y - s, s, s); };
      q.fillStyle = c1; q.fillRect(0, base, P, H); merlon(0, base, P, big ? 10 : 6); q.fillStyle = c2; q.fillRect(0, base, P, 3);
      for (let i = 0; i < n; i++) { const w = (big ? 44 : 26) + (r() * 16 | 0), x = Math.round(i * P / n + r() * 20), y = base - (big ? 34 : 30) - (r() * (big ? 30 : 46) | 0); q.fillStyle = c1; q.fillRect(x, y, w, H); q.fillRect(x - 3, y, w + 6, 8); merlon(x - 3, y, w + 6, big ? 8 : 5); q.fillStyle = c2; q.fillRect(x, y + 8, 3, H); q.fillRect(x - 3, y, w + 6, 2);
        if (i % 2 && !big) { q.fillStyle = '#7a3350'; for (let k = 0; k < 18; k++) q.fillRect(x + w / 2 - k * .85, y - 24 + k, k * 1.7, 1); q.fillRect(x + w / 2, y - 34, 1, 11); q.fillStyle = '#e63946'; q.fillRect(x + w / 2 + 1, y - 34, 8, 5); }
        q.fillStyle = win; for (let k = 0; k < (big ? 2 : 3); k++) { const X = x + w / 2 - 2, Y = y + 16 + k * 22; q.fillRect(X, Y + 2, 5, 8); q.fillRect(X + 1, Y, 3, 2); } }
      return c; };
    return { sky, P, layers: [[clouds, .06], [dusk(day.layers[1][0], '#b06a86'), .12], [towers('#6b4a78', '#8a6290', '#ffd98a', 150, 9, 3), .28], [towers('#493a63', '#5f4d7c', '#ffb54d', 176, 6, 8, true), .5]] };
  }
  // castle walls, floors and planks, drawn once like the meadow's ground
  function stone(g, L, T, at, r) {
    const box = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    for (const [a, b, top] of L.halls) { for (let x = a; x <= b; x++) for (let y = top; y < L.h; y++) { const X = x * T, Y = y * T; box('#4a4260', X, Y, T, T); for (let k = 0; k < 2; k++) { const o = (y * 2 + k) % 2 * 8; box('#3c3550', X, Y + k * 8 + 7, T, 1); box('#3c3550', X + o, Y + k * 8, 1, 8); box('#575070', X + o + 1, Y + k * 8, 5, 1); } }
      box(INK, a * T, top * T - 1, (b - a + 1) * T, 1); for (let x = a; x <= b; x += 2) { box(INK, x * T - 1, top * T - 11, T + 2, 11); box('#8d86a3', x * T, top * T - 10, T, 10); box('#b3adc4', x * T, top * T - 10, T, 2); }
      for (let x = a + 5; x < b - 2; x += 8) { const X = x * T, Y = (top + 2) * T; box(INK, X - 2, Y - 2, 20, 40); box('#f2a765', X, Y + 4, 16, 32); box('#f2a765', X + 3, Y, 10, 4); box('#ffd58c', X, Y + 24, 16, 12); box(INK, X + 7, Y, 2, 36); box(INK, X, Y + 17, 16, 2); box('#8d86a3', X - 3, Y + 36, 22, 3); } }
    for (const [x, y] of L.banners) { const X = x * T, Y = y * T; box(INK, X - 3, Y - 2, 22, 4); box('#ffd23f', X - 2, Y - 1, 20, 2); for (let i = 0; i < 34; i++) { const n = i > 25 ? i - 25 : 0; box('#a81f3a', X, Y + 2 + i, 8 - n, 1); box('#a81f3a', X + 8 + n, Y + 2 + i, 8 - n, 1); } box('#e63946', X + 1, Y + 2, 3, 26); box('#ffd23f', X + 5, Y + 10, 6, 7); box('#ffd23f', X + 7, Y + 8, 2, 11); }
    for (const [x, y] of L.torches) { const X = x * T + 6, Y = y * T; box(INK, X - 1, Y - 1, 6, 12); box('#7a4322', X, Y, 4, 10); box('#8fa3b8', X - 1, Y + 1, 6, 2); }
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const t = at(x, y), X = x * T, Y = y * T;
      if (t === 1) { const lit = r() < .18; box('#77708f', X, Y, T, T); for (let k = 0; k < 2; k++) { const o = (y * 2 + k) % 2 * 8; if (lit && k) box('#857ea0', X, Y + 8, T, 7); box('#8d86a3', X, Y + k * 8, T, 1); box('#544d6b', X, Y + k * 8 + 7, T, 1); box('#544d6b', X + o, Y + k * 8, 1, 8); box('#8d86a3', X + o + 1, Y + k * 8, 1, 7); } if (r() < .1) box('#5b8a4e', X + (r() * 9 | 0), Y + 8, 5, 2);
        if (at(x - 1, y) !== 1) { box(INK, X, Y, 1, T); box('#a39cb8', X + 1, Y, 1, T); } if (at(x + 1, y) !== 1) { box(INK, X + 15, Y, 1, T); box('#544d6b', X + 13, Y, 2, T); } if (y + 1 < L.h && at(x, y + 1) !== 1) box(INK, X, Y + 15, T, 1);
        if (at(x, y - 1) !== 1) { box(INK, X, Y, T, 1); box('#cfcadb', X, Y + 1, T, 3); box('#a39cb8', X, Y + 4, T, 2); box('#544d6b', X, Y + 6, T, 1); box('#a39cb8', X + (x % 2 ? 0 : 15), Y + 1, 1, 4); } }
      else if (t === 2) { box(INK, X, Y, T, 9); box('#b5714a', X, Y + 1, T, 6); box('#d9955f', X, Y + 1, T, 2); box('#8a5033', X + 7, Y + 1, 1, 6); box('#8a5033', X, Y + 6, T, 1); if (at(x - 1, y) !== 2) box('#8fa3b8', X + 1, Y + 1, 3, 6); if (at(x + 1, y) !== 2) box('#8fa3b8', X + 12, Y + 1, 3, 6); } }
  }
  function disc(g, x, y, r) { x = Math.round(x); y = Math.round(y); r = Math.round(r); for (let i = -r; i <= r; i++) { const w = Math.round(Math.sqrt(r * r - i * i)); g.fillRect(x - w, y + i, w * 2, 1); } }

  // draw every fixed tile and decoration of a level once
  function terrain(L, T) {
    const c = mk(L.w * T, L.h * T), g = c.getContext('2d'), r = rnd(9), at = (x, y) => x < 0 || x >= L.w ? 1 : (L.map[y]?.[x] ?? 0);
    const box = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    for (const [x, y, s] of L.trees) { const X = x * T + 8, Y = y * T; box(INK, X - 5, Y - 45, 10, 45); box('#8a5033', X - 4, Y - 45, 8, 45); box('#b5714a', X - 4, Y - 45, 3, 45);
      for (const [col, dx, dy, k] of [[INK, 0, 0, 1.06], ['#2f8f4e', 0, 0, 1], ['#4fb553', -3, -4, .82], ['#8fdc5b', -6, -8, .45]]) { g.fillStyle = col; const e = col === INK ? 1 : 0; disc(g, X + dx, Y - 52 - s * .3 + dy, s * k + e); disc(g, X - s * .8 + dx, Y - 44 + dy, s * .62 * k + e); disc(g, X + s * .8 + dx, Y - 44 + dy, s * .62 * k + e); } }
    for (const [x, y, n] of L.fences) for (let i = 0; i < n; i++) { const X = (x + i) * T, Y = y * T; box(INK, X - 1, Y - 11, 18, 8); box('#e2b37a', X - 1, Y - 10, 18, 2); box('#e2b37a', X - 1, Y - 6, 18, 2); box(INK, X + 5, Y - 15, 6, 15); box('#f3d3a2', X + 6, Y - 14, 4, 14); box('#c98f55', X + 9, Y - 14, 1, 14); }
    if (L.theme) (L.theme === 'castle' ? stone : rocky)(g, L, T, at, r); else for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
      const t = at(x, y), X = x * T, Y = y * T;
      if (t === 1) {
        box('#a8613d', X, Y, T, T);
        for (let i = 0; i < 4; i++) box(['#8b4c33', '#c17a4c', '#7a3f2e'][r() * 3 | 0], X + (r() * 13 | 0), Y + (r() * 13 | 0), 2 + (r() * 3 | 0), 2);
        if (r() < .12) { box('#6f3a2c', X + 4, Y + 5, 8, 6); box('#d8c7b0', X + 5, Y + 5, 6, 5); box('#fff4dd', X + 5, Y + 5, 4, 2); }
        if (at(x - 1, y) !== 1) { box(INK, X, Y, 1, T); box('#c98355', X + 1, Y, 2, T); }
        if (at(x + 1, y) !== 1) { box(INK, X + 15, Y, 1, T); box('#7a3f2e', X + 13, Y, 2, T); }
        if (at(x, y - 1) !== 1) { box('#5b3328', X, Y + 7, T, 2); box('#3f9d46', X, Y, T, 7); box('#6fce4b', X, Y, T, 5); box('#b9ee62', X, Y, T, 2);
          for (let i = 0; i < 16; i += 4) box('#3f9d46', X + i + (r() * 2 | 0), Y + 7, 2, 1 + (r() * 3 | 0));
          if (r() < .55) { const a = X + (r() * 12 | 0); box('#6fce4b', a, Y - 3, 1, 3); box('#b9ee62', a + 2, Y - 4, 1, 4); box('#6fce4b', a + 4, Y - 2, 1, 2); }
          if (r() < .22) { const a = X + 3 + (r() * 9 | 0), k = ['#ff6b8b', '#fff', '#ffd23f', '#b28dff'][r() * 4 | 0]; box('#3f9d46', a, Y - 5, 1, 5); box(k, a - 1, Y - 8, 3, 3); box('#ff9f1c', a, Y - 7, 1, 1); } }
      } else if (t === 2) {
        box(INK, X, Y, T, 9); box('#b5714a', X, Y + 2, T, 6); box('#d9955f', X, Y + 3, T, 1); box('#8a5033', X, Y + 7, T, 1); box('#6fce4b', X, Y, T, 3); box('#b9ee62', X, Y, T, 1);
        if (at(x - 1, y) !== 2) { box(INK, X, Y + 1, 1, 8); box('#f0c896', X + 1, Y + 3, 3, 4); } if (at(x + 1, y) !== 2) { box(INK, X + 15, Y + 1, 1, 8); box('#f0c896', X + 12, Y + 3, 3, 4); }
      }
    }
    for (const s of L.signs) { const X = s.x * T, Y = s.y * T; box(INK, X + 5, Y - 9, 5, 9); box('#a8743a', X + 6, Y - 9, 3, 9); box(INK, X - 1, Y - 19, 18, 12); box('#edc386', X, Y - 18, 16, 10); box('#d9a55f', X, Y - 10, 16, 2); box('#7a4322', X + 3, Y - 16, 10, 1); box('#7a4322', X + 3, Y - 13, 7, 1); }
    return c;
  }
  const crate = mk(16, 16); { const g = crate.getContext('2d'), b = (c, ...a) => { g.fillStyle = c; g.fillRect(...a); };
    b(INK, 0, 0, 16, 16); b('#d9a55f', 1, 1, 14, 14); b('#edc386', 1, 1, 14, 3); b('#edc386', 1, 1, 2, 14); b('#a8743a', 13, 3, 2, 12); b('#a8743a', 2, 13, 13, 2); b('#e9e4d4', 6, 1, 4, 14); b('#b9b2a4', 9, 1, 1, 14); b('#a8743a', 1, 6, 5, 1); b('#a8743a', 10, 6, 4, 1); }
  return { S, INK, mk, disc, text, meadow, storm, castle, volcano, space, dusk, twister, terrain, crate, url };
})();
