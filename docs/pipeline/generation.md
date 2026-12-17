# Generation 回答生成

回答阶段消费有效条件、选型候选和资料证据。读代码时先判断请求走哪条分支，才能知道应该到哪里查候选数、展示上限和结论依据。

<!-- OWNER_DESIGN_INPUT_START -->

回答先报告当前有效条件、候选数量和可以核实的依据，再解释应用或安装方面的建议。摘要只展示部分候选时要说清展示数量；资料不足的候选应单独交代。以 A 级筛选为例，正文要分别标示工作温区与精度适用温区，让用户能沿结果回查规格或证据。

<!-- OWNER_DESIGN_INPUT_END -->

## 两条常用路径

| 请求 | 负责生成的代码 | 结果从哪里来 |
| --- | --- | --- |
| “PT100 或 PT1000，0–200 ℃ 内 A 级精度” | `_answer_filter_query()` 中的精度分支 → `accuracy_results()` → `render_accuracy_answer()` | 按温区与等级规则核对后的分类计数、规格依据和有限数量的候选示例 |
| “这些候选怎么安装？” | 普通筛选 → 召回适用资料 → `answer_v2()` | 当前产品和绑定到它们的资料。参数选型、需求不足或应用问题的回答分支在 `answer_v2()` 内 |
| “只推荐一款”但条件仍不足 | `answer_v2()` 里的选型分支 | 先保留候选并说明缺哪些规格。满足明确条件的产品数量与实际展示数量分别查看 |

## 在 GitHub 按这个顺序读

| 接口名 | 用途 | 位置 |
| --- | --- | --- |
| `_answer_filter_query()` | 找精度直接渲染和普通召回的分叉 | [回答编排](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/v2_pipeline.py#L210) |
| `render_accuracy_answer()` | 查温度精度结果的计数、展示条数与说明 | [精度文案](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/temperature_accuracy_query.py#L244) |
| `answer_v2()` | 按参数选型、应用问题和证据状态分流，再决定用程序模板或模型组织正文 | [普通回答](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/answer_v2.py#L412) |
| `build_contract()`、`validate_model_output()` | 当请求进入应用证据校验时，追踪证据怎样约束允许的产品主张以及输出怎样校验 | [应用证据约束](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/answer_integrity.py#L155) · [结果核验](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/answer_integrity.py#L230) |

排查答错了什么时，先截取有效条件、候选 ID 和证据绑定字段。只看自然语言正文很难定位是产品筛选、资料归属还是回答渲染出了偏差。
