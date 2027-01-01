<a id="english"></a>

# Academic Reviewer Skill v1.1.0

**Be fair. Ground each concern in the manuscript and explain how the authors can address it.**

Do your results support the conclusions in your abstract? Academic Reviewer checks the text, figures and supplements, then writes a mock peer review explaining what to revise first. You can also ask it to review just the abstract. [Read a sample report in Chinese](academic-reviewer/references/example.md)

Do you need to run every experiment a reviewer suggests? Academic Reviewer checks each request against your paper and shows you [how other authors handled similar requests](docs/review-tools.md#english).

We examined **20,851 referee reports** from **7,807 rounds of review** for **3,310 papers in 25 journals**, including *Nature*, *Nature Genetics* and *Nature Methods*. We tracked which concerns reviewers raised again and what evidence resolved them. [Sources and evaluation](docs/validation.md)

The skill covers **18 review questions** across six types of claims, from [cause and effect](academic-reviewer/references/mechanism.md) to [method comparisons](academic-reviewer/references/comparison.md). It works in English and Chinese without the original review files.

## What it can do

- **Assess the contribution.** Identify what the paper adds to the closest work it cites and which result best supports that advance.
- **Check the evidence.** Trace each main conclusion to the methods, figures or tables. Check the numbers, denominators and comparisons.
- **Prioritize revisions.** Separate problems that could change the conclusions from details such as a missing unit in a figure.
- **Suggest a revision.** Look for answers in the supplements first. Explain when a narrower claim would suffice and when more evidence is needed.
- **Assess reviewer requests.** Check whether the concern is justified and whether the proposed experiment is necessary.
- **Find comparable reviews.** Trace a concern through successive rounds and see what the reviewers accepted, questioned again or withdrew.

## An Alzheimer’s disease study in *Nature*

[Aarsland and colleagues](https://www.nature.com/articles/s41586-025-09841-y) used a blood marker, plasma pTau217, to estimate the prevalence of Alzheimer’s disease pathology in Norway’s HUNT study. Would the same test cutoffs work in a community sample?

**[Anonymous Referee 2, first round, p. 2](https://static-content.springer.com/esm/art%3A10.1038%2Fs41586-025-09841-y/MediaObjects/41586_2025_9841_MOESM4_ESM.pdf#page=2)** questioned the choice of cutoffs in comment 2 and requested predictive values by age group in comment 5.

**How might Academic Reviewer phrase these comments?** We adapted the following example from the public review.

> **2.** The studies used to validate the cutoffs included a higher proportion of people with cognitive impairment. HUNT lacks an independent check against PET scans or cerebrospinal fluid biomarkers. Please explain how this difference in populations could affect the prevalence estimate and whether you can tell the direction of any bias.
>
> **5.** Please report positive and negative predictive values by age group. If you estimate them using sensitivity and specificity from other studies, explain where the prevalence estimate for each age group comes from.

**What did the revision resolve?** [Extended Data Table 8](https://www.nature.com/articles/s41586-025-09841-y/tables/8) answers comment 5. The estimated median positive predictive value rose from **59.9% at ages 70–74 to 92.6% at age 90 or older**.

**Why does comment 2 matter?** As the [authors explain on pp. 8–9](https://static-content.springer.com/esm/art%3A10.1038%2Fs41586-025-09841-y/MediaObjects/41586_2025_9841_MOESM4_ESM.pdf#page=8), they used the proportion of positive tests in each age group to estimate prevalence. That makes the calculation useful for exploring differences by age, but it cannot independently validate the same test.

[Academic Response](https://github.com/peiyanggao/academic-response-skill#english) shows how to reply to the same two comments.

Adapted from Aarsland et al. and Anonymous Referee 2 under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Download and use the skill

**1. Download the skill.** [Download v1.1.0 (ZIP)](https://github.com/peiyanggao/academic-reviewer-skill/releases/download/v1.1.0/academic-reviewer-v1.1.0.zip), unzip it and import the entire `academic-reviewer/` folder into an agent that supports `SKILL.md`. To get the source code, run this command.

```sh
git clone --depth 1 --branch v1.1.0 https://github.com/peiyanggao/academic-reviewer-skill.git
```

**2. Ask your agent or AI assistant.** Copy this message.

```text
Please download and install the academic-reviewer skill v1.1.0 from
https://github.com/peiyanggao/academic-reviewer-skill/tree/v1.1.0/academic-reviewer
If you can read it but cannot install it, use it in this chat.
```

Share only material you have permission to use. Try either request.

- `$academic-reviewer What should I revise before submitting this manuscript?`
- `$academic-reviewer Do we need the external validation reviewer 2 requested? Find two public reviews with different outcomes.`

To search public reviews without a manuscript, use Node.js 18.3+ or open `academic-reviewer/assets/cases.html` after unzipping. The [short chat prompt](docs/chat.md#english) covers pre-submission review only.

<a id="中文"></a><a id="zh"></a>

# 投稿前模拟审稿 v1.1.0

**审稿要公允，质疑要有依据，修改建议要具体。**

论文的数据能支持摘要里的结论吗？投稿前，Academic Reviewer 会对照正文、图表和补充材料，写一份[模拟审稿报告](academic-reviewer/references/example.md)，告诉你哪些地方最需要改。也可以只审摘要。

审稿人建议补的实验，每一项都得做吗？Academic Reviewer 可以对照稿件逐条判断，也能查到[其他作者如何处理类似要求](docs/review-tools.md#zh)。

我们整理了 *Nature*、*Nature Genetics*、*Nature Methods* 等 **25 本期刊、3,310 篇论文**的公开评审材料，共 **7,807 轮、20,851 份审稿报告**。逐轮对照审稿意见，可以看出哪些问题在复审时仍被追问，哪些补充证据说服了审稿人。[材料范围与评测结果](docs/validation.md#zh)

我们按[因果关系](academic-reviewer/references/mechanism.md)、[方法比较](academic-reviewer/references/comparison.md)等六类研究结论，归纳出 **18 个审稿问题**。技能支持中英文审稿，无需下载原始材料。

## 它能帮你做什么

- **判断研究贡献。** 对照稿中引用的同类研究，指出这篇论文有哪些新发现，哪项结果最有说服力。
- **核对结论和证据。** 对照方法、图表和补充材料，检查摘要中的数值、分母和比较条件是否一致。
- **分清修改主次。** 把可能改变结论的问题列为主要意见，不影响判断的图注疏漏等列为次要意见。
- **判断要不要补分析。** 先看补充材料是否已有答案，再判断哪些结论只需限定范围，哪些还需要新证据。
- **评估审稿意见。** 分别判断审稿人的质疑是否成立、指定的实验是否必要。
- **检索真实案例。** 对照各轮公开评语，看审稿人认可了哪些修改、追问了哪些问题、撤回了哪些要求。

## 《Nature》阿尔茨海默病研究的审稿实例

在其他人群中验证过的血检阈值，用到社区人群还可靠吗？[Aarsland 等人](https://www.nature.com/articles/s41586-025-09841-y)在挪威 HUNT 研究中，用血浆 pTau217 估算社区人群中存在阿尔茨海默病相关病理改变的比例。

**[首轮审稿人 2，第 2 页](https://static-content.springer.com/esm/art%3A10.1038%2Fs41586-025-09841-y/MediaObjects/41586_2025_9841_MOESM4_ESM.pdf#page=2)** 在第 2 条中质疑阈值的适用性，在第 5 条中要求按年龄组报告预测值。

**用这个技能怎么审？** 以下根据公开审稿意见改写。

> **第 2 条。** 验证这些阈值的研究中，认知障碍者的比例较高。HUNT 没有用 PET 或脑脊液标志物做独立验证。请说明人群差异可能怎样影响患病率估计，现有数据能否判断结果偏高还是偏低。
>
> **第 5 条。** 请按年龄组报告阳性和阴性预测值。如果采用其他研究的灵敏度和特异度来推算，请说明各年龄组的患病率估计来自哪里。

**修订稿回答了哪些问题？** [扩展数据表 8](https://www.nature.com/articles/s41586-025-09841-y/tables/8)列出了各年龄组的预测值，回答了第 5 条。按作者的推算，阳性预测值的中位数从 **70–74 岁组的 59.9% 升至 90 岁及以上组的 92.6%**。

**为什么还要问第 2 条？** [作者在回信第 8–9 页](https://static-content.springer.com/esm/art%3A10.1038%2Fs41586-025-09841-y/MediaObjects/41586_2025_9841_MOESM4_ESM.pdf#page=8)解释，推算预测值需要知道各年龄组的患病率，而患病率又是用同一项血检的阳性率估算的。因此，这些数字能说明预测值可能随年龄变化，却不能独立验证这项血检的准确性。

想看作者怎么逐条回复，可以接着读 [Academic Response 中的同一案例](https://github.com/peiyanggao/academic-response-skill#中文)。

案例根据 Aarsland 等人与匿名审稿人 2（Anonymous Referee 2）的公开材料翻译、改写，原材料采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 许可。

## 下载与使用

**1. 直接下载。** [下载 v1.1.0 技能包（ZIP）](https://github.com/peiyanggao/academic-reviewer-skill/releases/download/v1.1.0/academic-reviewer-v1.1.0.zip)，解压后把整个 `academic-reviewer/` 文件夹导入支持 `SKILL.md` 的智能体。需要源代码时，可运行下面的命令。

```sh
git clone --depth 1 --branch v1.1.0 https://github.com/peiyanggao/academic-reviewer-skill.git
```

**2. 让智能体或 AI 助手帮你安装。** 直接把这段话发给它。

```text
请从下面的地址下载并安装 academic-reviewer 技能 v1.1.0。
https://github.com/peiyanggao/academic-reviewer-skill/tree/v1.1.0/academic-reviewer
如果能读取但不能安装，请在这次对话中按它的指引帮我审稿。
```

只提供有权分享的材料。投稿前和收到审稿意见后，都可以直接问。

- `$academic-reviewer 这篇稿子投稿前最需要改什么？`
- `$academic-reviewer 审稿人 2 要求补做外部验证，有必要吗？再找两篇处理方式不同的真实案例。`

只查案例无需提供稿件。检索可用 Node.js 18.3 或更高版本，也可以在解压后打开 `academic-reviewer/assets/cases.html` 离线查询。普通聊天用的[精简提示词](docs/chat.md#中文)仅用于投稿前审稿。

<!-- star-history -->

## Star history · 星标趋势

![Cumulative GitHub stars by date added · 按标星日期累计的 GitHub Star 数量](docs/stars.svg)

As of 2027-01-01 UTC. Only current stars are counted. 截至 2027-01-01，仅统计仍保留的 Star。 [Live count · 查看实时数量](https://github.com/peiyanggao/academic-reviewer-skill/stargazers)
