'use strict';

// Offline regression checks. Pass a directory containing the extracted skill
// as the first argument to exercise an isolated installation.
const assert = require('node:assert/strict');
const {readFileSync, readdirSync} = require('node:fs');
const {resolve,join} = require('node:path');
const {gunzipSync} = require('node:zlib');
const {spawnSync} = require('node:child_process');
const root = resolve(process.argv[2] || join(__dirname, '..'));
const skill = join(root, 'academic-reviewer');
const api = require(join(skill, 'scripts', 'engine.js'));
const asset = readFileSync(join(skill,'assets','case-index.js'),'utf8');
const encoded = /^const reviewCaseGzip = "([A-Za-z0-9+/=]+)";$/.exec(asset.trim());
assert.ok(encoded,'The shared offline data declaration is missing or invalid');
const data = JSON.parse(gunzipSync(Buffer.from(encoded[1],'base64')));
const idx = api.createIndex(data);
const search = opts => api.search(idx, opts);
let groups = 0;

function test(label, run) {
  run();
  groups++;
  console.log('PASS',label);
}

test('One installable skill with linked review, assessment and case resources', () => {
  const files = [];
  function walk(dir) {
    for (const d of readdirSync(dir, {withFileTypes:true})) {
      const f = join(dir, d.name);
      if (d.isDirectory()) walk(f);
      else files.push(f);
    }
  }
  walk(skill);
  assert.deepEqual(files.filter(f => f.endsWith('/SKILL.md') || f.endsWith('\\SKILL.md')),
    [join(skill,'SKILL.md')]);
  assert.equal(files.filter(f => f.endsWith('openai.yaml')).length,1);
  const read = name => readFileSync(join(skill,name),'utf8');
  assert.match(read('SKILL.md'),/^---\nname: academic-reviewer\n/);
  assert.deepEqual(read('agents/openai.yaml').match(/\$[\w-]+/g),['$academic-reviewer']);
  for (const f of ['SKILL.md','references/audit.md','references/cases.md']) {
    const md = read(f);
    for (const [,link] of md.matchAll(/\]\(([^)]+)\)/g)) {
      assert.ok(files.includes(resolve(skill, f, '..', link)), 'Unresolved local dependency ' + link);
    }
  }
  for (const guide of ['audit','cases','example']) {
    assert.ok(read('SKILL.md').includes('(references/' + guide + '.md)'));
  }
  for (const [,src] of read('assets/cases.html').matchAll(/<script src="([^"]+)"/g))
    assert.ok(files.includes(resolve(skill,'assets',src)));
});

test('All papers, reports, topic codes, locators and explicit cross-round links', () => {
  assert.equal(idx.lookup.size,3310);
  assert.equal(idx.journals.length,25);
  assert.equal(Object.keys(data.topics).length,18);
  let reports=0, rounds=0, locators=0, direct=0, links=0, mixed=0, withdrawals=0, replies=0;
  for (const p of data.papers) {
    assert.match(p.doi,/^10\.1038\/[a-z0-9-]+$/);
    assert.ok(p.title && p.journal && p.question && p.summary && p.limit);
    const getReport = ref => p.reports[ref.split('.')[0]];
    reports += Object.keys(p.reports).length;
    rounds += new Set(Object.values(p.reports).map(r => r.stage)).size;
    for (const [id, r] of Object.entries(p.reports)) {
      assert.ok(r.summary && r.refs.length && r.stage >= 1 && r.stage <= p.rounds);
      assert.equal(id, r.turn + '-' + r.who);
      if (r.shared) assert.ok(idx.lookup.has(r.shared));
      for (const key of r.refs) assert.ok(p.points[key] && getReport(key) === r);
    }
    for (const [k,u] of Object.entries(p.points)) {
      locators++;
      const r = getReport(k);
      assert.ok(r && u.loc && u.tags && u.tags.length % 2 === 0);
      for (const tag of u.tags.match(/../gu)) assert.ok(data.topics[tag[1]]);
      if (u.kind === 'P') {
        direct++;
        assert.ok(u.prev.length > 0 && u.note);
      }
      if (u.kind === 'X') {
        withdrawals++;
        assert.ok(u.note && u.lesson && u.tags.includes('×'));
      }
      for (const key of u.prev || []) {
        links++;
        assert.ok(p.points[key] && getReport(key).stage < r.stage);
      }
      for (const key of u.peer || []) assert.ok(p.points[key] && getReport(key).stage === r.stage);
      if (u.reply) {
        replies++;
        assert.ok(u.reply.text);
        assert.match(u.reply.loc,/^\d+\.\d+–\d+\.\d+$/);
      }
      if (u.mixed) {
        mixed++;
        const selected = u.mixed.map(key => p.points[key]);
        for (const x of selected) {
          assert.equal(x.kind,'P');
          assert.deepEqual(x.prev,[k]);
          assert.equal(x.tags[1],u.tags[1]);
        }
        assert.deepEqual(new Set(selected.map(x => x.tags[0])),new Set(['=','>']));
      }
    }
  }
  assert.deepEqual({reports,rounds,locators,direct,links,mixed,withdrawals,replies},
    {reports:20851,rounds:7807,locators:76304,direct:13435,links:31805,mixed:37,withdrawals:74,replies:11});
});

