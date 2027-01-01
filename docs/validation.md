# Sources and evaluation

[中文][zh] · [How to use Academic Reviewer](../README.md) · [Full v1.0.0 results](https://github.com/peiyanggao/academic-reviewer-skill/blob/v1.0.0/docs/validation.md)

**The three approaches tied.** Our internal tests found no advantage for Academic Reviewer over a detailed prompt or Nature Reviewer. We tested v1.0.0. In v1.0.1, we shortened the review instructions, example and documentation.

## Source material

We examined 20,851 identifiable referee reports from 7,807 rounds of review for 3,310 published papers across 25 Nature Portfolio journals. A joint report counts once. One reviewer may contribute to several rounds.

We distilled 18 review questions across six types of claims and recorded how we used each report. We included praise, disagreements and concerns that reviewers withdrew or considered partly resolved. We excluded 35 passages from 34 papers because their attribution or status was unclear.

*Nature* accounts for 1,869 papers. Three journals contribute one each. This independent project does not represent a journal or predict acceptance.

## Comparison

We asked each approach for one report per manuscript using the same default model settings. The main test used 12 pairs of fictional manuscripts in English or Chinese, two pairs per claim type. Each revision fixed one problem by changing one sentence. Five revisions retained another major issue. Four single cases tested an abstract alone, a missing supplement, sufficient evidence and a sound argument.

| Main test | Result for each approach |
|---|---:|
| Identified the problem and dropped it after correction | 12/12 pairs |
| Also verified the corrected claim | 12/12 pairs |
| Retained the separate major concern | 5/5 pairs |
| Passed the single cases | 4/4 cases |
| Raised an unsupported major concern | 0/28 reports |
| Required unnecessary work | 0/28 reports |
| Cited the wrong location or invented evidence | 0/28 reports |

All three also passed a follow-up on numerical bounds, shared measurement error, conflicting versions and when predictors became available. We counted these 18 reports separately from the initial 84.

We set the criteria before each test and kept paired versions in separate sessions. Separate model sessions scored anonymized reports in random order. We checked the scores and selected passages before revealing the labels. Style could still reveal the method.

Each input ran once per approach. No independent experts graded the reports. Short examples cannot establish performance on full manuscripts, across fields or models, or in verifying the literature.

## Installation notes

If your assistant cannot install skills, open [SKILL.md](../academic-reviewer/SKILL.md) with its guides in your workspace. No separate model, database or original review files are required. Check your assistant’s data settings before sharing unpublished work.

The results above concern pre-submission review. For the additional checks and usage in v1.1.0, see [reviewer comments and public cases](review-tools.md#english). To build a single ZIP and checksum from this version, run `python3 scripts/package.py --version 1.1.0` at the repository root. Omit the version to validate without writing files.

---

<a id="zh"></a>

## 材料与评测

**三种方法的成绩相同。** 本次内部测试未能证明 Academic Reviewer 优于详细的通用提示或 Nature Reviewer。评测使用 v1.0.0，v1.0.1 精简了审稿指引、示例和使用说明。[查看原版评测](https://github.com/peiyanggao/academic-reviewer-skill/blob/v1.0.0/docs/validation.md#zh)

### 材料来源

我们整理了 Nature 系列 25 本期刊、3,310 篇已发表论文的公开评审材料，共 7,807 轮、20,851 份可辨认的审稿报告。合署报告计一份，同一人可在多轮评审中提交报告。

我们逐份记录报告的用途，围绕六类研究结论归纳出 18 个审稿问题。除质疑外，也保留肯定意见、评审分歧和复审时撤回或部分解决的问题。另有 34 篇论文中的 35 个片段来源或性质不明，未纳入分析。

各刊样本量差异较大，*Nature* 主刊有 1,869 篇，另有三本期刊各只有一篇。本项目独立开发，不代表期刊，不预测录用结果。

### 对照评测

三种方法使用相同的默认模型设置，每篇各写一份报告。首轮有 12 对虚构的中英文短稿，每类研究结论各两对。每对只改一句，修正一个问题，其中五对仍有另一项主要问题。另设四篇短稿，分别考查仅有摘要、缺少补件、证据充分和论证成立的情况。

| 首轮检查 | 每种方法的结果 |
|---|---:|
| 指出原问题，修正后不再追问 | 12/12 对 |
| 同时核实修正后的结论 | 12/12 对 |
| 仍指出另一项主要问题 | 5/5 对 |
| 通过另外四项检查 | 4/4 篇 |
| 提出缺乏依据的主要意见 | 0/28 份 |
| 要求作者做不必要的额外工作 | 0/28 份 |
| 错误引用原稿位置或编造依据 | 0/28 份 |

三种方法也都通过了补测，涉及数值界限、共同测量误差、版本差异和预测信息的可用时间。补测的 18 份报告与首轮的 84 份分开统计。

每轮测试前先确定评分标准。配对稿的两个版本分开评阅。报告匿名并打乱顺序后，另开会话由模型评分。公布来源前复核评分依据并抽查原文。文风仍可能透露来源。

每种方法对同一篇稿件只评一次，没有独立专家参与评分。结果无法说明技能在真实长稿、其他学科或模型上的表现，也未检验文献核查能力。

### 安装说明

若助手不能安装技能，可让它在工作目录中读取 [SKILL.md](../academic-reviewer/SKILL.md) 和配套指南。无需另装模型、数据库或原始评审档案。分享未发表稿件前，请先了解助手的数据处理方式。

以上对照评测限于投稿前审稿。v1.1.0 新增的[意见评估和案例检索](review-tools.md#zh)另行测试。用 Python 3.10 或以上版本在仓库根目录运行 `python3 scripts/package.py --version 1.1.0` 可生成一个完整的安装包和校验文件。省略版本参数可仅检查文件。

[zh]: #zh
