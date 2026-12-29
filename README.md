# Academic Reviewer

[中文][zh] · [Download v1.0.0](https://github.com/peiyanggao/academic-reviewer-skill/releases/download/v1.0.0/academic-reviewer-v1.0.0.zip) · [Sample report](academic-reviewer/references/example.md) · [Evaluation](docs/validation.md)

Get **one pre-submission peer review** of a research manuscript. For each major concern, the reviewer should point to the evidence, explain which conclusion is at stake and say what would settle the question. The report can be in English or Chinese.

Academic Reviewer draws on an analysis of public peer review files for 3,310 published papers across 25 Nature Portfolio journals. It is an independent project. It does not represent a journal, estimate acceptance odds or require access to the development corpus.

## What counts as enough evidence?

In the [fictional snow mapping example](academic-reviewer/references/example.md), one method produced maps on 72 days and the baseline on 120. Comparing their reported errors of 18 and 32 metres suggests a 44% reduction. A supplementary table already compares the 72 days on which both returned a map. On those days the error fell from 20 to 18 metres, **a 10% reduction**.

The authors can correct the accuracy claim using that table. The claim of continuous coverage still needs attention because 48 days are missing. If the authors restrict their claim to the days with observations, both issues can be resolved using existing material.

## Install

[Download the ZIP](https://github.com/peiyanggao/academic-reviewer-skill/releases/download/v1.0.0/academic-reviewer-v1.0.0.zip) and extract it. Install the entire `academic-reviewer/` directory, including its `references/` and `agents/` folders, in a compatible agent. Alternatively, give your agent this request.

```text
Install the academic-reviewer skill from this tagged directory.
https://github.com/peiyanggao/academic-reviewer-skill/tree/v1.0.0/academic-reviewer
```

If installation is unavailable, open [SKILL.md](academic-reviewer/SKILL.md) with the accompanying guides in your workspace. The skill consists of text files. It needs a host language model, with no separate database or runtime scripts.

## Try it

Attach the current manuscript, figures, legends, methods and any relevant supplements. Use material you are authorized to share. Check the host's data settings before supplying unpublished work.

```text
$academic-reviewer Review the attached manuscript in English before submission.
Write one report. Tell me what is convincing, what I should fix first,
and what evidence or change in scope would resolve each major concern.
```

Only have an abstract? Request a review limited to the abstract. The reviewer should identify what still depends on unseen material. If you receive a decision letter later, [Academic Response](https://github.com/peiyanggao/academic-response-skill) can help with a point-by-point reply. Each skill works independently.

[How the evaluation was run](docs/validation.md) · [Release files and checksum](https://github.com/peiyanggao/academic-reviewer-skill/releases/tag/v1.0.0)

---

<a id="zh"></a>

## Academic Reviewer 中文说明

**投稿前，先读一份有依据的模拟外审报告。** 报告会肯定有证据支撑的贡献，指出最值得优先处理的问题，并说明什么样的补充、重算或限定足以消除疑虑。可用中文或英文，无需先指定某本期刊。

开发时分析了 Nature 系列 25 本期刊中 3,310 篇已发表论文的公开评审档案。项目独立开发，不代表期刊，不预测录用结果。使用时无需下载这些档案。

### 一个审稿判断

[虚构的雪线制图稿件](academic-reviewer/references/example.md)称定位误差从 32 米降到 18 米，下降约 44%。但两种方法成功出图的天数分别是 120 天和 72 天。补表已有同日对照，在两法都出图的 72 天里，误差从 20 米降至 18 米，降幅是 **10%**。

作者可以直接用补表修正精度结论。剩下 48 天没有出图，仍影响“整个雪季连续制图”的说法。若将用途限定为满足质量条件时的制图，并报告实际覆盖率，两项疑问都可以用已有材料解决。

### 安装与使用

[下载 v1.0.0 技能包](https://github.com/peiyanggao/academic-reviewer-skill/releases/download/v1.0.0/academic-reviewer-v1.0.0.zip)，解压后将整个 `academic-reviewer/` 文件夹导入支持技能的助手。保留 `references/` 和 `agents/`。也可以把下面这段话交给助手。

```text
请从以下目录安装 academic-reviewer 技能 v1.0.0。
https://github.com/peiyanggao/academic-reviewer-skill/tree/v1.0.0/academic-reviewer
```

若当前环境不能安装，可在工作目录中让助手读取 [SKILL.md](academic-reviewer/SKILL.md) 及配套指南。技能需要宿主语言模型，不需要单独的数据库或运行脚本。

请确认有权提供材料，先了解所用助手的数据处理设置。附上当前版本的正文、图表、图注、方法与补充材料后，输入以下请求。

```text
$academic-reviewer 请按 Nature 系列投稿前模拟外审的方式，用中文审阅附件。
给我一份完整报告。指出最有说服力的结果、最该先改的问题，
并为每条主要意见写清原稿依据和怎样改就足够。
```

只有摘要时也可以限定评阅范围。收到正式审稿意见后，可另用 [Academic Response](https://github.com/peiyanggao/academic-response-skill) 准备逐点回复。两个技能可分别安装。

[评测设计、结果与限制](docs/validation.md) · [发布包与校验值](https://github.com/peiyanggao/academic-reviewer-skill/releases/tag/v1.0.0)

[zh]: #zh
