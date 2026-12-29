import {stepContext} from './narasi.mjs';

// All state sent to the host is keyed by the printed question ID.
// The exercises contain no solutions. Only the caller can supply a verdict.
function el(tag, cls, ...children) {
  const node = document.createElement(tag);
  node.className = cls;
  node.append(...children.filter(child => child != null));
  return node;
}
const box = (cls, ...children) => el('div', cls, ...children);
const span = (cls, ...children) => el('span', cls, ...children);
const named = (node, name) => {
  node.setAttribute('aria-label', name);
  return node;
};
const mark = (node, yes) => node.setAttribute('aria-pressed', String(yes));
const str = value => String(value ?? '');
const list = (value, n) => Array.from({length: n}, (_, i) => str(value?.[i]));
const letters = 'ABC';
function button(label, fn, cls = '') {
  const b = el('button', 'ln-btn ' + cls, label);
  b.type = 'button';
  b.addEventListener('click', fn);
  return b;
}
function answer(label, value, change, mode = 'numeric') {
  const input = named(el('input', 'ln-answer'), label);
  input.type = 'text';
  input.inputMode = mode;
  input.spellcheck = false;
  input.autocomplete = 'off';
  input.autocapitalize = 'off';
  input.maxLength = 48;
  input.value = str(value);
  input.addEventListener('input', () => change(input.value));
  return input;
}
function buttons(options, selected, save, label, keys = options.map(str)) {
  const group = named(box('ln-options'), label);
  group.setAttribute('role', 'group');
  const choices = options.map((item, i) => {
    const b = button(item, () => {
      choices.forEach((opt, j) => mark(opt, i === j));
      save(keys[i]);
    });
    mark(b, keys[i] === selected);
    return b;
  });
  group.append(...choices);
  return group;
}
function entry(q, index, answers, onChange, results) {
  const ordinal = 'Soal ' + (index + 1);
  const card = named(el('section', 'ln-item'), ordinal);
  card.dataset.questionId = q.id;
  const verdict = span('ln-verdict');
  verdict.setAttribute('role', 'status');
  function result(value) {
    const evaluated = typeof value === 'boolean';
    card.classList.toggle('ln-good', value === true);
    card.classList.toggle('ln-retry', value === false);
    verdict.textContent = evaluated ? (value ? 'Tepat' : 'Coba lagi') : '';
  }
  result(results?.[q.id]);
  const save = value => {
    result();
    onChange(q.id, value);
  };
  const top = box('ln-top', span('ln-no', index + 1), verdict);
  return {q, index, ordinal, card, verdict, top, verified: results?.[q.id] === true, value: answers?.[q.id], save};
}

