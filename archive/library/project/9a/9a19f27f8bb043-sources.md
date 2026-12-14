# 药物分类资料说明

查询日期：2026-10-19（Asia/Shanghai）。本次读取的 WHO ATC/DDD Index 页面标示更新日期为 2026-01-20。

## 资料范围与数量

本目录包含 **261 个不同的单一成分条目**，其中基础玩法 `core` 为 **32** 个、国际分类档案 `archive` 为 **229** 个。未以商品名、剂型、规格或不同给药途径重复计数；未收录复方和植物提取物。锂盐合并为一个条目。

| ATC 范围 | 条目数 | 定位 |
| --- | ---: | --- |
| N05 | 147 | 精神安定药分类：抗精神病、抗焦虑、催眠与镇静等；含历史条目 |
| N06 | 92 | 精神兴奋药分类：抗抑郁、中枢拟交感及相关、抗痴呆等；含历史条目 |
| N03 | 7 | 抗癫痫药分类补充；不能把整类等同为精神科用药 |
| N07B | 15 | 成瘾障碍治疗药分类补充 |
| 合计 | 261 | N05 与 N06 合计 239 个，占 91.6% |

本目录是国际分类的选编，不是任何国家或医院的现行药品目录。ATC 归类本身不证明获批、在售、常用、疗效、安全性或个体适用性。N05/N06 也包含历史成分及具有特定使用条件的条目。不得把 261 个条目全部写成“本院常用精神科药”。

`core` 只表示本作挑选的基础核对对象；不代表推荐用药、临床一线地位或可以互换。`archive` 条目统一标注：**国际分类资料，非本院可配药；历史或上市状态需属地核对。** 档案包含用于痴呆、睡眠、成瘾及相关神经精神领域的分类知识，不能等同于可由同一药房配发。

## 字段与核对方式

- `id` 是小写 ATC 编码，可供病例引用，稳定且唯一。
- `name`：32 个基础对象采用可可靠识别的中文通用名，其余沿用官方英文成分名，避免创造中文译名。
- `inn`：沿用 WHO 索引的英文成分标识；个别条目含盐形式用词，未声称对所有条目完成独立 INN 注册核证。
- `category` 是用于界面阅读的中文分类概括，详细归类以 `atc` 和官方页面为准。文拉法辛、度洛西汀的 SNRI 描述仅为分类补充；其 ATC 在“其他抗抑郁药”分组。
- `source` 指向该成分编码的官方 ATC 条目页。本次按下列官方分组表逐行提取编码和英文成分名，再去除复方、植物和概括性条目；亦抽查了成分详情页。
- 本文件与 JSON **不包含适应证建议、处方剂量、服药时程、相互作用或临床换药规则**。WHO 页面的 DDD 未抄入游戏；DDD 是统计单位，不是个体处方剂量。
- 成分的不同异构体若各有独立的 ATC 成分条目，则分别收录，例如 citalopram / escitalopram、zopiclone / eszopiclone；它们不是靠规格差别凑数。
- 不提供“中国已批准/当前上市”等断言。若后续加入这些字段，应再以相应监管机构的药品说明书与数据库核对。

## 官方主来源

