import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderLatihan} from '../web/latihan.mjs';
import {checkWorksheet} from '../server/grading.mjs';

const load = path => JSON.parse(readFileSync(new URL(path, import.meta.url),'utf8'));
const {worksheets} = load('../web/buku.json');
const keys = load('../server/kunci.json');

// Only the DOM features used by the worksheet renderer. The tests exercise
// real event handlers and submission shapes without an installed browser.
class Element {
  constructor(tag) {
    this.tag = tag;
    this.children = [];
    this.attrs = new Map();
    this.events = new Map();
    this.dataset = {};
    this.style = {setProperty() {}};
    this.classes = new Set();
    this.classList = {
      add: (...items) => items.forEach(v=>this.classes.add(v)),
      remove: (...items) => items.forEach(v=>this.classes.delete(v)),
      toggle: (name,yes) => yes ? this.classes.add(name) : this.classes.delete(name),
    };
  }
  set className(value) { this.classes = new Set(value.split(/\s+/)); }
  get className() { return Array.from(this.classes).join(' '); }
  setAttribute(k,v) { this.attrs.set(k,String(v)); }
  getAttribute(k) { return this.attrs.get(k) ?? null; }
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) { this.children = items; }
  get firstChild() { return this.children[0]; }
  get textContent() { return this.children.map(child=>child.textContent ?? child).join(''); }
  set textContent(value) { this.replaceChildren(String(value)); }
  addEventListener(name, fn) { this.events.set(name,fn); }
  focus() {}
  click() {
    assert.ok(!this.disabled, 'Disabled button: ' + this.textContent);
    this.events.get('click')();
  }
  fill(value) { this.value = String(value); this.events.get('input')(); }
  walk() { return [this,...this.children.filter(c=>c instanceof Element).flatMap(c=>c.walk())]; }
  find(cls) { return this.walk().filter(n=>n.classes.has(cls)); }
  querySelector(q) { return this.find(q.slice(1))[0]; }
}
globalThis.document = {createElement:tag=>new Element(tag),createElementNS:(_,tag)=>new Element(tag)};

function setup(sheet,answers={},results={}) {
  const root = new Element('div');
  renderLatihan(root,sheet,answers,(id,v)=>{answers[id]=v;},results);
  return {answers,root};
}
function interact(sheet,q,i,card,root) {
  const key = keys[sheet.id][q.id];
  const inputs = card.find('ln-answer');
  const choices = card.find('ln-btn');
  switch(sheet.kind) {
    case 'order': {
      const options = card.find('ln-bank')[0].find('ln-btn');
      key.forEach(n=>options.find(b=>b.textContent===String(n)).click());
      break;
    }
    case 'choice': choices['ABC'.indexOf(key)].click(); break;
    case 'match':
      choices[0].click();
      root.find('ln-option')[sheet.options.map(String).indexOf(String(key))].click();
      break;
    case 'judge':
      choices[key.valid?0:1].click();
      if(!key.valid) inputs[0].fill(key.correct);
      break;
    case 'fill': case 'draw': case 'dots': {
      const count = sheet.kind==='dots' ? Math.abs(q.change) : Number(key);
      card.find('ln-cell').filter(n=>!n.disabled).slice(0,count).forEach(c=>c.click());
      break;
    }
    case 'pick': case 'count': case 'compare':
      card.find('ln-options')[0].find('ln-btn').find(b=>b.textContent===String(key)).click();
      break;
    case 'sign':
      card.find('ln-options').forEach((group,k)=>group.find('ln-btn').find(b=>b.textContent===key[k]).click());
      break;
    case 'fork':
      inputs.forEach((field,i)=>field.fill([...key.upper,...key.lower][i]));
      choices[key.selected==='upper'?0:1].click();
      break;
    case 'trail': {
      let n = 0;
      key.forEach((v,j)=>{ if(!Object.hasOwn(sheet.checkpoints,j+1)) inputs[n++].fill(v); });
      break;
    }
    case 'pattern': case 'chain': case 'gold': case 'bridge':
      inputs.forEach((field,j)=>field.fill(key[j]));
      break;
    default: inputs[0].fill(key);
  }
}