// The ten-frame can also be used as a counting aid with the keyboard.
function frame({q, value, save, ordinal}, kind) {
  const drawing = kind === 'draw';
  const filling = kind === 'fill';
  const taking = q.change < 0;
  const n = q.capacity ?? (q.grid ? q.grid[0] * q.grid[1] : 10);
  const fixed = q.start ?? q.filled ?? 0;
  const start = filling ? 0 : fixed;
  const row = box('ln-frame');
  const status = span('ln-count');
  status.setAttribute('role', 'status');
  const field = answer(ordinal + ', hasil', value, v => {
    restore(v);
    save(v);
  });
  const selected = new Set();
  const cells = Array.from({length: n}, (_, i) => {
    const cell = button(span('ln-dot'), () => {
      if (selected.has(i)) selected.delete(i);
      else selected.add(i);
      const total = String(start + (taking ? -1 : 1) * selected.size);
      field.value = total;
      paint();
      save(total);
    }, 'ln-cell');
    const original = i < fixed;
    cell.classList.toggle('ln-original', original);
    cell.disabled = taking ? !original : original;
    return cell;
  });
  function paint() {
    cells.forEach((c, i) => {
      const active = selected.has(i);
      const dot = i < fixed || active;
      c.classList.toggle('ln-solid', dot);
      c.classList.toggle('ln-crossed', taking && active);
      if (!c.disabled) mark(c, active);
      const state = taking && active ? 'dicoret' : dot ? 'terisi' : 'kosong';
      named(c, 'Petak ' + (i + 1) + ' ' + state);
    });
    status.textContent = selected.size + (taking ? ' dicoret' : filling ? ' ditambahkan' : ' titik baru');
  }
  function restore(v) {
    selected.clear();
    const added = (Number(v) - start) * (taking ? -1 : 1);
    if (str(v) && Number.isInteger(added) && added >= 0 && added <= cells.filter(c => !c.disabled).length) {
      for (let j = 0; j < added; j++) selected.add(taking ? fixed - j - 1 : fixed + j);
    }
    paint();
  }
  row.append(...cells);
  restore(value);
  const op = filling ? '+' : q.change > 0 ? '+' : '−';
  const prompt = drawing ? box('ln-target', 'Isi ', span('ln-numeral', q.target), ' titik')
    : box('ln-equation', fixed, op, filling ? field : Math.abs(q.change), '=', filling ? n : field);
  const note = drawing ? 'Ketuk petak untuk menggambar titik.' : taking ? 'Ketuk titik untuk mencoretnya.' : 'Ketuk petak kosong untuk menambah titik.';
  return box('ln-manipulate', prompt, row, status, span('ln-small', note));
}
function cubes(count, take, colour = '') {
  const group = box('ln-cubes ' + colour);
  group.style.setProperty('--ln-cols', Math.min(5, count));
  for (let i = 0; i < count; i++) {
    const b = button(span('ln-cube'), () => {
      mark(b, b.getAttribute('aria-pressed') !== 'true');
    }, 'ln-block' + (take ? ' ln-take' : ''));
    mark(b, false);
    named(b, (take ? 'Coret balok ' : 'Tandai balok ') + (i + 1));
    group.append(b);
  }
  return group;
}
function countBlocks({q, value, save, ordinal}, kind) {
  if (kind === 'count') return box('ln-manipulate', cubes(q.blocks), buttons(q.options, str(value), save, ordinal));
  const take = q.change < 0;
  const drawing = box('ln-groups', cubes(q.start, take));
  if (!take) {
    if (q.start + q.change > 5) drawing.classList.add('ln-large-groups');
    drawing.append(span('ln-plus', '+'), cubes(q.change, false, 'ln-second'));
  }
  return box('ln-manipulate', drawing,
    box('ln-equation', q.start, take ? '−' : '+', Math.abs(q.change), '=', answer(ordinal, value, save)),
    span('ln-small', take ? 'Ketuk balok untuk mencoretnya.' : 'Ketuk balok yang sudah kamu hitung.'));
}
// Manipulatives mirror the printed givens. None read the answer key or change scoring.
function markers(count, cls = '') {
  const group = span('ln-markers ' + cls);
  group.setAttribute('aria-hidden','true');
  for (let i=0; i<count; i++) group.append(span('ln-marker'));
  return group;
}
function placeValue(value) {
  const groups = span('ln-place');
  for (let i=0; i<Math.floor(value/10); i++) groups.append(markers(10,'ln-ten'));
  if (value % 10) groups.append(markers(value % 10, 'ln-ones'));
  return span('ln-place-label', value, groups);
}
function modelCalc(expression, equation) {
  const [a, op, b] = expression.split(' ');
  if (op === '−') {
    return box('ln-manipulate', cubes(Number(a),true),
      span('ln-small','Ketuk balok untuk mencoretnya.'),equation);
  }
  const first = markers(Number(a),'ln-add');
  const second = markers(Number(b),'ln-add ln-add-right');
  return box('ln-manipulate',box('ln-two-groups',first,span('ln-plus','+'),second),equation);
}
function ribbon(length, max, gold = false) {
  const strip = span('ln-ribbon' + (gold ? ' ln-gold-ribbon' : ''));
  strip.setAttribute('aria-hidden','true');
  strip.style.width = (100 * Number(length) / max) + '%';
  strip.style.maxWidth = (14 * Number(length)) + 'px';
  for (let i=0; i<Number(length); i++) strip.append(span('ln-ribbon-unit'));
  return strip;
}
function clock(time) {
  const [hours, mins] = time.split('.').map(Number);
  const make = (tag, attributes) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg',tag);
    for (const [name,value] of Object.entries(attributes)) node.setAttribute(name,value);
    return node;
  };
  const drawing = make('svg',{viewBox:'0 0 60 60',class:'ln-clock','aria-hidden':'true'});
  drawing.append(make('circle',{cx:30,cy:30,r:28,fill:'#fffcf5',stroke:'#e5a428','stroke-width':3}));
  const hand = (degrees,start,end,width,stroke,kind) => make('line',{
    x1:30,y1:30-start,x2:30,y2:30-end,transform:'rotate('+degrees+' 30 30)',
    stroke, 'stroke-width':width,'stroke-linecap':'round', class:kind
  });
  for (let i=0; i<12; i++) {
    drawing.append(hand(30*i,i%3===0 ? 20 : 22,24,2,'#173551','ln-tick'));
  }
  drawing.append(hand(30*(hours%12)+mins/2,0,13,3.6,'#173551','ln-hour'),
    hand(6*mins,0,19,2.5,'#b34324','ln-minute'),
    make('circle',{cx:30,cy:30,r:2.5,fill:'#173551'}));
  return span('ln-clock-label',drawing,time);
}
function treasure({q,verified}) {
  // A counting aid stays separate from the child's own three answers.
  const display = named(box('ln-coins'), 'Benda untuk menghitung jumlah awal');
  display.setAttribute('role','group');
  const prompt = 'Ketuk benda untuk menghitung';
  const meter = span('ln-counted',prompt);
  meter.setAttribute('role','status');
  const values = [...Array(q.bags).fill(q.units_per_bag), ...Array(q.loose).fill(1)];
  if (verified) {
    meter.classList.add('complete');
    meter.textContent = values.join(' + ') + ' = ' + values.reduce((a,b)=>a+b,0) + ' keping';
  }
  const selected = new Set();
  for (const [i,n] of values.entries()) {
    if (i) display.append(span('ln-coin-plus','+'));
    const bag = i < q.bags;
    const label = bag ? `Kantong ${i+1}, isi ${n} keping` : `Keping lepas ${i+1-q.bags}, nilai 1`;
    const part = named(el('button','ln-piece',span(bag ? 'ln-bag' : 'ln-coin', n)),label);
    part.type = 'button';
    mark(part,false);
    part.addEventListener('click', () => {
      if (selected.has(i)) selected.delete(i);
      else selected.add(i);
      mark(part,selected.has(i));
      const amount = [...selected].reduce((sum,j)=>sum+values[j],0);
      const done = selected.size === values.length;
      meter.classList.toggle('complete',done);
      meter.textContent = done ? 'Awal = ' + amount + ' keping' :
        selected.size ? 'Terhitung ' + amount + ' keping' : prompt;
    });
    display.append(part);
  }
  return box('ln-treasure',display,meter);
}
function fractionBar(n, d) {
  const bar = box('ln-ruler');
  for (let j = 0; j < d; j++) bar.append(span(j < n ? 'ln-shaded' : ''));
  bar.setAttribute('role', 'img');
  return named(bar, n + ' petak berwarna dari ' + d + ' petak');
}
function fraction(value) {
  const [n, d] = value.split('/').map(Number);
  const ruler = fractionBar(n, d);
  const note = span('ln-caption', n + ' dari ' + d + ' bagian');
  const b = button(span('ln-frac-inner', value, ruler, note), () => {
    const shown = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(shown));
    note.hidden = !shown;
  }, 'ln-fraction');
  b.setAttribute('aria-expanded', 'false');
  note.hidden = true;
  return named(b, value + ', ketuk untuk membaca pecahan');
}

