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
