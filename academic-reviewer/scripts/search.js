#!/usr/bin/env node
'use strict';

const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {gunzipSync} = require('node:zlib');
const {parseArgs} = require('node:util');
const engine = require('./engine.js');

const help = [
  'Academic Reviewer · 真实审稿案例检索',
  'node scripts/search.js "外部验证" --compare',
  'node scripts/search.js "training data" --outcome mixed --json',
  'node scripts/search.js --doi 10.1038/s41586-026-11111-4 --ref V0-1.010',
  '关键词之间用空格表示同时匹配。--literal 按完整字面短语查找。',
  '--list 显示主题、期刊和后评类型。--journal 要求期刊全名。--topic 使用单个主题代码。',
  '--outcome all | followup | clarified | withdrawn | mixed',
  '--with-reply 只看附有人工核对的作者回信释义及位置的记录。',
  '--compare 优先呈现不同后评。--each 允许同一篇多条。--limit 1–50，--offset 从 0 起。',
  '--doi 仅查某篇。--ref 与 DOI 一起查看该位置及其相邻明确回指。--json 输出结构化结果。'
].join('\n');

function load() {
  const path = join(__dirname, '..', 'assets', 'case-index.js');
  // Read the same static data the local browser uses, without executing it.
  const match = /^const reviewCaseGzip = "([A-Za-z0-9+/=]+)";$/.exec(readFileSync(path, 'ascii').trim());
  if (!match) throw Error('案例索引格式不正确。请检查技能文件是否完整。');
  const text = gunzipSync(Buffer.from(match[1], 'base64'), {maxOutputLength: 64 * 1024 * 1024});
  return engine.createIndex(JSON.parse(text));
}

function lines(item) {
  const out = [engine.heading(item) + '　' + item.question,
    item.title, item.journal + ' · ' + item.url + ' · 评审文件 ' + item.format];
  if (item.matched.length) out.push('命中　' + item.matched.map(
    m => m.term + '（' + m.where + '）').join('、'));
  for (const s of [...item.evidence, ...(item.subpoints || [])]) {
    out.push('  ' + (s.role || '子问题') + ' · ' + engine.cite(s));
    out.push(...engine.textLines(s).map(t => '    ' + t));
  }
  for (const r of item.reports || []) {
    out.push('  报告归纳　' + r.summary);
    out.push('    依据位置　' + r.sources.map(engine.cite).join(' / '));
  }
  out.push('全篇背景　' + item.summary);
  out.push(item.lesson ? '本条启示　' + item.lesson : '全篇判断边界　' + item.limit);
  for (const warning of item.warnings) out.push('范围提示　' + warning);
  return out.join('\n');
}

function main() {
  const string = {type: 'string'}, flag = {type: 'boolean'};
  const {values: a, positionals} = parseArgs({allowPositionals: true, options: {
    help: {...flag, short: 'h'}, literal: flag, json: flag, list: flag, each: flag, compare: flag,
    'with-reply': flag,
    topic: string, journal: string, outcome: string, limit: string, offset: string, doi: string, ref: string
  }});
  if (a.help || process.argv.length === 2) return console.log(help);
  const index = load();
  if (a.list) return console.log(JSON.stringify({
    papers: index.data.papers.length, journals: index.journals,
    topics: index.data.topics, outcomes: engine.outcomes
  }, null, 2));
  const query = positionals.join(' ').trim();
  let page;
  if (a.ref !== undefined) {
    if (!a.doi || !a.ref || query || a.topic || a.outcome || a.journal || a.offset || a['with-reply'])
      throw Error('请用 --doi 论文DOI --ref 位置编号 单独核对一处。');
    const hit = engine.inspect(index, a.doi, a.ref);
    page = {guide: engine.guide, total: +!!hit, papers: +!!hit, offset: 0, results: hit ? [hit] : []};
  } else {
    page = engine.search(index, {...a, query, perPaper: !a.each, withReply: a['with-reply'],
      limit: Number(a.limit ?? 5), offset: Number(a.offset ?? 0)});
  }
  if (a.json) return console.log(JSON.stringify(page, null, 2));
  console.log(page.guide);
  console.log('共 ' + page.papers + ' 篇，当前显示 ' + page.results.length + ' 条。PDF 位置为页.提取行，DOCX 按档内段落或定位码。');
  if (!page.total) {
    console.log('未检出符合条件的提炼记录。可改用一个短语或取消部分限制。');
    const words = engine.suggestions(query);
    if (words.length) console.log('可单独检索　' + words.join('、'));
  }
  for (const item of page.results) console.log('\n' + lines(item));
}

try { main(); }
catch (err) {
  console.error('查询未完成。' + (err.code === 'ENOENT' ? '缺少案例索引，请核对完整技能目录。' : err.message));
  process.exitCode = 2;
}