function arrow(op, direction = 'right') {
  const label = span('ln-change', op);
  if (str(op).startsWith('−')) label.classList.add('ln-minus');
  return span('ln-arrow ln-' + direction, label, span('ln-shaft'));
}
function route(e, sheet, ops = e.q.operations, save = e.save, prior = e.value, suffix = '') {
  const {q, ordinal} = e;
  const gold = sheet.kind === 'gold';
  const long = sheet.kind === 'trail';
  const checks = sheet.checkpoints || {};
  const count = ops.length + 1;
  const cols = long ? sheet.columns : count;
  const values = list(prior, ops.length + Number(gold));
  const road = box('ln-road' + (long ? ' ln-long' : ''));
  if (long) road.dataset.rows = Math.ceil(count / cols);
  road.style.setProperty('--ln-cols', cols);
  if (cols === 5) road.classList.add('ln-five');
  const mode = sheet.grade >= 4 && !long ? 'text' : 'numeric';
  function place(node, x, y) {
    node.style.gridColumn = x * 2 + 1;
    node.style.gridRow = y * 2 + 1;
    road.append(node);
  }
  for (let i = 0; i < count; i++) {
    const y = Math.floor(i / cols);
    const backwards = y % 2 === 1;
    const x = backwards ? cols - i % cols - 1 : i % cols;
    const ix = gold ? i : i - 1;
    if (i) {
      const turn = i % cols === 0;
      const direction = turn ? 'down' : backwards ? 'left' : 'right';
      const link = arrow(ops[i - 1], direction);
      if (turn && !x) link.classList.add('ln-near');
      if (turn && e.trail?.length) {
        const art = el('img','ln-trail-art');
        art.src = e.trail[(y-1) % e.trail.length];
        art.alt = '';
        art.style.gridColumn = x ? '1 / 3' : '-3 / -1';
        art.style.gridRow = y * 2;
        road.append(art);
      }
      place(link, turn ? x : x + (backwards ? 0.5 : -0.5), turn ? y - 0.5 : y);
    }
    let node;
    if (i === 0 && !gold) node = span('ln-stop ln-start', str(q.start));
    else if (Object.hasOwn(checks, i)) {
      values[ix] = str(checks[i]);
      node = named(span('ln-stop ln-check', checks[i]), 'Pos bantuan ' + checks[i]);
    } else {
      const label = ordinal + suffix + (i === 0 ? ', jumlah awal' : ', hasil langkah ' + i + ' setelah ' + ops[i - 1]);
      node = answer(label, values[ix], v => {
        values[ix] = v;
        save([...values]);
      }, mode);
      node.classList.add('ln-stop');
    }
    if (i === count - 1) node.classList.add('ln-finish');
    if (gold && (i === 0 || i === count - 1)) {
      const tag = i === 0 ? 'Awal' : 'Akhir';
      node = el('label','ln-stage',span('',tag),node);
    }
    place(node, x, y);
  }
  return road;
}
function routes(e, sheet) {
  const {q, value, save, ordinal} = e;
  if (sheet.kind === 'fork') {
    const state = {upper: list(value?.upper, 2), lower: list(value?.lower, 2), selected: str(value?.selected)};
    const result = box('ln-fork', box('ln-target', 'Tujuan', span('ln-numeral', q.target)));
    for (const [key, name] of [['upper','Jalur atas'], ['lower','Jalur bawah']]) {
      const saveList = v => {
        state[key] = v;
        save({...state});
      };
      result.append(span('ln-caption', name), route(e, sheet, q[key], saveList, state[key], ', ' + name));
    }
    result.append(span('ln-small', 'Pilih jalur yang mencapai tujuan.'),
      buttons(['Jalur atas', 'Jalur bawah'], state.selected, key => {
        state.selected = key;
        save({...state});
      }, ordinal, ['upper','lower']));
    return result;
  }
  const body = box('ln-journey');
  if (sheet.kind === 'gold') body.append(treasure(e));
  const context = stepContext(sheet, e.index);
  if (context) body.append(span('ln-caption',context));
  if (sheet.kind === 'bridge') {
    const sum = q.operations.reduce((n, v) => n + Number(v.replace('−','-')), 0);
    body.append(box('ln-equation', q.start, sum < 0 ? '−' : '+', Math.abs(sum)));
  }
  body.append(route(e, sheet));
  if (sheet.kind === 'trail' && Object.keys(sheet.checkpoints || {}).length) {
    body.append(span('ln-small', 'Cek hasilmu di pos kuning.'));
  }
  return body;
}
function signs({q, value, save, ordinal}) {
  const values = list(value, q.options.length);
  const row = box('ln-signs', span('ln-stop ln-start', q.nodes[0]));
  q.options.forEach((opts, i) => {
    const group = buttons(opts, values[i], v => {
      values[i] = v;
      save([...values]);
    }, ordinal + ', panah ' + (i + 1));
    group.append(arrow(''));
    row.append(group, span('ln-stop ln-start', q.nodes[i + 1]));
  });
  return row;
}
function reorder({q, value, save}, page) {
  const pool = q.values.map(str);
  const selected = list(value, pool.length).filter(v => pool.includes(v));
  const bank = box('ln-bank');
  const picked = box('ln-bank ln-picked');
  const reset = button('Ulangi urutan', () => { selected.length = 0; update(); }, 'ln-reset');
  const fractional = page === 241 || page === 243;
  if (fractional) bank.classList.add('ln-slices');
  if (page === 23) bank.classList.add('ln-carriages');
  if ([119,120,140,202].includes(page)) bank.classList.add('ln-lockers');
  const opts = pool.map(v => {
    const b = button(v, () => { selected.push(v); update(); });
    if (fractional) b.append(fractionBar(...v.split('/').map(Number)));
    return b;
  });
  const slots = pool.map((_, i) => button('', () => { selected.splice(i,1); update(); }));
  function redraw() {
    opts.forEach((b, i) => { b.disabled = selected.includes(pool[i]); });
    slots.forEach((b, i) => {
      b.disabled = selected[i] == null;
      b.textContent = selected[i] ?? '…';
      named(b, b.disabled ? 'Tempat ' + (i + 1) : 'Lepas ' + selected[i]);
    });
    reset.disabled = !selected.length;
  }
  function update() {
    redraw();
    save(list(selected, pool.length));
  }
  redraw();
  bank.append(...opts);
  picked.append(...slots);
  return box('ln-order', span('ln-small', 'Ketuk angka sesuai urutan.'), bank, picked, reset);
}
function check({q, value, save, ordinal}, mode) {
  const input = answer(ordinal + ', perbaikan', value?.correct, v => save({valid:false, correct:v}), mode);
  const correction = el('label', 'ln-equation ln-correction', 'Perbaikan', input);
  correction.hidden = value?.valid !== false;
  const group = buttons(['Benar', 'Salah'], value?.valid, valid => {
    correction.hidden = valid;
    save(valid ? {valid:true} : {valid:false, correct:input.value});
    if (!valid) input.focus();
  }, ordinal, [true, false]);
  return box('ln-judge', box('ln-equation', q.expression, '=', q.proposal), group, correction);
}
// Scratch notes are ephemeral. Keep them during regrading only while the
// same exercise container remains open, and never include them in answers.
const scratchByContainer = new WeakMap();
function words({q,value,save,ordinal,notes,picture}) {
  const work = el('details','ln-work',el('summary','','Ruang coret'));
  const scratch = named(el('textarea','ln-notes'), ordinal + ', catatan sementara');
  scratch.rows = 3;
  scratch.value = notes.get(q.id) || '';
  work.open = !!scratch.value;
  scratch.addEventListener('input', () => notes.set(q.id, scratch.value));
  scratch.placeholder = 'Tulis langkah hitungmu di sini.';
  work.append(scratch, span('ln-caption','Catatan ini hilang bila lembar ditutup.'));
  const label = el('label', 'ln-result', 'Jawaban', answer(ordinal + ', jawaban', value, save, 'text'));
  const prompt = el('p','ln-prompt',q.text);
  if (!picture) return box('ln-story', prompt, work, label);
  const art = el('img','ln-story-art');
  art.alt = '';
  art.width = 112;
  art.height = 112;
  art.src = picture;
  return box('ln-story', box('ln-story-lead', art, prompt), work, label);
}
function problem(e, sheet) {
  const {q,value,save,ordinal} = e;
  const mode = sheet.grade > 2 ? 'text' : 'numeric';
  switch (sheet.kind) {
    case 'chain': case 'fork': case 'trail': case 'gold': case 'bridge':
      return routes(e, sheet);
    case 'sign': return signs(e);
    case 'count': case 'blocks': return countBlocks(e, sheet.kind);
    case 'fill': case 'draw': case 'dots': return frame(e, sheet.kind);
    case 'pick': {
      const pair = [q.left,q.right];
      return buttons(pair.map(placeValue), str(value), save, ordinal, pair.map(str));
    }
    case 'story': return words(e);
    case 'order': return reorder(e,sheet.page);
    case 'judge': return check(e, mode);
    case 'choice': {
      const values = q.options.map((option,i) => span('ln-choice', span('ln-letter', letters[i]), option));
      const opts = buttons(values, value, save, ordinal, [...letters]);
      if (q.options.some(v => str(v).length > 4)) opts.classList.add('ln-stack');
      return box('ln-select', el('p','ln-prompt',q.text), opts);
    }
    case 'pattern': {
      const values = list(value, q.slots);
      const fields = values.map((v,i) => answer(ordinal + ', isian ' + (i+1), v, next => {
        values[i] = next;
        save([...values]);
      }, mode));
      return box('ln-pattern', box('ln-givens', ...q.values.map(n => span('ln-tile', n))), box('ln-next',...fields));
    }
    case 'gap':
      return box('ln-equation ln-gap', q.prefix && span('', q.prefix), answer(ordinal, value, save, mode), q.suffix && span('',q.suffix));
    case 'compare': {
      const bars = sheet.layout === 'fraction_bars';
      const part = v => {
        if (bars) return fraction(v);
        if (sheet.page === 78) return span('ln-side ln-model', v, markers(v,'ln-dot-row'));
        if (sheet.page === 124) return span('ln-side ln-model', v, ribbon(v,16));
        return span('ln-side',v);
      };
      const chosen = span('ln-symbol', value || '?');
      const opts = buttons(['<','=','>'], value, v => { chosen.textContent = v; save(v); }, ordinal);
      return box('ln-compare',box('ln-sides',part(q.left),chosen,part(q.right)),opts);
    }
    case 'calc': {
      const input = answer(ordinal, value, save, mode);
      if (sheet.layout !== 'column_arithmetic') {
        const equation = box('ln-equation',span('',q.expression),'=',input);
        return sheet.grade === 1 ? modelCalc(q.expression,equation) : equation;
      }
      const [a,op,b] = q.expression.split(' ');
      return box('ln-column',span('',a),box('ln-column-end',span('',op),span('',b)),input);
    }
    default: throw new Error('Jenis latihan belum tersedia.');
  }
}

