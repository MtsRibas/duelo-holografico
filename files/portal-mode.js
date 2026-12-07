/* Campo de Portais — modo estilo Bakugan/Chaotic (vs IA).
   Carregado pelo index.html; usa APIs do jogo via window.__DH após o boot. */
(function () {
  'use strict';

  const PH = { pick: 'pick', place: 'place', throw: 'throw', resolve: 'resolve', over: 'over' };
  const PORT = {
    phase: PH.pick,
    team: [],
    aiTeam: [],
    hand: { p: [], a: [] },
    deck: { p: [], a: [] },
    board: [], // { card, owner, monP, monA, capturedBy }
    units: { p: [], a: [] }, // { id, cid, alive, cell }
    scores: { p: 0, a: 0 },
    selectedMon: null,
    selectedCard: null,
    busy: false,
    msg: '',
    throw: null,
    lastBattle: null,
  };

  function DH() { return window.__DH || {}; }
  function $(s) { return document.querySelector(s); }
  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }
  function sleep(ms) {
    const spd = (window.SPD != null ? window.SPD : 1);
    return new Promise(r => setTimeout(r, Math.max(16, ms * spd)));
  }
  function shuffle(arr, R) {
    const a = arr.slice();
    const rnd = R || Math.random;
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function toast(t) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = t;
    el.classList.add('on');
    clearTimeout(toast._h);
    toast._h = setTimeout(() => el.classList.remove('on'), 2200);
  }
  function sfx(k) { try { if (typeof DH().sfx === 'function') DH().sfx(k); } catch (e) {} }
  function CRI() { return DH().CRI || []; }
  function CARD() { return DH().CARD || {}; }
  function EQ() { return Object.values(CARD()).filter(c => c && c.t === 'eq'); }
  function LOCS() {
    if (DH().LOCS && DH().LOCS.length) return DH().LOCS;
    return Object.values(CARD()).filter(c => c && c.t === 'loc');
  }
  function EL() { return { fogo: { n: 'Fogo', c: '#ff5a36' }, agua: { n: 'Água', c: '#3b9dff' }, ar: { n: 'Ar', c: '#bfefff' }, terra: { n: 'Terra', c: '#c98c47' } }; }
  function TR() {
    return {
      vale: { n: 'Guardiões do Vale', c: '#74e08f' },
      sombra: { n: 'Legião das Sombras', c: '#b98cff' },
      dunas: { n: 'Nômades das Dunas', c: '#ffb547' },
      abismo: { n: 'Abismo', c: '#2be0c8' },
      neutra: { n: 'Neutra', c: '#9ab' },
    };
  }
  function kSrc(id) {
    const p = 'art/k/' + id + '.webp';
    return window.DH_SRC ? window.DH_SRC(p) : p;
  }
  function pSrc(id) {
    const p = 'p/' + id + '.webp';
    return window.DH_SRC ? window.DH_SRC(p) : p;
  }

  function portalShow(scr) {
    const ids = ['menu', 'build', 'hero', 'setup', 'game', 'online', 'col', 'pass', 'tower', 'shop', 'portal'];
    for (const id of ids) {
      const el = $('#s-' + id);
      if (el) el.hidden = id !== scr;
    }
    try {
      document.body.dataset.scr = scr;
      if (DH().S) DH().S.screen = scr;
    } catch (e) {}
    window.scrollTo(0, 0);
    if (scr === 'portal') renderPortal();
  }

  function openPortalMode() {
    PORT.phase = PH.pick;
    PORT.team = [];
    PORT.aiTeam = [];
    PORT.busy = false;
    PORT.msg = 'Escolha 3 criaturas para o seu time.';
    PORT.selectedMon = null;
    PORT.selectedCard = null;
    PORT.lastBattle = null;
    portalShow('portal');
    sfx('click');
  }

  function togglePick(cid) {
    if (PORT.phase !== PH.pick || PORT.busy) return;
    const i = PORT.team.indexOf(cid);
    if (i >= 0) PORT.team.splice(i, 1);
    else if (PORT.team.length < 3) PORT.team.push(cid);
    else { toast('Já escolheu 3 criaturas.'); sfx('deny'); return; }
    sfx('click');
    renderPortal();
  }

  function makePortalDeck() {
    const eqs = EQ().map(c => ({ kind: 'arma', id: c.id }));
    const locs = LOCS().map(c => ({ kind: 'mapa', id: c.id }));
    const pool = shuffle(eqs.concat(locs));
    return pool;
  }

  function startPortalMatch() {
    if (PORT.team.length !== 3) { toast('Escolha exatamente 3 criaturas.'); sfx('deny'); return; }
    const pool = CRI().map(c => c.id).filter(id => !PORT.team.includes(id));
    PORT.aiTeam = shuffle(pool).slice(0, 3);
    if (PORT.aiTeam.length < 3) {
      const rest = CRI().map(c => c.id).filter(id => !PORT.aiTeam.includes(id));
      while (PORT.aiTeam.length < 3 && rest.length) PORT.aiTeam.push(rest.pop());
    }
    const deck = makePortalDeck();
    PORT.deck = { p: deck.slice(0, 12), a: deck.slice(12, 24) };
    PORT.hand = { p: [], a: [] };
    for (let i = 0; i < 4; i++) {
      if (PORT.deck.p.length) PORT.hand.p.push(PORT.deck.p.pop());
      if (PORT.deck.a.length) PORT.hand.a.push(PORT.deck.a.pop());
    }
    PORT.board = Array.from({ length: 9 }, () => ({ card: null, monP: null, monA: null, capturedBy: null }));
    PORT.units = {
      p: PORT.team.map(cid => ({ cid, alive: true, cell: null })),
      a: PORT.aiTeam.map(cid => ({ cid, alive: true, cell: null })),
    };
    PORT.scores = { p: 0, a: 0 };
    PORT.selectedMon = null;
    PORT.selectedCard = null;
    PORT.phase = PH.place;
    PORT.msg = 'Coloque uma carta de portal no tabuleiro.';
    PORT.busy = false;
    PORT.lastBattle = null;
    sfx('scan');
    renderPortal();
  }

  function cardOf(ref) {
    if (!ref) return null;
    return CARD()[ref.id] || null;
  }

  function describePortalCard(ref) {
    const c = cardOf(ref);
    if (!c) return '';
    if (ref.kind === 'arma') {
      const f = c.fx || {};
      const bits = [];
      if (f.pod) bits.push('+' + f.pod + ' Poder');
      if (f.cor) bits.push('+' + f.cor + ' Coragem');
      if (f.sab) bits.push('+' + f.sab + ' Sabedoria');
      if (f.vel) bits.push('+' + f.vel + ' Velocidade');
      if (f.el) bits.push('elemento ' + (EL()[f.el] ? EL()[f.el].n : f.el));
      if (f.atk) bits.push('+' + f.atk + ' ataque');
      if (f.armor) bits.push('armadura ' + f.armor);
      return bits.join(', ') || 'Bônus de arma';
    }
    const f = c.fx || {};
    const bits = [];
    if (f.elAtk) bits.push((EL()[f.elAtk[0]] ? EL()[f.elAtk[0]].n : f.elAtk[0]) + ' +' + f.elAtk[1]);
    if (f.tribe) bits.push((TR()[f.tribe[0]] ? TR()[f.tribe[0]].n : f.tribe[0]) + ' +' + f.tribe[1]);
    if (f.atkAll) bits.push('ataques +' + f.atkAll);
    return bits.join(', ') || 'Vantagem de terreno';
  }

  function powerOf(unit, cellIdx) {
    const c = CARD()[unit.cid];
    if (!c) return 0;
    let pow = (c.pod || 0) + Math.floor(((c.cor || 0) + (c.sab || 0) + (c.vel || 0)) / 12);
    const ab = c.ab || {};
    if (ab.k === 'elb' && ab.v) pow += ab.v;
    if (ab.k === 'hunt' && ab.v) pow += ab.v;
    if (ab.k === 'vamp' && ab.v) pow += ab.v;
    if (ab.k === 'first') pow += 8;
    if (ab.k === 'swift') pow += 6;
    if (ab.k === 'intim' && ab.v) pow += Math.floor(ab.v / 2);
    if (ab.k === 'armor' && ab.v) pow += ab.v;
    if (ab.k === 'ward') pow += 5;
    if (ab.k === 'pure') pow += 5;
    if (ab.k === 'thorns' && ab.v) pow += ab.v;
    if (ab.k === 'regen' && ab.v) pow += Math.floor(ab.v / 2);

    const cell = PORT.board[cellIdx];
    if (cell && cell.card) {
      const pc = cardOf(cell.card);
      if (pc && cell.card.kind === 'arma') {
        const f = pc.fx || {};
        pow += (f.pod || 0) + Math.floor((f.cor || 0) / 2) + Math.floor((f.sab || 0) / 2) + Math.floor((f.vel || 0) / 3) + (f.atk || 0) * 2;
        if (f.el && (c.el || []).includes(f.el)) pow += 8;
        if (f.elb && (c.el || []).includes(f.elb[0])) pow += f.elb[1] || 0;
      }
      if (pc && cell.card.kind === 'mapa') {
        const f = pc.fx || {};
        if (f.elAtk && (c.el || []).includes(f.elAtk[0])) pow += (f.elAtk[1] || 0) * 3;
        if (f.tribe && f.tribe[0] === c.tr) pow += (f.tribe[1] || 0) * 2;
        if (f.atkAll) pow += f.atkAll * 2;
      }
    }
    pow += Math.floor(Math.random() * 5);
    return pow;
  }

  function drawOne(side) {
    if (PORT.hand[side].length >= 5) return;
    if (!PORT.deck[side].length) {
      // reshuffle captured? keep thin deck — recycle discarded by cloning from full pool
      PORT.deck[side] = makePortalDeck().slice(0, 8);
    }
    if (PORT.deck[side].length) PORT.hand[side].push(PORT.deck[side].pop());
  }

  function placeCard(side, handIdx, cellIdx) {
    if (PORT.busy) return false;
    if (PORT.phase !== PH.place && side === 'p') return false;
    const hand = PORT.hand[side];
    if (handIdx < 0 || handIdx >= hand.length) return false;
    const cell = PORT.board[cellIdx];
    if (!cell || cell.card) return false;
    cell.card = hand.splice(handIdx, 1)[0];
    drawOne(side);
    return true;
  }

  function living(side) {
    return PORT.units[side].filter(u => u.alive);
  }

  function unitAt(side, cellIdx) {
    return PORT.units[side].find(u => u.alive && u.cell === cellIdx) || null;
  }

  function clearUnitCell(unit) {
    if (unit.cell == null) return;
    const cell = PORT.board[unit.cell];
    if (!cell) return;
    if (PORT.units.p.includes(unit)) cell.monP = null;
    if (PORT.units.a.includes(unit)) cell.monA = null;
    unit.cell = null;
  }

  async function landMonster(side, unit, cellIdx) {
    const cell = PORT.board[cellIdx];
    if (!cell || !cell.card) {
      PORT.msg = 'O monstro não encontrou um portal!';
      return null;
    }
    clearUnitCell(unit);
    unit.cell = cellIdx;
    if (side === 'p') cell.monP = unit.cid; else cell.monA = unit.cid;

    const foeSide = side === 'p' ? 'a' : 'p';
    const foe = unitAt(foeSide, cellIdx);
    if (foe) {
      return await resolveBattle(side, unit, foeSide, foe, cellIdx);
    }
    // alone on portal: if not captured, claim opportunity — standing claims nothing until battle,
    // but if empty capture race: first to stand alone after both threw? Spec: capture via battle win.
    // Also allow capturing empty contested? Winner of battle captures.
    PORT.msg = (side === 'p' ? 'Você' : 'A IA') + ' ocupou o portal ' + (cardOf(cell.card)?.n || '') + '.';
    return null;
  }

  async function resolveBattle(atkSide, atk, defSide, def, cellIdx) {
    PORT.phase = PH.resolve;
    PORT.busy = true;
    const ap = powerOf(atk, cellIdx);
    const dp = powerOf(def, cellIdx);
    const cell = PORT.board[cellIdx];
    const winSide = ap === dp ? (Math.random() < 0.5 ? atkSide : defSide) : (ap > dp ? atkSide : defSide);
    const loseSide = winSide === atkSide ? defSide : atkSide;
    const winner = winSide === atkSide ? atk : def;
    const loser = loseSide === atkSide ? atk : def;

    PORT.lastBattle = {
      cell: cellIdx,
      atk: { side: atkSide, cid: atk.cid, pow: ap },
      def: { side: defSide, cid: def.cid, pow: dp },
      win: winSide,
    };
    sfx('super');
    renderPortal();
    await sleep(1600);

    loser.alive = false;
    clearUnitCell(loser);
    if (loseSide === 'p') cell.monP = null; else cell.monA = null;

    // winner stays and captures
    if (!cell.capturedBy) {
      cell.capturedBy = winSide;
      PORT.scores[winSide]++;
    } else if (cell.capturedBy !== winSide) {
      PORT.scores[cell.capturedBy] = Math.max(0, PORT.scores[cell.capturedBy] - 1);
      cell.capturedBy = winSide;
      PORT.scores[winSide]++;
    }

    sfx(winSide === 'p' ? 'cheer' : 'deny');
    PORT.msg = (CARD()[winner.cid]?.n || 'Monstro') + ' venceu (' + (winSide === atkSide ? ap : dp) + ' vs ' + (winSide === atkSide ? dp : ap) + ') e capturou o portal!';
    renderPortal();
    await sleep(1200);

    PORT.busy = false;
    PORT.lastBattle = null;
    if (checkPortalOver()) return 'over';
    return winSide;
  }

  function checkPortalOver() {
    const pAlive = living('p').length;
    const aAlive = living('a').length;
    let winner = null;
    if (PORT.scores.p >= 3) winner = 'p';
    else if (PORT.scores.a >= 3) winner = 'a';
    else if (aAlive === 0) winner = 'p';
    else if (pAlive === 0) winner = 'a';
    if (!winner) return false;
    PORT.phase = PH.over;
    PORT.busy = false;
    PORT.msg = winner === 'p' ? 'Vitória! Você dominou o Campo de Portais.' : 'Derrota… a IA capturou o campo.';
    sfx(winner === 'p' ? 'cheer' : 'deny');
    renderPortal();
    return true;
  }

  function afterPlayerThrow() {
    if (PORT.phase === PH.over) return;
    PORT.phase = PH.place;
    PORT.selectedMon = null;
    PORT.selectedCard = null;
    PORT.msg = 'Turno da IA…';
    renderPortal();
    setTimeout(() => aiTurn(), 500);
  }

  async function aiTurn() {
    if (PORT.phase === PH.over || PORT.busy) return;
    PORT.busy = true;
    // place a card
    const empties = PORT.board.map((c, i) => (!c.card ? i : -1)).filter(i => i >= 0);
    if (empties.length && PORT.hand.a.length) {
      let bestIdx = 0;
      let bestScore = -1;
      const aiMons = living('a');
      PORT.hand.a.forEach((ref, hi) => {
        const c = cardOf(ref);
        let sc = 1;
        if (ref.kind === 'arma' && c) sc += (c.fx?.pod || 0) + (c.fx?.atk || 0);
        if (ref.kind === 'mapa' && c) {
          for (const u of aiMons) {
            const cr = CARD()[u.cid];
            if (c.fx?.tribe && cr && c.fx.tribe[0] === cr.tr) sc += 20;
            if (c.fx?.elAtk && cr && (cr.el || []).includes(c.fx.elAtk[0])) sc += 15;
          }
        }
        if (sc > bestScore) { bestScore = sc; bestIdx = hi; }
      });
      // prefer cells near player monsters for contest, else center-ish
      const playerCells = living('p').map(u => u.cell).filter(x => x != null);
      let cell = empties[Math.floor(Math.random() * empties.length)];
      if (playerCells.length) {
        const near = empties.filter(i => playerCells.some(pc => Math.abs((pc % 3) - (i % 3)) + Math.abs(Math.floor(pc / 3) - Math.floor(i / 3)) <= 1));
        if (near.length) cell = near[Math.floor(Math.random() * near.length)];
      } else {
        const mid = empties.filter(i => [1, 3, 4, 5, 7].includes(i));
        if (mid.length) cell = mid[Math.floor(Math.random() * mid.length)];
      }
      placeCard('a', bestIdx, cell);
      PORT.msg = 'A IA colocou um portal.';
      sfx('flip');
      renderPortal();
      await sleep(700);
    }

    // throw
    const mons = living('a').filter(u => true);
    const targets = PORT.board.map((c, i) => (c.card ? i : -1)).filter(i => i >= 0);
    if (mons.length && targets.length) {
      let unit = mons[Math.floor(Math.random() * mons.length)];
      // prefer attacking player-occupied if likely win
      let cellIdx = targets[Math.floor(Math.random() * targets.length)];
      let best = -999;
      for (const u of mons) {
        for (const ti of targets) {
          const foe = unitAt('p', ti);
          let sc = powerOf(u, ti);
          if (foe) {
            const fp = powerOf(foe, ti);
            sc = sc - fp + (sc > fp ? 30 : -10);
          } else {
            sc += 5;
            if (PORT.board[ti].capturedBy === 'p') sc += 12;
            if (!PORT.board[ti].capturedBy) sc += 8;
          }
          if (sc > best) { best = sc; unit = u; cellIdx = ti; }
        }
      }
      PORT.msg = 'A IA arremessa ' + (CARD()[unit.cid]?.n || 'um monstro') + '!';
      renderPortal();
      await animateThrow('a', unit, cellIdx);
      await landMonster('a', unit, cellIdx);
      if (checkPortalOver()) return;
    }

    PORT.busy = false;
    if (PORT.phase === PH.over) return;
    PORT.phase = PH.place;
    PORT.msg = 'Sua vez: coloque uma carta de portal.';
    PORT.selectedMon = null;
    PORT.selectedCard = null;
    renderPortal();
  }

  async function animateThrow(side, unit, cellIdx) {
    const board = $('#pfBoard');
    const fly = $('#pfFly');
    if (!board || !fly) { await sleep(400); return; }
    const cell = board.querySelector(`[data-cell="${cellIdx}"]`);
    const br = board.getBoundingClientRect();
    const startX = side === 'p' ? br.width * 0.5 : br.width * 0.5;
    const startY = side === 'p' ? br.height + 20 : -40;
    let endX = br.width / 2, endY = br.height / 2;
    if (cell) {
      const cr = cell.getBoundingClientRect();
      endX = cr.left - br.left + cr.width / 2;
      endY = cr.top - br.top + cr.height / 2;
    }
    const c = CARD()[unit.cid];
    fly.hidden = false;
    fly.innerHTML = `<img src="${kSrc(unit.cid)}" alt=""><b>${esc(c?.n || '')}</b>`;
    fly.classList.add('on');
    const steps = 18;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const ease = 1 - Math.pow(1 - t, 2);
      const x = startX + (endX - startX) * ease;
      const y = startY + (endY - startY) * ease - Math.sin(Math.PI * t) * 80;
      const rot = t * 720 * (side === 'p' ? 1 : -1);
      fly.style.transform = `translate(${x}px, ${y}px) translate(-50%,-50%) rotate(${rot}deg) scale(${1 - t * 0.15})`;
      await sleep(28);
    }
    sfx('boom');
    fly.classList.remove('on');
    fly.hidden = true;
  }

  function onSelectHand(idx) {
    if (PORT.busy || PORT.phase !== PH.place) return;
    PORT.selectedCard = idx;
    PORT.msg = 'Toque numa casa vazia do tabuleiro para colocar o portal.';
    sfx('click');
    renderPortal();
  }

  async function onSelectCell(idx) {
    if (PORT.busy) return;
    const cell = PORT.board[idx];
    if (PORT.phase === PH.place) {
      if (PORT.selectedCard == null) { toast('Escolha uma carta da mão primeiro.'); sfx('deny'); return; }
      if (cell.card) { toast('Essa casa já tem um portal.'); sfx('deny'); return; }
      if (!placeCard('p', PORT.selectedCard, idx)) { sfx('deny'); return; }
      PORT.selectedCard = null;
      PORT.phase = PH.throw;
      PORT.msg = 'Escolha um monstro e arraste para arremessar (mira + força).';
      sfx('flip');
      renderPortal();
      return;
    }
    if (PORT.phase === PH.throw) {
      // tap to quick-throw selected mon onto this portal
      if (!cell.card) { toast('Só é possível cair em um portal.'); sfx('deny'); return; }
      if (PORT.selectedMon == null) { toast('Escolha um monstro na bancada.'); sfx('deny'); return; }
      const unit = PORT.units.p[PORT.selectedMon];
      if (!unit || !unit.alive) return;
      PORT.busy = true;
      await animateThrow('p', unit, idx);
      await landMonster('p', unit, idx);
      if (PORT.phase === PH.over) return;
      PORT.busy = false;
      afterPlayerThrow();
    }
  }

  function onSelectMon(idx) {
    if (PORT.busy || PORT.phase !== PH.throw) return;
    const unit = PORT.units.p[idx];
    if (!unit || !unit.alive) return;
    PORT.selectedMon = idx;
    PORT.msg = 'Arraste a mira ou toque num portal para arremessar.';
    sfx('click');
    renderPortal();
  }

  /* drag aim pad */
  function bindThrowPad() {
    const pad = $('#pfAim');
    if (!pad || pad._bound) return;
    pad._bound = true;
    let dragging = false, ox = 0, oy = 0, cx = 0, cy = 0;
    const tip = () => $('#pfAimTip');
    function pos(e) {
      const r = pad.getBoundingClientRect();
      const t = e.touches ? e.touches[0] : e;
      return { x: t.clientX - r.left, y: t.clientY - r.top, r };
    }
    function start(e) {
      if (PORT.busy || PORT.phase !== PH.throw || PORT.selectedMon == null) return;
      e.preventDefault();
      dragging = true;
      const p = pos(e);
      ox = p.x; oy = p.y; cx = p.x; cy = p.y;
      pad.classList.add('pull');
    }
    function move(e) {
      if (!dragging) return;
      e.preventDefault();
      const p = pos(e);
      cx = p.x; cy = p.y;
      const dx = cx - ox, dy = cy - oy;
      const force = Math.min(1, Math.hypot(dx, dy) / 120);
      const ang = Math.atan2(dy, dx);
      const arrow = $('#pfArrow');
      if (arrow) {
        arrow.style.opacity = 0.35 + force * 0.65;
        arrow.style.transform = `translate(-50%,-50%) rotate(${ang * 180 / Math.PI + 90}deg) scaleY(${0.4 + force})`;
      }
      if (tip()) tip().textContent = 'Força ' + Math.round(force * 100) + '%';
    }
    async function end(e) {
      if (!dragging) return;
      dragging = false;
      pad.classList.remove('pull');
      const arrow = $('#pfArrow');
      if (arrow) arrow.style.opacity = 0;
      const dx = cx - ox, dy = cy - oy;
      const force = Math.min(1, Math.hypot(dx, dy) / 120);
      if (force < 0.12) { if (tip()) tip().textContent = 'Arraste para mirar e solte'; return; }
      // map aim to board cell
      const targets = PORT.board.map((c, i) => (c.card ? i : -1)).filter(i => i >= 0);
      if (!targets.length) { toast('Não há portais no campo.'); return; }
      // direction from bottom center toward board
      const ang = Math.atan2(dy, dx); // drag direction
      // Prefer upward throws (negative dy in screen = toward board)
      const ux = Math.cos(ang), uy = Math.sin(ang);
      // Board cells 0..8 as positions
      let best = targets[0], bestScore = -1e9;
      for (const i of targets) {
        const col = i % 3, row = Math.floor(i / 3);
        // vector from bottom-center to cell
        const vx = (col - 1) / 1.2;
        const vy = -((2 - row) / 2 + 0.3); // up is negative
        const mag = Math.hypot(vx, vy) || 1;
        const nx = vx / mag, ny = vy / mag;
        const align = nx * ux + ny * uy;
        // force selects depth (row): higher force → farther (lower row index)
        const depthWant = 2 - force * 2; // 0..2
        const depthScore = -Math.abs(row - depthWant);
        const sc = align * 2 + depthScore + Math.random() * 0.15;
        if (sc > bestScore) { bestScore = sc; best = i; }
      }
      const unit = PORT.units.p[PORT.selectedMon];
      if (!unit || !unit.alive) return;
      PORT.busy = true;
      if (tip()) tip().textContent = 'Arremesso!';
      await animateThrow('p', unit, best);
      await landMonster('p', unit, best);
      if (PORT.phase === PH.over) return;
      PORT.busy = false;
      afterPlayerThrow();
    }
    pad.addEventListener('pointerdown', start);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    pad.addEventListener('touchstart', start, { passive: false });
    window.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('touchend', end);
  }

  function monChip(cid, side, idx, selected) {
    const c = CARD()[cid];
    if (!c) return '';
    const dead = side === 'pick' ? false : !PORT.units[side]?.[idx]?.alive;
    const clickable = side === 'pick' || (side === 'p' && PORT.phase === PH.throw && !dead);
    const els = (c.el || []).map(e => `<i style="--ec:${EL()[e]?.c || '#fff'}" title="${EL()[e]?.n || e}"></i>`).join('');
    const attrs = clickable
      ? `data-a="pfmon" data-v="${side === 'pick' ? cid : idx}"`
      : 'disabled';
    return `<button type="button" class="pf-mon ${selected ? 'on' : ''} ${dead ? 'dead' : ''}" ${attrs}>
      <span class="pf-pic"><img src="${kSrc(cid)}" alt="" loading="lazy" onerror="this.src='${pSrc(cid)}'"></span>
      <span class="pf-mn">${esc(c.n)}</span>
      <span class="pf-ms">Pod ${c.pod} · ${esc(TR()[c.tr]?.n || '')}</span>
      <span class="pf-els">${els}</span>
    </button>`;
  }

  function handHTML(side) {
    return PORT.hand[side].map((ref, i) => {
      const c = cardOf(ref);
      const on = side === 'p' && PORT.selectedCard === i;
      return `<button type="button" class="pf-card ${ref.kind} ${on ? 'on' : ''}" data-a="pfhand" data-v="${i}" ${side !== 'p' || PORT.phase !== PH.place ? 'disabled' : ''}>
        <em>${ref.kind === 'arma' ? 'ARMA' : 'MAPA'}</em>
        <b>${esc(c?.n || '?')}</b>
        <small>${esc(describePortalCard(ref))}</small>
      </button>`;
    }).join('');
  }

  function boardHTML() {
    return PORT.board.map((cell, i) => {
      const c = cell.card ? cardOf(cell.card) : null;
      const cap = cell.capturedBy;
      return `<button type="button" class="pf-cell ${cell.card ? 'has' : 'empty'} ${cap ? 'cap-' + cap : ''}" data-a="pfcell" data-v="${i}">
        ${c ? `<span class="pf-kind">${cell.card.kind === 'arma' ? '⚔' : '🗺'}</span><b>${esc(c.n)}</b><small>${esc(describePortalCard(cell.card))}</small>` : '<span class="pf-ph">Portal vazio</span>'}
        <span class="pf-toks">
          ${cell.monP ? `<img class="tok p" src="${kSrc(cell.monP)}" alt="">` : ''}
          ${cell.monA ? `<img class="tok a" src="${kSrc(cell.monA)}" alt="">` : ''}
        </span>
        ${cap ? `<i class="pf-flag ${cap}"></i>` : ''}
      </button>`;
    }).join('');
  }

  function renderPortal() {
    const root = $('#pfRoot');
    if (!root) return;
    if (PORT.phase === PH.pick) {
      root.innerHTML = `
        <div class="pf-pick">
          <div class="bhead"><h2>Campo de Portais</h2><button class="btn" data-a="menu">Menu</button></div>
          <p class="pf-lead">Monte um time de <b>3 criaturas</b> (como no Chaotic). Depois, coloque cartas de portal e arremesse seus monstros no campo — quem capturar <b>3 portais</b> ou derrotar o time rival vence.</p>
          <div class="pf-sel">Selecionadas: <b>${PORT.team.length}/3</b></div>
          <div class="pf-grid pick">${CRI().map(c => monChip(c.id, 'pick', 0, PORT.team.includes(c.id))).join('')}</div>
          <div class="pf-actions"><button class="btn pri big" data-a="pfstart" ${PORT.team.length === 3 ? '' : 'disabled'}>Entrar no campo</button></div>
        </div>`;
      return;
    }

    const battle = PORT.lastBattle;
    root.innerHTML = `
      <div class="pf-play">
        <div class="bhead">
          <h2>Campo de Portais</h2>
          <div class="pf-score"><span class="p">Você ${PORT.scores.p}</span><span class="vs">×</span><span class="a">IA ${PORT.scores.a}</span></div>
          <button class="btn" data-a="pfquit">Sair</button>
        </div>
        <p class="pf-msg" id="pfMsg">${esc(PORT.msg)}</p>
        <div class="pf-stage">
          <div class="pf-side a">
            <h3>IA</h3>
            <div class="pf-bench">${PORT.units.a.map((u, i) => monChip(u.cid, 'a', i, false)).join('')}</div>
            <div class="pf-hand ai">${handHTML('a')}</div>
          </div>
          <div class="pf-mid">
            <div class="pf-board" id="pfBoard">${boardHTML()}</div>
            <div class="pf-fly" id="pfFly" hidden></div>
            ${battle ? `<div class="pf-battle"><div><img src="${kSrc(battle.atk.cid)}"><b>${esc(CARD()[battle.atk.cid]?.n || '')}</b><em>${battle.atk.pow}</em></div><span>VS</span><div><img src="${kSrc(battle.def.cid)}"><b>${esc(CARD()[battle.def.cid]?.n || '')}</b><em>${battle.def.pow}</em></div></div>` : ''}
          </div>
          <div class="pf-side p">
            <h3>Você</h3>
            <div class="pf-bench">${living('p').length ? PORT.units.p.map((u, i) => monChip(u.cid, 'p', i, PORT.selectedMon === i)).join('') : ''}</div>
            <div class="pf-hand">${handHTML('p')}</div>
            <div class="pf-aim ${PORT.phase === PH.throw ? 'show' : ''}" id="pfAim">
              <i id="pfArrow"></i>
              <span id="pfAimTip">Arraste para mirar e solte</span>
            </div>
          </div>
        </div>
        ${PORT.phase === PH.over ? `<div class="pf-over"><h3>${PORT.scores.p >= 3 || living('a').length === 0 ? 'Vitória!' : 'Derrota'}</h3><p>${esc(PORT.msg)}</p><div class="row"><button class="btn pri" data-a="portal">Jogar de novo</button><button class="btn" data-a="menu">Menu</button></div></div>` : ''}
      </div>`;
    // rebind aim after re-render
    const pad = $('#pfAim');
    if (pad) pad._bound = false;
    bindThrowPad();
    // fix mon chips for dead ones in player bench — show all with state
    if (PORT.phase !== PH.pick) {
      const benchP = root.querySelector('.pf-side.p .pf-bench');
      if (benchP) benchP.innerHTML = PORT.units.p.map((u, i) => monChip(u.cid, 'p', i, PORT.selectedMon === i)).join('');
    }
  }

  function handleAction(a, v, e) {
    if (a === 'portal') { openPortalMode(); return true; }
    if (a === 'pfstart') { startPortalMatch(); return true; }
    if (a === 'pfquit') {
      openModalQuit();
      return true;
    }
    if (a === 'pfhand') { onSelectHand(+v); return true; }
    if (a === 'pfcell') { onSelectCell(+v); return true; }
    if (a === 'pfmon') {
      if (PORT.phase === PH.pick) togglePick(v);
      else if (PORT.phase === PH.throw) onSelectMon(+v);
      else if (PORT.phase === PH.pick) togglePick(v);
      return true;
    }
    if (a === 'pfagain') { openPortalMode(); return true; }
    return false;
  }

  function openModalQuit() {
    const m = $('#modal');
    if (!m) { portalShow('menu'); return; }
    m.hidden = false;
    m.innerHTML = `<div class="box"><h2>Sair do Campo de Portais?</h2><p>A partida atual será perdida.</p><div class="row"><button class="btn pri" data-a="menu">Sair para o menu</button><button class="btn" data-a="close">Continuar</button></div></div>`;
  }

  // Hook into global click without breaking existing switch — capture phase
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (!b || b.disabled) return;
    const a = b.dataset.a;
    if (!a || !a.startsWith('pf') && a !== 'portal') return;
    // portal + pf* handled here; stop main handler for pf* to avoid fallthrough issues
    if (handleAction(a, b.dataset.v, e)) {
      if (a.startsWith('pf')) e.stopImmediatePropagation();
    }
  }, true);

  // Also allow picking via clicking mon buttons in pick phase that use data-a=pfmon with cid
  // When menu "portal" fires, main switch may not know it — we handle in capture.

  // Patch show/render after boot
  function patchGame() {
    const dh = DH();
    if (!dh.show || dh._portalPatched) return;
    const origShow = dh.show;
    dh.show = function (scr) {
      if (scr === 'portal') { portalShow('portal'); return; }
      // hide portal when leaving
      const p = $('#s-portal');
      if (p) p.hidden = true;
      return origShow.apply(this, arguments);
    };
    dh.openPortalMode = openPortalMode;
    dh.PORT = PORT;
    dh._portalPatched = true;
  }

  function waitBoot() {
    if (window.__DH && window.__DH.show) { patchGame(); return; }
    setTimeout(waitBoot, 50);
  }
  waitBoot();

  window.__PORTAL = { open: openPortalMode, render: renderPortal, PORT, handleAction };
})();