test('all printed activities can be answered through their rendered controls and reopened',()=>{
  const kinds = new Set();
  for(const sheet of Object.values(worksheets)) {
    kinds.add(sheet.kind);
    const {answers,root} = setup(sheet);
    const cards = root.find('ln-item');
    assert.equal(cards.length,sheet.questions.length,sheet.id);
    sheet.questions.forEach((q,i)=>{
      assert.equal(cards[i].dataset.questionId,q.id);
      interact(sheet,q,i,cards[i],root);
    });
    const result = checkWorksheet(worksheets,keys,{id:sheet.id,answers});
    assert.equal(result.correct,result.total,sheet.id);
    const restored = setup(sheet,answers,result.results);
    assert.equal(restored.root.find('ln-good').length,sheet.questions.length,sheet.id);
    assert.deepEqual(restored.root.find('ln-answer').map(n=>n.value),root.find('ln-answer').map(n=>n.value));
  }
  assert.equal(kinds.size,22);
});
test('editing one question only clears its own verdict, including a wrong answer of zero',()=>{
  const sheet=worksheets['JA1-TK-01-08'];
  const [a,b,c]=sheet.questions;
  const {root,answers}=setup(sheet,{[c.id]:'0'},{[a.id]:true,[b.id]:false,[c.id]:true});
  assert.equal(root.find('ln-answer')[2].value,'0');
  root.find('ln-answer')[1].fill(0);
  assert.equal(answers[b.id],'0');
  assert.equal(root.find('ln-good').length,2);
  assert.equal(root.find('ln-retry').length,0);
});
test('in a matching exercise a shared option moves to the new item',()=>{
  const sheet=worksheets['JA1-TK-03-03'];
  const {root,answers}=setup(sheet);
  for(const card of root.find('ln-item').slice(0,2)){
    card.find('ln-btn')[0].click();
    root.find('ln-option')[0].click();
  }
  assert.equal(answers[sheet.questions[0].id],'');
  assert.equal(answers[sheet.questions[1].id],String(sheet.options[0]));
});
test('scratch work stays local on regrade, and expired notes do not follow a new container',()=>{
  const sheet=worksheets['JA1-TK-03-04'];
  const {root,answers}=setup(sheet);
  const notes=root.find('ln-notes')[0];
  notes.fill('4 + 3');
  assert.deepEqual(answers,{});
  renderLatihan(root,sheet,answers,()=>{}, {[sheet.questions[0].id]:false});
  assert.equal(root.find('ln-notes')[0].value,'4 + 3');
  assert.equal(setup(sheet).root.find('ln-notes')[0].value,'');
});
test('answers can be revised by removing a dot or releasing an order tile',()=>{
  const drawing=worksheets['JA1-TK-01-03'];
  const drawn=setup(drawing);
  const cell=drawn.root.find('ln-cell')[0];
  cell.click();
  assert.equal(drawn.answers[drawing.questions[0].id],'1');
  cell.click();
  assert.equal(drawn.answers[drawing.questions[0].id],'0');
  const sorting=worksheets['JA1-TK-01-04'];
  const q=sorting.questions[0];
  const {answers,root}=setup(sorting);
  const [source,picked]=root.find('ln-bank');
  const [one,two]=source.find('ln-btn');
  one.click();two.click();
  picked.find('ln-btn')[0].click();
  assert.equal(answers[q.id][0],String(q.values[1]));
  assert.equal(one.disabled,false);
});
test('story illustrations follow question order and remain decorative when grading',()=>{
  const sheet=Object.values(worksheets).find(s=>s.grade===0 && s.kind==='story');
  const root=new Element('div');
  const pictures=sheet.questions.map(q=>'/assets/'+q.id+'.webp');
  for (const verdicts of [{},{[sheet.questions[0].id]:true}]) {
    renderLatihan(root,sheet,{},()=>{},verdicts,{rows:pictures});
    const art=root.find('ln-story-art');
    assert.deepEqual(art.map(el=>el.src),pictures);
    assert.ok(art.every(el=>el.alt===''));
    assert.deepEqual(root.find('ln-prompt').map(el=>el.textContent),sheet.questions.map(q=>q.text));
  }
  renderLatihan(root,sheet);
  assert.equal(root.find('ln-story-art').length,0);
});
test('early visual models match the given numbers and preserve the original answer fields',()=>{
  const sheetAt = page => Object.values(worksheets).find(s=>s.page===page);
  for (const page of [24,43,51,63,78,83,85,89,93,98,124,125,129,186,229,241,243]) {
    const sheet = sheetAt(page);
    const {root,answers} = setup(sheet);
    const cards = root.find('ln-item');
    for (const [index,q] of sheet.questions.entries()) {
      const card = cards[index];
      if (sheet.kind==='pick') {
        const groups = card.find('ln-place-label');
        assert.deepEqual(groups.map(n=>n.find('ln-marker').length),[Number(q.left),Number(q.right)]);
      } else if (sheet.kind==='calc') {
        const [a,op,b] = q.expression.split(' ');
        if (op==='−') {
          const blocks = card.find('ln-block');
          assert.equal(blocks.length,Number(a));
          blocks[0].click();
          assert.equal(blocks[0].getAttribute('aria-pressed'),'true');
          assert.deepEqual(answers,{});
        } else {
          const groups = card.find('ln-add');
          assert.deepEqual(groups.map(n=>n.find('ln-marker').length),[Number(a),Number(b)]);
        }
      } else if (sheet.kind==='order') {
        const bars = card.find('ln-ruler');
        assert.deepEqual(bars.map(n=>n.find('ln-shaded').length+'/'+n.children.length),q.values);
      } else if (page===186 || page===229) {
        const times = q.cells.filter(v=>String(v).includes('.'));
        assert.equal(card.find('ln-clock-label').length,times.length);
        for (const [i,t] of times.entries()) {
          const [h,m] = t.split('.').map(Number);
          const clock = card.find('ln-clock-label')[i].firstChild;
          assert.equal(clock.children.length,16);
          assert.equal(clock.children[13].getAttribute('transform'),'rotate('+(h%12*30+m/2)+' 30 30)');
          assert.equal(clock.children[14].getAttribute('transform'),'rotate('+(6*m)+' 30 30)');
        }
      } else {
        const values = (q.cells || [q.left,q.right]).map(Number);
        const strips = [124,125].includes(page);
        const groups = card.find(strips ? 'ln-ribbon' : 'ln-markers');
        assert.deepEqual(groups.map(n=>n.children.length),values);
      }
    }
  }
});
test('each illustrated trail uses one decorative picture per turn',()=>{
  for(const sheet of Object.values(worksheets).filter(s=>s.grade<4 && s.kind==='trail')) {
    const root=new Element('div');
    const trail=['/assets/a.webp','/assets/b.webp'];
    renderLatihan(root,sheet,{},()=>{}, {}, {trail});
    const pictures = root.find('ln-trail-art');
    assert.equal(pictures.length,(sheet.questions[0].operations.length+1)/sheet.columns-1);
    assert.ok(pictures.every((image,i)=>image.alt==='' && image.src===trail[i%2]));
  }
});

