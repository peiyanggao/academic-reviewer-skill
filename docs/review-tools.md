<a id="english"></a>

# Academic Reviewer · Reviewer comments and public cases

Install [Academic Reviewer](../academic-reviewer/SKILL.md) once. Pre-submission review remains the default. Ask about an existing comment, search public cases, or combine both in one request.

> $academic-reviewer Is reviewer 2 right to request external validation? Check our manuscript first, then compare two public cases with different outcomes.

Academic Reviewer checks the claim, the evidence in the manuscript and the need for the requested experiment. If you only have the comments, it explains what to check before deciding. You can also search for cases without sharing a manuscript.

## How did other reviewers assess external validation?

In these three public reviews, the reviewers asked for independent data. What mattered in each case was whether the new evidence addressed the original concern.

| Paper | What happened in the next round | Peer review PDF |
|---|---|---|
| [3D CT models, Nature Biomedical Engineering](https://doi.org/10.1038/s41551-025-01599-y) | The suggested dataset did not fit the model's 3D inputs. The authors used another external dataset, and the reviewer accepted the validation. | Reviewer 1, V0 p. 2, reply p. 8, V1 p. 4 |
| [Cohort differences, Nature](https://doi.org/10.1038/s41586-025-09249-8) | The authors used another cohort. The reviewer still asked whether disease mix or geography could explain the results. | Reviewer 1, V0 p. 1, reply p. 15, V1 p. 6 |
| [Microscopy image prediction, Nature Methods](https://doi.org/10.1038/s41592-025-02960-4) | The new model still used images from the same source. The reviewer withdrew the requirement for independent data but still recommended it. | Reviewer 1, V0 quoted in the reply on p. 11, V1 p. 7 |

These examples show what happened in each review. Whether your paper needs external validation depends on the claims you make and the evidence you have.

Review and comment assessment require no scripts. For offline search, use Node.js 18.3+ or open `assets/cases.html` inside the extracted folder in a modern browser. Keep the folder intact. The index contains Chinese paraphrases of public records from 3,310 papers and 20,851 reports. Eleven selected papers also include summaries with author reply locations. Only opening a DOI takes you to the article online.

<a id="zh"></a>

# Academic Reviewer · 评估审稿意见和检索案例

只需导入一次 [`academic-reviewer/`](../academic-reviewer/)。默认按投稿前审稿处理。收到意见后，可以继续在同一对话里问。

> $academic-reviewer 评者 2 要求增加独立数据集。结合方法和表 3 判断是否必须补做，再查有不同处理结果的真实案例。

先看本稿声称什么、现有证据支持到哪一步，再看其他论文怎样处理相似要求。案例随对应意见给出，并标明具体差别。只想评估意见或只查案例时，也可以直接说明。

## 评估审稿意见

> $academic-reviewer 请保留原编号，逐条判断哪些意见需要补证据，哪些只需澄清。

提供有权分享的评语和对应版本的稿件。只有评语时，结果会说明还需核对什么。编辑的明确要求单独处理。

**示例**　评者认为作者按图像随机切分数据，要求按人重做，并补外院验证。方法已写明先按患者分组，就应先核对实际切分记录。即使分组无误，单院验证仍不足以支持跨院推广。作者可以把结论限于本院新患者，或提供与外推范围匹配的验证结果。[完整示例](../academic-reviewer/references/audit.md)

## 检索真实案例

> $academic-reviewer 找三篇关于外部验证的公开评审，分别看评者认可了什么、还追问什么、撤回了什么。

不需要提供稿件。也可以在解压后的 `academic-reviewer/` 文件夹中打开[内置案例页](../academic-reviewer/assets/cases.html)。用默认关键词“外部验证”检索，勾选“仅看附作者回信摘述的案例”，可以对照以下三篇。请保留页面与配套文件的相对位置。

| 论文 | 档案中的处理 | 公开评审 PDF 定位 |
|---|---|---|
| [三维 CT 模型，Nature Biomedical Engineering](https://doi.org/10.1038/s41551-025-01599-y) | 作者解释原建议数据与三维输入不匹配，改用另一外部数据集。复审认可新增验证。 | 评者 1，V0 第 2 页，回信第 8 页，V1 第 4 页 |
| [队列差异，Nature](https://doi.org/10.1038/s41586-025-09249-8) | 作者改用另一队列。复审仍追问结果是否受病种或地区影响。 | 评者 1，V0 第 1 页，回信第 15 页，V1 第 6 页 |
| [显微图像预测，Nature Methods](https://doi.org/10.1038/s41592-025-02960-4) | 新模型仍使用同一来源的输入。评者撤回独立数据的硬性要求，但仍认为值得做。 | 评者 1，V0 回引和回信第 11 页，V1 第 7 页 |

先例只说明那篇论文中发生了什么。判断当前稿件时，须回到本稿的研究对象、证据和编辑要求。

### 在项目目录检索

需要 Node.js 18.3 或更高版本，无第三方依赖。使用短语或用空格连接关键词。英文近义词只帮助筛选，按实际命中词核对。用 `--literal` 关闭扩展。

```sh
node academic-reviewer/scripts/search.js "外部验证" --compare --with-reply
node academic-reviewer/scripts/search.js "training data" --outcome mixed
node academic-reviewer/scripts/search.js --doi 10.1038/s41586-025-10097-9 --ref V2-2.006
node academic-reviewer/scripts/search.js --help
```

### 如何理解结果

- 可查 25 刊、3,310 篇、7,807 个可见轮次、20,851 份报告的提炼记录。每份报告至少有一处定位。索引保留 76,304 处相关位置，部分仅供回查。搜索范围为提要、意见释义、证据条件、子问题及精选回信摘述。未收录全文，35 个未决片段已排除。
- 13,435 处后评能回指具体前评。按后评筛选时，间接引述、同题讨论和整轮评价不会变成当事评者逐项认可。另有 74 处撤回或自我修正，分布在 64 篇论文中。37 处经过严格筛选的前评兼有确认与追问，可能涉及不同子问题或不同评者。
- “可见第 1 轮”不保证是原始首轮。评者标记沿用档内编号。PDF 的 7.5 表示第 7 页提取行 5。DOCX 保留原有段落或定位码。DOI 链接指向论文。原评释义、作者陈述和项目归纳各有不同用途。
- 只在 11 篇精选论文中收录核过出处的作者回信摘述。其他案例中可以引用评者对改动的描述，不能从后评推造回信。已发表论文的案例不能用于估计录用率、期刊门槛或实验要求的频率。
- 检索脚本与离线页不上传材料。点击 DOI 会访问论文网站。使用智能体前仍需确认其数据处理方式符合授权，不要把保密稿件原句放进命令。

### 验证与打包

在仓库根目录运行以下命令。只有重新编制索引才需要本机开发库。

```sh
node scripts/test_review_tools.js
python3 scripts/package.py --version 1.1.0
```

输出为 `dist/academic-reviewer-v1.1.0.zip` 和 SHA-256 校验文件。命令行和浏览器共用同一份索引。在已有 Playwright 和 Chromium 的开发环境中，可用 `node scripts/test_case_browser.js academic-reviewer/assets/cases.html` 测试离线页面。

v1.1.0 在隔离目录验证了单一技能入口、报告定位、跨轮关联、条件筛选和异常输入。试读覆盖了单独审稿、仅凭评语评估、只查先例和一次请求同时评估与查证。联用试读中，合成稿件的读者分组和跨馆外推分别判断，案例来自内置的公开记录。这些测试无法估计真实长稿的审稿准确率或检索查全率。
