'use strict';

// Shared by the local CLI and the built-in case browser. No I/O in this module.
const ReviewCases = (() => {
  const outcomes = {
    all: '所有记录', followup: '保留追问', clarified: '确认或澄清',
    withdrawn: '撤回或自我修正', mixed: '同一前评有确认也有追问'
  };
  const relations = {
    G: '整轮评价', T: '同题对照', L: '本轮局部', H: '原问题未定位',
    C: '澄清题意', X: '撤回或自我修正', P: '具体回指'
  };
  const kinds = {
    paper: '整篇提要', report: '单份报告', point: '意见位置', part: '子问题', reply: '作者回信',
    mixed: outcomes.mixed
  };
  const guide = '内容是档案释义与项目判断。回指不保证同一评者，确认或澄清不等于全部解决。';
  // Neighbouring terms retrieve candidates. Each hit exposes the actual matched
  // words, so a nearby concept never silently becomes a factual equivalence.
  const concepts = [
    '外部验证|独立外部验证|外部独立验证|外部检验|外部队列|独立队列|外部数据集|独立外部数据集|独立的外部数据集|外部独立数据集|独立输入数据|跨中心验证|外部测试|外部样本|external validation|independent external validation|external cohort|independent cohort|external dataset|independent external dataset',
    '验证队列|验证人群|验证样本|validation cohort|validation sample',
    '实时性|实时预警|未来信息|未来数据|处理次序|lookahead bias|look-ahead bias|future information',
    '预印本|错版|旧版本|旧版|较早版本|较早预印本|版本误读|preprint|wrong version|earlier version',
    '审稿人误读|读错|误读|看错|漏读|误解|错误理解|misreading|misinterpretation|misunderstanding',
    '独立验证|独立检验|独立测试|独立验证集|独立样本验证|independent validation|independent testing',
    '独立数据集|独立数据|独立的输入数据|独立测试集|independent dataset|independent test set',
    '补实验|补做实验|补充实验|新增实验|附加实验|追加实验|额外实验|更多实验|additional experiment|additional experiments|further experiments',
    '补充材料|补件|补表|补图|附表|附录|补充信息|supplementary materials|supplementary information|supplement',
    '回顾性研究|回顾性|回顾资料|回顾分析|回溯性|retrospective|retrospective study',
    '前瞻性研究|前瞻性|前瞻队列|前瞻验证|prospective|prospective study',
    '统计学方法|统计方法|统计模型|统计分析|检验方法|statistical methods|statistical analysis',
    '图片清晰度|图像清晰度|图太小|图中文字|看不清|难辨|辨认困难|图像分辨率|figure quality',
    '泛化|泛化能力|外推|可推广性|推广性|适用范围|可迁移性|generalizability|generalisation|generalization|transferability',
    '交叉验证|交叉检验|cross validation|cross-validation',
    '数据泄漏|数据泄露|信息泄漏|信息泄露|数据重叠|样本重叠|训练测试重叠|训练验证重叠|身份重叠|同人重叠|leakage|data leakage|train test leakage',
    '训练集|训练数据|训练材料|训练样本|training set|training data',
    '测试集|留出集|测试数据|测试样本|test set|holdout set',
    '合成数据|合成训练数据|synthetic data|synthetic training data',
    '消融实验|消融分析|消融|组件贡献|组件增量|组件比较|各组件|组件的贡献|组件的增量|ablation|ablation study',
    '模型架构|架构|architecture|model architecture',
    '对照组|对照条件|对照选择|control group|control condition',
    '基线比较|基线对照|比较基线|基线方法|基准方法|baseline comparison|baseline model',
    '公平比较|比较公平|公平性|同等条件|匹配基线|同等预算|同预算|fair comparison|fairness of comparison',
    '过拟合|overfitting|overfit',
    '不确定性|不确定度|uncertainty',
    '置信区间|置信限|区间估计|confidence interval|confidence intervals',
    '多重比较|多重校正|多重检验|多重性|多重测试|比较校正|多次检验|多次比较|multiple testing|multiple comparisons|multiplicity|fdr',
    '样本量|样本数|样本大小|样本规模|样本数量|样本不足|样本量不足|样本量太小|样本量过小|增加样本量|扩样|小样本|sample size|sample sizes|small sample size',
    '统计功效|统计效能|检验效能|检验力|统计把握度|功效分析|样本量估计|样本量计算|statistical power|power analysis|power calculation|sample size calculation',
    '独立单位|独立样本|独立个体|独立重复|伪重复|pseudoreplication|independent samples|independent replicates',
    '重复测量|重复观测|重复采样|repeated measures|repeated measurements',
    '混杂因素|混杂|混淆因素|confounder|confounding|confounders',
    '选择偏倚|选择偏差|入组偏倚|选择性入组|selection bias',
    '缺失值|数据缺失|缺失数据|缺失处理|缺失机制|missing data|missing values',
    '敏感性分析|敏感性检验|稳健性分析|稳健性检验|稳健性|sensitivity analysis|robustness|robustness check',
    '因果关系|因果推断|因果性|因果|因果方向|causal inference|causality|causal claims',
    '机制研究|机制解释|机制证据|机制证明|机制性|机制归因|mechanism|mechanistic evidence',
    '相关性|相关关系|关联性|correlation|association',
    '代码复现|代码运行|运行代码|复现图|复跑|重跑|跑通|代码复算|code reproducibility|run code',
    '可重复性|可复现性|重复性|复现性|复现|reproducibility|replicability',
    '开放代码|代码开放|代码可用性|代码共享|公开代码|代码公开|代码可得|code availability|open code',
    '公开数据|数据公开|数据共享|数据可用性|数据可得|数据开放|受控访问|data availability|data sharing',
    '图注|图例|figure legend|figure caption',
    '新颖性|创新性|创新性不足|新颖性不足|缺乏创新|新意|原创性|首创|novelty|originality|lack of novelty',
    '文献引用|引用|引文|先例|参考文献|citation|citations|prior work',
    '伦理审批|伦理批准|伦理许可|伦理审查|伦理授权|ethics approval|ethical approval',
    '知情同意|同意范围|informed consent',
    '阴性结果|阴性发现|未显著|无显著|不显著|null results|negative results',
    '随机分组|随机化|randomization|randomisation',
    '盲法|盲评|盲态|blinding|blinded',
    '批次效应|批次差异|批次校正|batch effect|batch effects',
    '单细胞|single cell|single-cell',
    '多中心|跨中心|多站点|跨站点|multicenter|multi-center|multicentre',
    '独立重复实验|独立重复验证|重复实验|replication experiment',
    '中介效应|中介分析|中介作用|mediation|mediation analysis',
    '效应量|效应大小|效应幅度|effect size|effect sizes',
    '对照实验|对照试验|control experiment|control experiments',
    '阈值|切点|截断值|threshold|cutoff',
    '准确率|准确度|分类准确性|accuracy',
    '校准|标定|calibration',
    '统计显著|显著性|statistical significance',
    '数据集|数据集合|dataset|datasets'
  ].map(x => x.split('|'));

  function normalize(x) {
    return String(x || '').normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
  }
  const synonyms = new Map();
  for (const terms of concepts) for (const term of terms) synonyms.set(term, terms);

  function suggestions(query) {
    // Offer narrower queries explicitly. Never substitute them for a failed
    // multi-term search or silently drop words from the user's question.
    const q = normalize(query), terms = [];
    for (const group of concepts) {
      const match = group.filter(term => term !== q && contains(q, term))
        .sort((a,b) => b.length - a.length)[0];
      if (match) terms.push(match);
    }
    const selected = [];
    for (const term of terms.sort((a,b) => b.length - a.length)) {
      if (!selected.some(outer => outer.includes(term))) selected.push(term);
    }
    return selected.slice(0,4);
  }

  function queryGroups(query, literal = false) {
    const q = normalize(query);
    if (!q) return [];
    if (q.length > 240) throw Error('请使用不超过 240 个字符的概念词，不要输入稿件原文。');
    if (literal) return [[q]];
    // Group known English phrases, retain unknown words as required keywords.
    const tokens = q.split(/[\s,，、]+/u).filter(Boolean);
    const groups = [];
    for (let i = 0; i < tokens.length;) {
      let size = Math.min(4, tokens.length - i);
      while (size > 1 && !synonyms.has(tokens.slice(i, i + size).join(' '))) size--;
      const term = tokens.slice(i, i + size).join(' ');
      const related = synonyms.get(term) || [];
      groups.push([term, ...related.filter(t => t !== term)]);
      i += size;
    }
    if (!groups.length || groups.length > 12) throw Error('请使用 1–12 组关键词，组间用空格分隔。');
    return groups;
  }

  function contains(text, term) {
    let i = text.indexOf(term);
    if (i < 0) return false;
    if (!/[a-z0-9]/.test(term)) return true;
    while (i !== -1) {
      const before = i > 0 && /[a-z0-9]/.test(text[i - 1]);
      const after = /[a-z0-9]/.test(text[i + term.length] || '');
      if (!(before || after)) return true;
      i = text.indexOf(term, i + 1);
    }
    return false;
  }

  const owner = k => k.split('.')[0];
  const codes = s => s.match(/../gu) || [];
  const own = u => [u.brief, u.essential, u.note].filter(Boolean).join('\n');
  const direct = u => u.kind === 'X' || u.kind === 'P';
  function verdicts(u) {
    if (u.indirect) return [];
    if (u.kind === 'X') return ['withdrawn'];
    if (u.kind !== 'P') return [];
    return ['followup', 'clarified'].filter((_, i) => u.tags.includes('>='[i]));
  }

  // A search row is one statement, one labelled subpoint or an explicit link.
  // A keyword in a paper title can never confer an outcome on a different row.
  function createIndex(data) {
    if (data.schema !== 1 || !Array.isArray(data.papers) || !data.papers.length)
      throw Error('案例索引缺失或版本不兼容。');
    const rows = [];
    const lookup = new Map();
    const journals = new Set(), titles = new Set();
    for (const p of data.papers) {
      lookup.set(normalize(p.doi), p);
      journals.add(p.journal);
      titles.add(normalize(p.title));
      function add(type, ref, text, tags = '', flags = [], prior = '', part = -1) {
        if (!text) return;
        rows.push({p, type, ref, text: normalize(text), tags, flags, prior: normalize(prior), part});
      }
      add('paper', '', [p.question, p.summary, p.limit, p.title].join('\n'));
      for (const [id, r] of Object.entries(p.reports)) add('report', id, r.summary);
      for (const [key, u] of Object.entries(p.points)) {
        const prior = direct(u) && u.prev?.length === 1 && !p.points[u.prev[0]].indirect
          ? own(p.points[u.prev[0]]) : '';
        add('point', key, own(u), u.tags, verdicts(u), prior);
        // Words introduced only by an author must not acquire a referee's stance.
        if (u.reply) add('reply', key, u.reply.text, u.tags);
        if (u.mixed) add('mixed', key, [own(u), ...u.mixed.map(k => own(p.points[k]))].join('\n'),
                          u.tags, ['mixed']);
        (u.parts || []).forEach((part, i) => add('part', key, part.text, part.tags, [], '', i));
      }
    }
    return {data, rows, lookup, titles, journals: [...journals].sort()};
  }

  function paperFor(index, doi) {
    const id = normalize(doi).replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i, '');
    return index.lookup.get(id);
  }

  function source(data, p, key, partIndex = -1) {
    const u = p.points[key];
    const r = p.reports[owner(key)];
    const part = u.parts?.[partIndex];
    const tags = part?.tags || u.tags;
    const s = {
      ref: key, stage: r.stage, round: r.turn, reviewer: r.who,
      loc: part?.loc || u.loc,
      layer: (u.layer || 'body').split(',').map(x => data.layers[x] || x).join('、'),
      topics: [...new Set(codes(tags).map(x => data.topics[x[1]]))],
      indirect: Boolean(u.indirect || r.echo)
    };
    if (r.shared) s.shared = r.shared;
    if (part) {
      s.subpoint = part.text;
      return s;
    }
    if (u.brief) s.summary = u.brief;
    if (u.essential) s.condition = u.essential;
    if (u.note) s.note = u.note;
    if (u.reply) s.reply = u.reply;
    if (u.kind) s.relation = relations[u.kind];
    s.outcomes = verdicts(u).map(k => outcomes[k]);
    return s;
  }

  function report(data, p, id) {
    const r = p.reports[id];
    return {ref: id, stage: r.stage, round: r.turn, reviewer: r.who, summary: r.summary,
      sources: r.refs.map(k => source(data, p, k))};
  }

  function base(p) {
    const warnings = [];
    if (p.limited) warnings.push('档案有来源限制，请回查相应版本及附件。');
    if (p.excluded) warnings.push('本档另有未决片段，未用于检索。');
    return {doi: p.doi, url: 'https://doi.org/' + p.doi, title: p.title, journal: p.journal,
      format: p.format, rounds: p.rounds, question: p.question, summary: p.summary,
      limit: p.limit, warnings};
  }

  function materialize(data, hit) {
    const {p, type, ref, part, flags} = hit.row;
    const result = {...base(p), type, label: kinds[type], ref, matched: hit.matched,
      outcomes: flags.map(k => outcomes[k]), evidence: []};
    if (type === 'paper') {
      result.reports = Object.keys(p.reports).map(k => report(data, p, k));
    } else if (type === 'report') {
      result.reports = [report(data, p, ref)];
    } else {
      const u = p.points[ref];
      const add = (key, role, sub = -1) => result.evidence.push({role, ...source(data, p, key, sub)});
      if (type === 'mixed') {
        add(ref, '前评');
        for (const k of u.mixed) add(k, '后评');
        result.lesson = u.lesson;
      } else {
        if (type === 'point' && direct(u)) {
          for (const k of (u.prev || [])) add(k, '前评');
          for (const k of (u.peer || [])) add(k, '同轮线索');
          if (u.prev?.length > 1) result.warnings.push('后评回指多处，不能自动逐项配对。');
          if (u.kind === 'X' && !u.prev) result.warnings.push('仅有同轮信息，未定位跨轮前评。');
          if (u.kind === 'X') result.lesson = u.lesson;
        }
        add(ref, type === 'part' ? '子问题' : type === 'reply' ? '回信对应的评议' :
          direct(u) && u.prev ? '后评' : '命中位置', part);
        if (type === 'reply') result.warnings.push('命中词来自作者回信，不能据此认定评者接受了该项解释。');
      }
    }
    return result;
  }

  function inspect(index, doi, ref = '') {
    const p = paperFor(index, doi);
    if (!p) return null;
    const data = index.data;
    if (!ref) return materialize(data, {row: {p, type: 'paper', ref: '', flags: []}, matched: []});
    if (!Object.hasOwn(p.points, ref)) return null;
    const u = p.points[ref];
    const item = materialize(data, {row: {p, type: u.mixed ? 'mixed' : 'point', ref,
      part: -1, flags: u.mixed ? ['mixed'] : verdicts(u)}, matched: []});
    // Only traverse explicit issue links. Same-topic, general and same-number
    // reports cannot establish continuity. Show one hop in each direction.
    const seen = new Set(item.evidence.map(x => x.ref));
    for (const [key, unit] of Object.entries(p.points)) {
      if (direct(unit) && unit.prev?.includes(ref) && !seen.has(key)) {
        item.evidence.push({role: unit.prev.length === 1 ? '回指本条' : '回指含本条的多处前评',
                            ...source(data, p, key)});
      }
    }
    if (u.parts) item.subpoints = u.parts.map((_, i) => source(data, p, ref, i));
    return item;
  }

  function hasReply(row) {
    if (row.type === 'reply') return true;
    if (row.type !== 'point' && row.type !== 'mixed') return false;
    const pts = row.p.points, u = pts[row.ref];
    return !!(u.reply || (direct(u) && u.prev?.some(k => pts[k].reply)) ||
              (row.type === 'mixed' && u.mixed.some(k => pts[k].reply)));
  }

  function filterRow(row, topic, outcome) {
    if (outcome !== 'all' && !row.flags.includes(outcome)) return false;
    if (!topic) return true;
    // If filtered, topic and stance must be present on the same code.
    const mark = {followup: '>', clarified: '=', withdrawn: '×'}[outcome];
    return codes(row.tags).some(c => c[1] === topic && (!mark || mark === c[0]));
  }

  function scoreRow(row, groups) {
    const matched = [];
    let score = {mixed: 20, paper: 5, report: 4, part: 3, point: 6, reply: 4}[row.type];
    if (row.flags.length && row.type === 'point') score += 10;
    if (hasReply(row)) score += 7;
    if (row.type === 'point' && row.p.points[row.ref].indirect) score -= 10;
    for (const terms of groups) {
      const word = terms.find(t => contains(row.text, t));
      const priorWord = row.prior && terms.find(t => contains(row.prior, t));
      const term = word || priorWord;
      if (!term) return null;
      score += (term === terms[0] || priorWord === terms[0] ? 10 : 0) + (word ? 8 : 0);
      if (word && priorWord) score += 6;
      matched.push({query: terms[0], term, where: word ? kinds[row.type] : '所指前评'});
      if (word && priorWord) matched.push({query: terms[0], term: priorWord, where: '所指前评'});
    }
    return {row, matched, score};
  }

  function search(index, options = {}) {
    const {data, rows} = index;
    const {query = '', journal = '', doi = '', literal = false, outcome = 'all',
           perPaper = true, compare = false, withReply = false, limit = 5, offset = 0} = options;
    const topic = String(options.topic || '').toUpperCase();
    const groups = queryGroups(query, literal || index.titles.has(normalize(query)));
    if (!Object.hasOwn(outcomes, outcome)) throw Error('未知后评筛选项。');
    if (topic && !Object.hasOwn(data.topics, topic)) throw Error('未知审稿主题。');
    if (!Number.isInteger(limit) || limit < 1 || limit > 50 || !Number.isInteger(offset) || offset < 0)
      throw Error('条数应为 1–50，偏移量应为非负整数。');
    const journalName = normalize(journal);
    if (journalName && !index.journals.some(s => normalize(s) === journalName))
      throw Error('期刊名称需完整匹配。请先查看期刊列表。');
    const paper = doi ? paperFor(index, doi) : null;
    const hits = [];
    for (const row of rows) {
      if (doi && row.p !== paper) continue;
      if (journalName && normalize(row.p.journal) !== journalName) continue;
      if (withReply && !hasReply(row)) continue;
      if (!groups.length && !topic && !withReply && outcome === 'all') {
        if (doi && !perPaper) {
          if (row.type === 'paper' || row.type === 'report') continue;
        } else if (row.type !== 'paper') continue;
      }
      if (!filterRow(row, topic, outcome)) continue;
      const hit = scoreRow(row, groups);
      if (hit) hits.push(hit);
    }
    hits.sort((a, b) => b.score - a.score);
    let ranked = hits;
    if (compare && outcome === 'all') {
      // Pick rarer stances before deduplicating papers. A stronger lexical
      // match in a different report must not hide the only withdrawal.
      const first = [];
      for (const flag of ['mixed', 'withdrawn', 'followup', 'clarified']) {
        const hit = hits.find(h => h.row.flags.includes(flag) &&
          !first.some(f => f === h || (perPaper && f.row.p === h.row.p)));
        if (hit) first.push(hit);
      }
      ranked = first.concat(hits.filter(h => !first.includes(h)));
    }
    const papers = new Set();
    const selected = ranked.filter(h => {
      const seen = papers.has(h.row.p.doi);
      papers.add(h.row.p.doi);
      return !perPaper || !seen;
    });
    return {guide, query, topic, outcome, total: selected.length, papers: papers.size, offset,
      results: selected.slice(offset, offset + limit).map(h => materialize(data, h))};
  }

  function cite(s) {
    const prefix = '可见第' + s.stage + '轮 ' + s.round + ' · 评者标记 ' + s.reviewer;
    return prefix + ' · ' + s.layer + ' ' + s.loc + ' [' + s.ref + ']' +
      (s.indirect ? ' · 间接材料' : '') + (s.shared ? ' · 共用报告 ' + s.shared : '');
  }
  function textLines(s) {
    const texts = [];
    if (s.summary) texts.push('原评释义　' + s.summary);
    if (s.condition) texts.push('证据条件（项目归纳）　' + s.condition);
    if (s.note) texts.push((s.outcomes?.join('、') || s.relation || '记录') + '　' + s.note);
    if (s.subpoint) texts.push('子项释义　' + s.subpoint);
    if (s.reply) texts.push('作者回信（' + s.reply.loc + '）　' + s.reply.text);
    if (!texts.length) texts.push('仅定位，未附单项释义。');
    return texts;
  }
  function heading(result) {
    if (result.type === 'reply') return kinds.reply;
    return result.outcomes.length ? result.outcomes.join('、') :
      (result.evidence.at(-1)?.relation || result.label);
  }

  return {createIndex, queryGroups, suggestions, search, inspect, cite, textLines, heading, guide, outcomes};
})();
if (typeof module === 'object' && module.exports) module.exports = ReviewCases;