test('All withdrawals, hand-inspected mixed cases, author replies and document deduplication', () => {
  assert.equal(search({outcome:'withdrawn'}).papers,64);
  assert.equal(search({outcome:'withdrawn',perPaper:false}).total,74);
  assert.equal(search({outcome:'mixed',perPaper:false}).total,37);
  const withReplies = search({withReply:true,limit:50});
  assert.equal(withReplies.papers,11);
  assert.ok(withReplies.results.every(r => r.evidence.some(s => s.reply?.loc)));
  assert.equal(search({}).papers,3310);
  const first = search({query:'样本量',compare:true,limit:5}).results;
  const next = search({query:'样本量',compare:true,limit:5,offset:5}).results;
  assert.equal(new Set([...first,...next].map(r=>r.doi)).size,10);
});

test('Three distinct outcomes for independent data, Chinese and English', () => {
  const wanted = new Map([
    ['10.1038/s41592-025-02960-4', 'withdrawn'],
    ['10.1038/s41586-025-09249-8', 'followup'],
    ['10.1038/s41551-025-01599-y', 'clarified']
  ]);
  for (const query of ['外部验证','独立外部数据集','External Validation','external dataset']) {
    const items=search({query, compare:true, withReply:true,limit:3}).results;
    assert.deepEqual(new Set(items.map(r=>r.doi)),new Set(wanted.keys()));
    for (const item of items) assert.ok(item.outcomes.includes(api.outcomes[wanted.get(item.doi)]));
    const w=items.find(r=>r.doi.endsWith('02960-4'));
    assert.deepEqual(w.evidence.map(x=>x.ref),['V0-1.006','V1-1.002','V1-1.003']);
    assert.equal(w.evidence[0].layer,'回引原话');
    assert.equal(w.evidence[0].reply.loc,'11.21–11.31');
  }
});

test('A reply-only term cannot be promoted to an endorsement', () => {
  const [reply] = search({query:'MedSyn',withReply:true}).results;
  assert.equal(reply.type,'reply');
  assert.deepEqual(reply.outcomes,[]);
  assert.equal(reply.evidence[0].reply.loc,'8.20–8.30');
  assert.equal(search({query:'MedSyn',outcome:'clarified'}).total,0);
});

test('Same-round correction does not acquire an earlier review', () => {
  const item = api.inspect(idx,'10.1038/s41586-022-05366-w','I-1.033');
  assert.deepEqual(item.evidence.map(x=>x.ref),['I-1.032','I-1.033']);
  assert.equal(item.evidence[0].stage,item.evidence[1].stage);
  assert.ok(item.warnings.length);
});

test('Partial resolution retains both clauses and their exact sources', () => {
  const [item] = search({query:'training data',outcome:'mixed',topic:'B'}).results;
  assert.equal(item.doi,'10.1038/s41586-026-11111-4');
  assert.deepEqual(item.evidence.map(x=>x.loc),['2.14–2.20','9.29','9.29–9.31']);
  assert.deepEqual(item.evidence.slice(1).map(s=>s.outcomes[0]),[api.outcomes.followup,api.outcomes.clarified]);
});

test('Three visible rounds with a skipped version and a changed reviewer number', () => {
  const item = api.inspect(idx,'https://doi.org/10.1038/s41586-025-10097-9','V2-2.006');
  assert.deepEqual(item.evidence.map(s=>s.round),['V0','V2','V3']);
  assert.deepEqual(item.evidence.map(s=>s.stage),[1,2,3]);
  assert.deepEqual(item.evidence.map(s=>s.ref),['V0-2.006','V2-2.006','V3-2.001']);
  const result = api.inspect(idx,'10.1038/s41586-022-04672-7','F1-2.006');
  assert.deepEqual(result.evidence.map(s=>s.reviewer),['1','2']);
});

