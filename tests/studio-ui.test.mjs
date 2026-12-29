import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../studio-ui/index.html', import.meta.url), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1].replace('loadHistory();loadExports();', '');
function harness() {
  const elements = new Map(), sent = [], pending = [];
  const get = id => {
    if (!elements.has(id)) elements.set(id, {value:'',checked:false,disabled:false,hidden:false,parentElement:{hidden:false},addEventListener(name,fn){this[name]=fn}});
    return elements.get(id);
  };
  const fetch = (url, options) => {
    const data = options?.body ? JSON.parse(options.body) : null;
    if (url === '/api/preflight') return new Promise(resolve => pending.push(extra => resolve({ok:true,json:async()=>({...data,matches:[],cli:'fixture',count:11,requestCount:0,notes:'fixture',...extra})})));
    if (url === '/api/requests') sent.push(data);
    return Promise.resolve({ok:true,json:async()=>({file:'fixture-only',instruction:'fixture',command:'fixture',entries:[],requests:[],warnings:[]})});
  };
  vm.runInNewContext(script,{document:{getElementById:get},fetch,Node:class {}});
  return {get,sent,pending, submit:()=>get('subjectForm').onsubmit({preventDefault(){}})};
}

test('stale production preflight cannot enable save after mode/subject change', async () => {
  const h=harness();h.get('subject').value='Sujet A';h.get('mode').value='PRODUCTION';
  const waiting=h.submit();h.get('subject').value='Sujet B';h.get('mode').value='AUDIT';h.get('subject').input();
  h.pending.shift()({});await waiting;
  assert.equal(h.get('save').disabled,true);await h.get('save').onclick();assert.equal(h.sent.length,0);
});

test('audit copy is available without save and export block prevents production', async () => {
  const h=harness();h.get('subject').value='Sujet B';h.get('mode').value='AUDIT';
  let waiting=h.submit();h.pending.shift()({exportBlocked:true});await waiting;
  assert.equal(h.get('handoffPrompt').value,'SUJET: Sujet B | MODE: AUDIT');assert.equal(h.get('save').disabled,true);
  h.get('mode').value='PRODUCTION';h.get('mode').change();waiting=h.submit();h.pending.shift()({exportBlocked:true});await waiting;
  assert.equal(h.get('save').disabled,true);await h.get('save').onclick();assert.equal(h.sent.length,0);
});

test('PLAN remains possible with export block, subject mismatch refuses saving', async () => {
  const h=harness();h.get('subject').value='Sujet B';h.get('mode').value='PLAN';
  const waiting=h.submit();h.pending.shift()({exportBlocked:true});await waiting;
  assert.equal(h.get('save').disabled,false);h.get('subject').value='Sujet C';await h.get('save').onclick();assert.equal(h.sent.length,0);
});
