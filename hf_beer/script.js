/* ============================================================
   ASCII Bierglas — Blasen-Animation
   ------------------------------------------------------------
   Das Glas besteht aus 25 Textzeilen. Zeile 1-7 (Rand + Schaum)
   und Zeile 25 (Boden) sind statisch. Zeile 8-24 sind das Bier:
   diese Zeilen werden alle 160 ms neu gerendert, wobei die
   Blasen (o, O, °) Zeichen fuer Zeichen nach oben wandern,
   unten neu entstehen und an der Schaumoberkante "verpoppen".
   ============================================================ */

'use strict';

/* ---------- Geometrie ---------- */

var BEER_TOP    = 8;   // erste Bierzeile (direkt unter dem Schaum)
var BEER_BOTTOM = 24;  // letzte Bierzeile (Konus)
var IN_LEFT     = 8;   // Inneres der Wandzeilen: Spalten 8-37
var IN_RIGHT    = 37;
var TA_LEFT     = 9;   // Inneres der Konuszeile: Spalten 9-36
var TA_RIGHT    = 36;

var TARGET   = 12;     // gewuenschte Anzahl Blasen
var TICK_MS  = 160;    // Animations-Takt
var CHARS    = ['o', 'O', '°'];

/* Farbe der Bierbänder je Zeile (hell oben -> tief unten) */
var BANDS = {
  8:'b1',  9:'b1',
  10:'b2', 11:'b2', 12:'b2',
  13:'b3', 14:'b3', 15:'b3', 16:'b3',
  17:'b4', 18:'b4', 19:'b4', 20:'b4',
  21:'b5', 22:'b5', 23:'b5',
  24:'b6'
};

/* Fixe Zeichen im Bier: Glasreflexe, Kondens, Schaumtropfen */
var OVERLAYS = {
  8:  [ {col:11, ch:'|', cls:'hl'}, {col:13, ch:'~', cls:'dr'},
        {col:30, ch:'~', cls:'dr'}, {col:34, ch:'|', cls:'hl'} ],
  9:  [ {col:11, ch:'|', cls:'hl'}, {col:13, ch:'~', cls:'dr'},
        {col:30, ch:'o', cls:'dr'}, {col:34, ch:'|', cls:'hl'} ],
  10: [ {col:11, ch:'|', cls:'hl'}, {col:13, ch:'o', cls:'dr'},
        {col:34, ch:'|', cls:'hl'} ],
  11: [ {col:11, ch:'|', cls:'hl'}, {col:34, ch:'|', cls:'hl'} ],
  12: [ {col:11, ch:'|', cls:'hl'}, {col:14, ch:'.', cls:'hl'},
        {col:34, ch:'|', cls:'hl'} ],
  13: [ {col:11, ch:'|', cls:'hl'}, {col:34, ch:'|', cls:'hl'} ],
  14: [ {col:11, ch:'|', cls:'hl'}, {col:34, ch:'|', cls:'hl'} ],
  15: [ {col:29, ch:'.', cls:'hl'} ],
  19: [ {col:12, ch:'.', cls:'hl'} ],
  21: [ {col:33, ch:'.', cls:'hl'} ]
};

/* Statische Zeilen: Rand-Ellipse, Schaum, Frontbogen, Boden */
var STATIC = {
  1: '               <span class="fc">o</span>  <span class="fc">°</span>  <span class="fp">O</span>  <span class="fc">°</span>  <span class="fc">o</span>',
  2: '           <span class="g1">.-</span><span class="fc">~°~O~°~O~°~O~°~O~°</span><span class="g1">-.</span>',
  3: '        <span class="g1">,\'</span><span class="f1">  <span class="fx">°</span>  <span class="fx">O</span>  <span class="fx">°</span>  <span class="fx">o</span>  <span class="fx">°</span>  <span class="fx">O</span>  <span class="fx">°</span> </span><span class="g1">`,`</span>',
  4: '       <span class="g1">/</span><span class="f1">  <span class="fx">o</span>  <span class="fx">°</span>  <span class="fx">O</span>  <span class="fx">°</span>  <span class="fx">o</span>  <span class="fx">°</span>  <span class="fx">O</span>  <span class="fx">°</span>  <span class="fx">o</span> </span><span class="g1">\\</span>',
  5: '      <span class="g1">|</span><span class="f2">  <span class="fx">°</span>  <span class="fx">o</span>  <span class="fx">°</span>  <span class="fx">O</span>  <span class="fx">o</span>  <span class="fx">°</span>  <span class="fx">O</span>  <span class="fx">°</span>  </span><span class="g1">|</span>',
  6: '     <span class="g1">|</span><span class="f3">  <span class="fx">~~~~~~~~~~~~~~~~~~~~~~~~~~~~</span>  </span><span class="g1">|</span>',
  7: '      <span class="g3">\\______________________________/</span>',
  25:'        <span class="g3">\\__________________________/</span>'
};

