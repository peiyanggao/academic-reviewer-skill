# What we checked in v1.0.0

[中文][zh] · [Usage](../README.md) · [Example review](../academic-reviewer/references/example.md)

**All three approaches met the same criteria on these short test manuscripts.** The comparison supports using the skill for a structured pre-submission review. It provides no evidence that the skill outperforms a well-specified request or the earlier reviewer skill.

## How the method was developed

We analyzed public peer review files for 3,310 published papers across 25 Nature Portfolio journals. The local inventory contains 7,807 visible review rounds and 20,851 identifiable reports. A report can be jointly authored, and one reviewer can contribute to several rounds. The counts describe the available records.

The development work traced each identifiable report to its use in the method. It retained positive assessments, objections, disagreements, partial resolutions and explicit withdrawals. A separate check kept 35 passages from 34 papers out of the evidence because their attribution or status remained unclear. The records are unevenly distributed. Nature accounts for 1,869 papers, and three journals contribute one paper each. Published papers alone cannot reveal rejection criteria.

The resulting guides cover 18 decisions across six types of claims, with separate guidance on contribution and when to withdraw a concern. The skill uses the submitted material to justify each comment. The package contains instructions and original examples. It does not retrieve old reviews or rely on a trained model specific to this project.

## Controlled comparison

For each condition we used the same host with its default model settings, the same manuscripts and the same request for a single concise review. The three conditions were a detailed prompt alone, Nature Reviewer in single-report mode and Academic Reviewer. We wrote the fictional test cases separately from the examples, fixed the expected checks before running the comparison and kept the two versions of each manuscript in separate contexts.

The main test included 12 pairs of short manuscripts, two pairs per claim type. In each pair one sentence changed. The reviewer had to catch the original problem, then recognize that the new claim was justified. Five revised manuscripts retained a different major issue. Four additional cases tested an abstract alone, a missing supplement, sufficient evidence and a valid argument without a major flaw.

| Main test | Prompt alone | Nature Reviewer | Academic Reviewer |
|---|---:|---:|---:|
| Detected the target issue and stopped raising it after correction | 12/12 | 12/12 | 12/12 |
| Also explicitly verified the corrected claim | 12/12 | 12/12 | 12/12 |
| Retained a separate major concern after correction | 5/5 | 5/5 | 5/5 |
| Passed the core check on the four additional cases | 4/4 | 4/4 | 4/4 |
| Reports with an unsupported major concern | 0/28 | 0/28 | 0/28 |
| Reports with an unnecessary mandatory request | 0/28 | 0/28 | 0/28 |
| Reports with a wrong location or invented evidence | 0/28 | 0/28 | 0/28 |

After the initial results tied, we added an **exploratory** set of two pairs and two single cases. They required checking bounds from aggregate data, shared measurement error, conflicting versions and the time at which a predictor became available. Each approach passed the two paired checks and both single cases. The 18 additional reports are separate from the 84 in the main comparison.

## Interpretation and limits

Fresh model contexts produced the reports. Each context reviewed four unrelated manuscripts in the main test or three in the exploratory test. Separate model contexts scored randomly ordered, anonymized reports against the source and expected checks. We checked the scoring notes and revisited selected passages before restoring method labels. Writing style could still suggest a method. No independent expert panel reviewed the results.

The exercises used short, synthetic texts in English and Chinese, with one run per method and input. The scores leave little room to distinguish methods. They do not measure performance on full submissions, new fields, different models, literature verification or real editorial decisions. The source archive, internal mappings and answer keys stay outside the distribution.

For a local package check, run `python3 scripts/package.py` from the repository root with Python 3.10 or later. Adding `--version 1.0.0` rebuilds the ZIP and its checksum in `dist/`. This verifies the package contents only.

---

<a id="zh"></a>

## 中文说明

**三种方法在本次短稿测试中都达到了预设要求。** 这些结果说明技能能按约定完成模拟审稿任务，尚无证据表明它优于写清要求的通用提示或已有的审稿技能。

### 方法来自哪些材料

开发时分析了 Nature 系列 25 本期刊、3,310 篇已发表论文的公开同行评审档案。可见 7,807 个评议轮次，辨认出 20,851 份报告。合署报告按一份计，同一位审稿人在不同轮次可以留下多份报告。不能据此推算独立审稿人数。

每份可辨认报告都有用途记录。提炼时保留了肯定、质疑、分歧、部分解决和明确撤回的意见。另有 34 篇的 35 个片段归属或性质仍不确定，已单列排除。样本中 Nature 主刊有 1,869 篇，另有三本刊各只有一篇。仅凭已发表论文无法推断拒稿门槛。

技能按六类研究主张组织 18 项判断，另有贡献评估、何时撤回质疑等指南。每次评阅要从当前稿件找到意见依据。使用时只需技能文件与宿主语言模型，无需检索历史评审档案，也未专门训练模型权重。

### 如何对照

同一宿主采用默认模型设置，通用提示、单报告模式的 Nature Reviewer 和 Academic Reviewer 各读同一批稿件，按相同要求各写一份简明外审报告。虚构测试稿与示范材料分开编写，事先固定题面和判断依据。配对稿的两个版本由不同上下文评阅。

首轮包含 12 对稿件，每类主张各两对。每对只改一句，修正一个指定问题。五对修正后仍有另一项主要问题。另设四份单题，分别测试只有摘要、缺少补件、证据充分和论证成立的情形。

| 首轮检查 | 通用提示 | Nature Reviewer | Academic Reviewer |
|---|---:|---:|---:|
| 找到原问题，修复后停止追问 | 12/12 | 12/12 | 12/12 |
| 同时明确核对修正后的结论 | 12/12 | 12/12 | 12/12 |
| 修复后仍指出另一项主要问题 | 5/5 | 5/5 | 5/5 |
| 单题核心核查通过 | 4/4 | 4/4 | 4/4 |
| 提出缺乏依据的主要意见的报告 | 0/28 | 0/28 | 0/28 |
| 有多余强制要求的报告 | 0/28 | 0/28 | 0/28 |
| 有定位错误或编造依据的报告 | 0/28 | 0/28 | 0/28 |

首轮初评打平后，另做了两对、两份单题的探索性补测，考查如何从汇总数据推出界限、处理共同测量误差、辨别稿件版本和判断预测信息何时可用。三种方法均通过两对和两项单题的核心检查。新增的 18 份报告与首轮 84 份分开统计。

### 怎样理解结果

首轮每个新上下文评四篇互不配对的稿件，补测每组评三篇。不同的模型上下文对打乱顺序、隐藏来源的报告按题面与预定依据评分。恢复方法标签前复查评分依据和部分原文。行文风格仍可能透露方法来源。此次为内部模型评测，尚无独立专家组复核。

中英文短稿均为虚构，每种方法对同一输入只运行一次。三组成绩都接近测试上限，区分能力有限。真实长稿、其他学科或模型、外部文献核查以及编辑决定均不在本次评测范围。仓库不附原始档案、内部对应表和评分答案。

如需检查安装包，在仓库根目录用 Python 3.10 或以上版本运行 `python3 scripts/package.py`。添加 `--version 1.0.0` 可在 `dist/` 重新生成 ZIP 与校验文件。脚本只检查打包内容。

[zh]: #zh