function table(entries, sheet) {
  const wrap = box('ln-scroll');
  const table = named(el('table','ln-table'),sheet.title);
  const head = el('tr','');
  const shaded = sheet.layout === 'count_shaded';
  const headers = shaded ? ['Petak',sheet.headers.at(-1)] : sheet.headers;
  for (const title of headers) {
    const th = el('th','',title);
    th.scope = 'col';
    head.append(th);
  }
  const body = el('tbody','');
  for (const {q,ordinal,card,verdict,save,value} of entries) {
    const tr = named(el('tr',card.className),ordinal);
    tr.dataset.questionId = q.id;
    const values = shaded ? [fractionBar(q.cells[1], q.cells[0])] : q.cells;
    values.forEach((v,i) => {
      let cell = v;
      if ([186,229].includes(sheet.page) && /^\d{2}\.\d{2}$/.test(v)) cell = clock(v);
      if (sheet.page === 125) cell = span('ln-model',v,ribbon(v,10,i===1));
      if (sheet.page === 129) cell = span('ln-model',v,markers(v,'ln-gold-coins'));
      tr.append(el('td','',cell));
    });
    const input = answer(ordinal + ', ' + headers.at(-1),value,v => {
      tr.classList.remove('ln-good','ln-retry');
      save(v);
    },sheet.grade < 2 ? 'numeric' : 'text');
    tr.append(el('td','',input,verdict));
    body.append(tr);
  }
  table.append(el('thead','',head),body);
  wrap.append(table);
  return wrap;
}

