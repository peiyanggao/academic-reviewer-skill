# Academic Reviewer

[中文][zh] · [Download v1.0.1](https://github.com/peiyanggao/academic-reviewer-skill/releases/download/v1.0.1/academic-reviewer-v1.0.1.zip) · [Full review in Chinese](academic-reviewer/references/example.md)

Check whether your results support your conclusions before you submit. Academic Reviewer writes a mock peer review with major and minor comments. Each major comment points to a passage, figure or table and suggests a revision.

## Sample review of a fictional manuscript

**Manuscript** “Our method reduced the error in snowline location by 44%.”

**Reviewer** Table 1 compares 72 days for the new method with 120 for the baseline. Please use the matched dates in Table S2. On the 72 days when both methods produced maps, mean error fell from 20 to 18 metres, a **10% reduction**.

## How to use it

Extract the ZIP and install the entire `academic-reviewer/` folder, or ask your assistant to install [the skill from GitHub](https://github.com/peiyanggao/academic-reviewer-skill/tree/v1.0.1/academic-reviewer). Attach your manuscript, figures and supplements, or just the abstract. Only share materials you have permission to provide.

```text
$academic-reviewer Review this manuscript in English. Which issues should I address first?
```

The skill draws on **20,851 public reviews** of 3,310 papers in 25 Nature Portfolio journals. You don’t need the original reports to use it. [Methods and evaluation](docs/validation.md)

For help replying to reviewers, see [Academic Response](https://github.com/peiyanggao/academic-response-skill).

---

<a id="zh"></a>

## Academic Reviewer · 投稿前模拟审稿

[下载 v1.0.1 技能包](https://github.com/peiyanggao/academic-reviewer-skill/releases/download/v1.0.1/academic-reviewer-v1.0.1.zip) · [查看完整审稿报告](academic-reviewer/references/example.md)

投稿前，用 Academic Reviewer 检查论文的主要结论是否有充分依据。报告按主次列出审稿意见，标明相关段落或图表，并给出修改建议。

### 审稿示例（虚构）

**论文摘要**　“新方法将雪线定位误差降低了 44%。”

**审稿意见**　表 1 中两种方法的统计天数不同，分别为 72 天和 120 天。建议引用补表 S2 的同日比较结果。在两种方法都能出图的 72 天里，平均误差从 20 米降至 18 米，降幅为 **10%**。

### 安装与使用

解压后导入整个 `academic-reviewer/` 文件夹，或让助手从 [GitHub](https://github.com/peiyanggao/academic-reviewer-skill/tree/v1.0.1/academic-reviewer) 安装。可上传论文全文和补充材料，也可只发摘要。请确认你有权分享这些材料。

```text
$academic-reviewer 请用中文审阅这篇论文，告诉我投稿前应该先改哪些地方。
```

我们从 Nature 系列 25 本期刊、3,310 篇论文的 **20,851 份公开审稿报告** 中归纳了审稿方法。使用时无需下载原始材料。[方法与评测][methods-zh]

收到审稿意见后，可用 [Academic Response](https://github.com/peiyanggao/academic-response-skill) 逐条回复。

[zh]: #zh
[methods-zh]: docs/validation.md#zh