test('Metadata, indirect records and unrelated subpoints cannot confer an outcome', () => {
  const p={doi:'10.1038/s00000-x',title:'Outlet',journal:'Nature',question:'Q',summary:'外部验证',limit:'L',
    rounds:2,reports:{
      'I-1':{stage:1,turn:'I',who:'1',summary:'首次',refs:['I-1.001']},
      'F1-2':{stage:2,turn:'F1',who:'2',summary:'外部验证',refs:['F1-2.001']}
    }, points:{
      'I-1.001':{loc:'1.1',tags:'?F',brief:'限定范围'},
      'I-1.002':{loc:'1.2',tags:'?V',brief:'外部验证'},
      'F1-2.001':{loc:'2.1',tags:'>D=V',kind:'P',note:'重做划分',prev:['I-1.001','I-1.002'],
        parts:[{text:'数据泄漏',tags:'?V',loc:'2.1'}]},
      'F1-2.002':{loc:'2.2',tags:'×I',note:'坐标已修正',kind:'X',prev:['I-1.001']},
      'F1-2.003':{loc:'2.3',tags:'=V',note:'外部验证',kind:'P',indirect:true,prev:['I-1.002']},
      'F1-2.004':{loc:'2.4',tags:'=V',note:'外部验证',kind:'G'},
      'F1-2.005':{loc:'2.5',tags:'>V',note:'外部验证',kind:'T'}
    }};
  const testIndex=api.createIndex({...data,papers:[p]});
  const find=opts=>api.search(testIndex,opts).total;
  for (const outcome of ['followup','withdrawn','clarified'])
    assert.equal(find({query:'外部验证',outcome}),0);
  assert.equal(find({query:'数据泄漏',outcome:'followup'}),0);
  assert.equal(find({query:'重做划分',outcome:'followup',topic:'V'}),0);
  assert.equal(find({query:'重做划分',outcome:'followup',topic:'D'}),1);
  assert.equal(find({query:'重做划分',outcome:'clarified',topic:'V'}),1);
  assert.equal(find({query:'数据泄漏',topic:'V'}),1);
});

test('Exact matches, title lookup, journal boundary, invalid queries, empty results', () => {
  const long = data.papers.find(p=>p.title.split(' ').length > 18);
  assert.equal(search({query:long.title}).results[0].doi,long.doi);
  assert.equal(search({journal:'Nature'}).papers,1869);
  assert.equal(search({journal:'Nature',query:'M3D',outcome:'clarified'}).total,0);
  assert.equal(search({query:'External Validation',literal:true,doi:'10.1038/s41592-025-02960-4'}).total,0);
  assert.equal(search({query:'不存在的概念zzzx777'}).total,0);
  assert.deepEqual(api.suggestions('要求增加独立外部验证，有类似案例吗'),['独立外部验证']);
  assert.equal(search({query:'要求增加独立外部验证，有类似案例吗'}).total,0);
  assert.ok(search({doi:'10.1038/s41586-025-10097-9',perPaper:false}).total > 5);
  assert.equal(search({doi:'10.1038/not-indexed'}).total,0);
  assert.equal(api.inspect(idx,long.doi,'constructor'),null);
  assert.throws(()=>search({limit:-1}));
  assert.throws(()=>search({offset:-1}));
  assert.throws(()=>search({journal:'Nat'}));
  assert.throws(()=>search({topic:'not-a-topic'}));
  assert.throws(()=>search({outcome:'accepted'}));
  assert.throws(()=>search({query:'x'.repeat(241)}));
});

test('Isolated CLI execution and error handling without a development database', () => {
  const run = args => spawnSync(process.execPath,[join(skill,'scripts/search.js'), ...args],{
    cwd:root,encoding:'utf8',env:{},timeout:15000
  });
  const result = run(['--json','--compare','外部验证','--limit','3']);
  assert.equal(result.status,0,result.stderr);
  const page = JSON.parse(result.stdout);
  assert.equal(page.results.length,3);
  assert.equal(new Set(page.results.map(h=>h.outcomes[0])).size,3);
  assert.equal(run(['--outcome','accepted']).status,2);
  assert.equal(run(['--ref','I-1.001']).status,2);
  assert.equal(run(['--bad-param']).status,2);
  const miss=run(['--json','--doi','10.1038/not-indexed']);
  assert.equal(miss.status,0);
  assert.deepEqual(JSON.parse(miss.stdout).results,[]);
});

console.log(groups+' checks passed');