// The two lists have equally tall rows. SVG coordinates stay aligned with
// their centres even when the text wraps or the phone changes orientation.
function match(entries, sheet) {
  const values = entries.map(e => str(e.value));
  const n = entries.length;
  const links = box('ln-links');
  const status = span('ln-small', 'Pilih kiri, lalu pasangannya di kanan.');
  status.setAttribute('role','status');
  const right = sheet.options.map(str);
  let active = null;
  const a = [], b = [];
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('aria-hidden','true');
  svg.setAttribute('viewBox', '0 0 100 ' + (n*100));
  svg.setAttribute('preserveAspectRatio','none');
  links.append(svg);
  links.style.setProperty('--ln-size', n);
  function link(i, v) {
    values[i] = v;
    entries[i].save(v);
  }
  function paint() {
    svg.replaceChildren();
    entries.forEach(({q},i) => {
      const j = right.indexOf(values[i]);
      mark(a[i], active === i);
      named(a[i], q.expression + (j < 0 ? '' : ', terhubung ke ' + values[i]));
      a[i].classList.toggle('ln-paired',j >= 0);
      if (j < 0) return;
      const path = document.createElementNS(svgNS,'path');
      const y = i*100+50, z = j*100+50;
      path.setAttribute('d', 'M0 ' + y + ' C35 ' + y + ' 65 ' + z + ' 100 ' + z);
      path.setAttribute('vector-effect','non-scaling-stroke');
      if (active === i) path.setAttribute('class','ln-bright');
      svg.append(path);
    });
    b.forEach((btn,j) => {
      const i = values.indexOf(right[j]);
      btn.classList.toggle('ln-paired', i >= 0);
      btn.disabled = active === null;
      btn.firstChild.textContent = i < 0 ? '' : i+1;
      named(btn, right[j] + (i < 0 ? '' : ', terhubung ke soal ' + (i+1)));
    });
  }
  entries.forEach(({q,card,verdict},i) => {
    const left = button(span('ln-linktext',span('ln-letter',i+1),q.expression),() => {
      active = active === i ? null : i;
      status.textContent = active == null ? 'Pilih soal di kiri.' : 'Pilih pasangan untuk soal ' + (i+1) + '.';
      paint();
    });
    const option = button(span('ln-linkindex'), () => {
      if (active == null) return;
      const taken = values.indexOf(right[i]);
      if (taken >= 0 && taken !== active) link(taken,'');
      const clear = taken === active;
      link(active, clear ? '' : right[i]);
      status.textContent = 'Soal ' + (active+1) + (clear ? ' dilepas.' : ' dipasangkan ke ' + right[i] + '.');
      active = null;
      paint();
    },'ln-option');
    option.append(span('',right[i]));
    a.push(left);
    b.push(option);
    card.append(left,verdict);
    links.append(card,option);
  });
  paint();
  return box('ln-match',status,links,span('ln-caption','Ketuk lagi untuk melepas pasangan.'));
}

export function renderLatihan(container, sheet, answers = {}, onChange = () => {}, results = {}, pictures = {}) {
  const body = box('ln-list');
  body.dataset.kind = sheet.kind;
  body.classList.toggle('ln-early', sheet.grade <= 1);
  const entries = sheet.questions.map((q,i) => entry(q,i,answers,onChange,results));
  if (sheet.kind === 'trail') {
    for (const e of entries) e.trail = pictures.trail;
  }
  if (sheet.kind === 'story') {
    const notes = scratchByContainer.get(container) || new Map();
    scratchByContainer.set(container, notes);
    for (const e of entries) {
      e.notes = notes;
      e.picture = pictures.rows?.[e.index];
    }
  }
  if (sheet.kind === 'match') body.append(match(entries,sheet));
  else if (sheet.kind === 'table') body.append(table(entries,sheet));
  else {
    for (const e of entries) {
      e.card.append(e.top,problem(e,sheet));
      body.append(e.card);
    }
  }
  container.classList.add('latihan');
  container.replaceChildren(body);
}