test('All nine tens-and-ones pictures count independently of the three answer fields',()=>{
  const gold = Object.values(worksheets).filter(s=>s.kind==='gold');
  assert.deepEqual(gold.map(s=>s.page),[41,61,64]);
  for(const sheet of gold) {
    const {root,answers}=setup(sheet);
    sheet.questions.forEach((q,i)=>{
      const card=root.find('ln-item')[i];
      const pieces=card.find('ln-piece'), meter=card.find('ln-counted')[0];
      const values=[...Array(q.bags).fill(10),...Array(q.loose).fill(1)];
      assert.deepEqual(pieces.map(el=>Number(el.textContent)),values);
      assert.equal(card.find('ln-coin-plus').length,values.length-1);
      assert.deepEqual(card.find('ln-stage').map(el=>el.firstChild.textContent),['Awal','Akhir']);
      assert.doesNotMatch(meter.textContent,/\d/);
      let total=0;
      for(const piece of pieces) {
        piece.click();
        total+=Number(piece.textContent);
        assert.equal(piece.getAttribute('aria-pressed'),'true');
        assert.ok(meter.textContent.includes(total+' keping'));
      }
      assert.equal(total,keys[sheet.id][q.id][0]);
      assert.equal(meter.textContent,'Awal = '+total+' keping');
      pieces[0].click();
      assert.equal(meter.textContent,'Terhitung '+(total-10)+' keping');
      assert.equal(pieces[0].getAttribute('aria-pressed'),'false');
      assert.ok(card.find('ln-answer').every(input=>input.value===''));
      const graded=setup(sheet,{}, {[q.id]:true}).root.find('ln-item')[i];
      assert.equal(graded.find('ln-counted')[0].textContent,values.join(' + ')+' = '+total+' keping');
    });
    assert.deepEqual(answers,{});
  }
});