/* ---------- Blasen-Simulation ---------- */

var bubbles = [];
var tick = 0;

function key(row, col) { return row + ':' + col; }

function interior(row) {
  return row === BEER_BOTTOM ? [TA_LEFT, TA_RIGHT] : [IN_LEFT, IN_RIGHT];
}

/* Neue Blase am Boden des Glases erzeugen */
function spawn(occupied, rowHint) {
  for (var tries = 0; tries < 12; tries++) {
    var row = (rowHint !== undefined) ? rowHint
            : (Math.random() < 0.6 ? BEER_BOTTOM : BEER_BOTTOM - 1);
    var range = interior(row);
    var col = range[0] + Math.floor(Math.random() * (range[1] - range[0] + 1));
    if (!occupied.has(key(row, col))) {
      var b = {
        row:   row,
        col:   col,
        ch:    CHARS[Math.floor(Math.random() * CHARS.length)],
        every: Math.random() < 0.25 ? 2 : 1   /* manche Blasen langsamer */
      };
      occupied.add(key(row, col));
      return b;
    }
  }
  return null;
}

/* Ein Animationstick: alle Blasen eine Zeile hoch, leicht driftend */
function step() {
  tick++;
  var current = new Set(bubbles.map(function (b) { return key(b.row, b.col); }));
  var next = new Set();

  bubbles.forEach(function (b) {
    /* aufsteigen */
    if (tick % b.every === 0) {
      var nr = b.row - 1;
      if (nr < BEER_TOP) { b.dead = true; return; }   /* an der Schaumkante verpopt */
      var k = key(nr, b.col);
      if (!current.has(k) && !next.has(k)) b.row = nr;
    }
    /* seitliches Wabern */
    if (!b.dead && Math.random() < 0.3) {
      var range = interior(b.row);
      var nc = b.col + (Math.random() < 0.5 ? -1 : 1);
      if (nc >= range[0] && nc <= range[1]) {
        var k2 = key(b.row, nc);
        if (!current.has(k2) && !next.has(k2)) b.col = nc;
      }
    }
    if (!b.dead) next.add(key(b.row, b.col));
  });

  bubbles = bubbles.filter(function (b) { return !b.dead; });
  while (bubbles.length < TARGET) {
    var nb = spawn(next);
    if (!nb) break;
    bubbles.push(nb);
  }
  render();
}

/* ---------- Rendering ---------- */

function renderBeerRow(r) {
  var isTaper = (r === BEER_BOTTOM);
  var lo = isTaper ? TA_LEFT  : IN_LEFT;
  var hi = isTaper ? TA_RIGHT : IN_RIGHT;
  var width = hi - lo + 1;

  /* Zellbelegung: null = Leerzeichen, sonst Zeichen + Farbklasse */
  var cells = new Array(width).fill(null);
  (OVERLAYS[r] || []).forEach(function (o) { cells[o.col - lo] = o; });
  bubbles.forEach(function (b) {
    if (b.row === r) cells[b.col - lo] = { ch: b.ch, cls: 'bub' };
  });

  var inside = '';
  var buf = '';
  for (var i = 0; i < width; i++) {
    var c = cells[i];
    if (c) {
      if (buf) { inside += buf; buf = ''; }
      inside += '<span class="' + c.cls + '">' + c.ch + '</span>';
    } else {
      buf += ' ';
    }
  }
  inside += buf;

  var lead  = isTaper ? '       ' : '      ';
  var wallL = isTaper ? '<span class="g2">\\</span>' : '<span class="g1">|</span>';
  var wallR = isTaper ? '<span class="g2">/</span>' : '<span class="g1">|</span>';
  return lead + wallL + '<span class="' + BANDS[r] + '">' + inside + '</span>' + wallR;
}

function render() {
  var lines = [];
  for (var r = 1; r <= 25; r++) {
    if (r >= BEER_TOP && r <= BEER_BOTTOM) lines.push(renderBeerRow(r));
    else lines.push(STATIC[r]);
  }
  glass.innerHTML = lines.join('\n');
}

/* ---------- Start ---------- */

var glass = document.getElementById('glass');

/* Startbestand: Blasen ueber die ganze Bierhoehe verteilen */
(function seed() {
  var occupied = new Set();
  for (var i = 0; i < TARGET; i++) {
    var row = BEER_TOP + Math.floor(Math.random() * (BEER_BOTTOM - BEER_TOP + 1));
    var b = spawn(occupied, row);
    if (b) bubbles.push(b);
  }
})();

var reducedMotion = window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reducedMotion) {
  render();                          /* ein statisches Bild */
} else {
  render();
  setInterval(step, TICK_MS);
}