资料维护机构为挪威公共卫生研究所的 [WHO Collaborating Centre for Drug Statistics Methodology](https://atcddd.fhi.no/atc_ddd_methodology/who_collaborating_centre/)。

[ATC/DDD Index](https://atcddd.fhi.no/atc_ddd_index/) 是本目录编码、英文成分与分类的主来源。英文名、编码属于事实标识；未转录整段指南、剂量表或产品说明书。

实际纳入的分组：

- [N03AE — Benzodiazepine derivatives](https://atcddd.fhi.no/atc_ddd_index/?code=N03AE&showdescription=no)
- [N03AF — Carboxamide derivatives](https://atcddd.fhi.no/atc_ddd_index/?code=N03AF&showdescription=no)
- [N03AG — Fatty acid derivatives](https://atcddd.fhi.no/atc_ddd_index/?code=N03AG&showdescription=no)
- [N03AX — Other antiepileptics](https://atcddd.fhi.no/atc_ddd_index/?code=N03AX&showdescription=no)
- [N05AA — Phenothiazines with aliphatic side-chain](https://atcddd.fhi.no/atc_ddd_index/?code=N05AA&showdescription=no)
- [N05AB — Phenothiazines with piperazine structure](https://atcddd.fhi.no/atc_ddd_index/?code=N05AB&showdescription=no)
- [N05AC — Phenothiazines with piperidine structure](https://atcddd.fhi.no/atc_ddd_index/?code=N05AC&showdescription=no)
- [N05AD — Butyrophenone derivatives](https://atcddd.fhi.no/atc_ddd_index/?code=N05AD&showdescription=no)
- [N05AE — Indole derivatives](https://atcddd.fhi.no/atc_ddd_index/?code=N05AE&showdescription=no)
- [N05AF — Thioxanthene derivatives](https://atcddd.fhi.no/atc_ddd_index/?code=N05AF&showdescription=no)
- [N05AG — Diphenylbutylpiperidine derivatives](https://atcddd.fhi.no/atc_ddd_index/?code=N05AG&showdescription=no)
- [N05AH — Diazepines, oxazepines, thiazepines and oxepines](https://atcddd.fhi.no/atc_ddd_index/?code=N05AH&showdescription=no)
- [N05AL — Benzamides](https://atcddd.fhi.no/atc_ddd_index/?code=N05AL&showdescription=no)
- [N05AN — Lithium](https://atcddd.fhi.no/atc_ddd_index/?code=N05AN&showdescription=no)
- [N05AX — Other antipsychotics](https://atcddd.fhi.no/atc_ddd_index/?code=N05AX&showdescription=no)
- [N05BA — Benzodiazepine derivatives](https://atcddd.fhi.no/atc_ddd_index/?code=N05BA&showdescription=no)
- [N05BB — Diphenylmethane derivatives](https://atcddd.fhi.no/atc_ddd_index/?code=N05BB&showdescription=no)
- [N05BC — Carbamates](https://atcddd.fhi.no/atc_ddd_index/?code=N05BC&showdescription=no)
- [N05BD — Dibenzo-bicyclo-octadiene derivatives](https://atcddd.fhi.no/atc_ddd_index/?code=N05BD&showdescription=no)
- [N05BE — Azaspirodecanedione derivatives](https://atcddd.fhi.no/atc_ddd_index/?code=N05BE&showdescription=no)
- [N05BX — Other anxiolytics](https://atcddd.fhi.no/atc_ddd_index/?code=N05BX&showdescription=no)
- [N05CA — Barbiturates, plain](https://atcddd.fhi.no/atc_ddd_index/?code=N05CA&showdescription=no)
- [N05CD — Benzodiazepine derivatives](https://atcddd.fhi.no/atc_ddd_index/?code=N05CD&showdescription=no)
- [N05CF — Benzodiazepine related drugs](https://atcddd.fhi.no/atc_ddd_index/?code=N05CF&showdescription=no)
- [N05CH — Melatonin receptor agonists](https://atcddd.fhi.no/atc_ddd_index/?code=N05CH&showdescription=no)
- [N05CJ — Orexin receptor antagonists](https://atcddd.fhi.no/atc_ddd_index/?code=N05CJ&showdescription=no)
- [N06AA — Non-selective monoamine reuptake inhibitors](https://atcddd.fhi.no/atc_ddd_index/?code=N06AA&showdescription=no)
- [N06AB — Selective serotonin reuptake inhibitors](https://atcddd.fhi.no/atc_ddd_index/?code=N06AB&showdescription=no)
- [N06AF — Monoamine oxidase inhibitors, non-selective](https://atcddd.fhi.no/atc_ddd_index/?code=N06AF&showdescription=no)
- [N06AG — Monoamine oxidase A inhibitors](https://atcddd.fhi.no/atc_ddd_index/?code=N06AG&showdescription=no)
- [N06AX — Other antidepressants](https://atcddd.fhi.no/atc_ddd_index/?code=N06AX&showdescription=no)
- [N06BA — Centrally acting sympathomimetics](https://atcddd.fhi.no/atc_ddd_index/?code=N06BA&showdescription=no)
- [N06DA — Anticholinesterases](https://atcddd.fhi.no/atc_ddd_index/?code=N06DA&showdescription=no)
- [N06DX — Other anti-dementia drugs](https://atcddd.fhi.no/atc_ddd_index/?code=N06DX&showdescription=no)
- [N07BA — Drugs used in nicotine dependence](https://atcddd.fhi.no/atc_ddd_index/?code=N07BA&showdescription=no)
- [N07BB — Drugs used in alcohol dependence](https://atcddd.fhi.no/atc_ddd_index/?code=N07BB&showdescription=no)
- [N07BC — Drugs used in opioid dependence](https://atcddd.fhi.no/atc_ddd_index/?code=N07BC&showdescription=no)

## 基础对象与稳定 ID

| 中文名 | 英文成分 | ID |
| --- | --- | --- |
| 卡马西平 | carbamazepine | `n03af01` |
| 丙戊酸 | valproic acid | `n03ag01` |
| 拉莫三嗪 | lamotrigine | `n03ax09` |
| 氟哌啶醇 | haloperidol | `n05ad01` |
| 齐拉西酮 | ziprasidone | `n05ae04` |
| 氯氮平 | clozapine | `n05ah02` |
| 奥氮平 | olanzapine | `n05ah03` |
| 喹硫平 | quetiapine | `n05ah04` |
| 氨磺必利 | amisulpride | `n05al05` |
| 锂盐 | lithium | `n05an01` |
| 利培酮 | risperidone | `n05ax08` |
| 阿立哌唑 | aripiprazole | `n05ax12` |
| 帕利哌酮 | paliperidone | `n05ax13` |
| 劳拉西泮 | lorazepam | `n05ba06` |
| 丁螺环酮 | buspirone | `n05be01` |
| 唑吡坦 | zolpidem | `n05cf02` |
| 右佐匹克隆 | eszopiclone | `n05cf04` |
| 氯米帕明 | clomipramine | `n06aa04` |
| 阿米替林 | amitriptyline | `n06aa09` |
| 氟西汀 | fluoxetine | `n06ab03` |
| 西酞普兰 | citalopram | `n06ab04` |
| 帕罗西汀 | paroxetine | `n06ab05` |
| 舍曲林 | sertraline | `n06ab06` |
| 氟伏沙明 | fluvoxamine | `n06ab08` |
| 艾司西酞普兰 | escitalopram | `n06ab10` |
| 曲唑酮 | trazodone | `n06ax05` |
| 米氮平 | mirtazapine | `n06ax11` |
| 安非他酮 | bupropion | `n06ax12` |
| 文拉法辛 | venlafaxine | `n06ax16` |
| 度洛西汀 | duloxetine | `n06ax21` |
| 阿戈美拉汀 | agomelatine | `n06ax22` |
| 伏硫西汀 | vortioxetine | `n06ax26` |

## 游戏内容边界

游戏应展示“读取医院会诊单 → 核对成分 → 配发或退回复核”的流程。病例的任何具体规则应另行核对来源；本目录不能支撑“某症状必用某药”或自行诊断玩法。药房岗位仍可做出有挑战的判断：档案是否一致、处方是否完整、是否需要复核以及如何避免把患者标签当作诊断。

