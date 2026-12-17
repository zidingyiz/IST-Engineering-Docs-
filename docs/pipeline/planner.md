# Planner 查询计划

Planner 把一句选型要求拆成一次对查询状态的修改。输入是本轮文字、上一轮状态、产品目录清单和已解析的类别。输出是 `QueryPlan`，供校验和会话合并使用。

<!-- OWNER_DESIGN_INPUT_START -->

计划把自然语言拆成后续可以检查的操作，保留字段、值、比较方式以及状态变更意图。「PT100 或 PT1000」可以表示为同组的两个备选条件；「温区改为 −20 到 150 ℃」则要求替换已有温区。需求缺少比较对象或适用条件时，计划应保留未解析信息，给后续校验、澄清或展示使用。

<!-- OWNER_DESIGN_INPUT_END -->

## 拆开看一条计划

以“找能覆盖 0–200 ℃ 的 PT100 或 PT1000，精度 A 级”为例，下面是字段级的简化示意。

| 原句 | 计划中的表达 | 后续谁处理 |
| --- | --- | --- |
| “PT100 或 PT1000” | 一个 `filter_groups` 项，`logic=or`，两项值分别为 100 和 1000 Ω | 筛选器允许同组任一规格满足 |
| “覆盖 0–200 ℃” | 工作温区字段，`operator=covers`，`value=[0,200]`，单位 °C | 校验比较方式与单位后，筛选器比较两端 |
| “A 级” | 计划可能包含等级条件组，单轮编排会结合温区与正文构造 `temperature_accuracy_request` | 独立的精度查表核对实际适用温区 |
| “改成 0–150 ℃” | 温区操作的 `action=replace`，新值为 `[0,150]` | 会话合并，用新温区替换旧温区 |

`operator` 表示怎么比较产品事实，`action` 表示怎么改已有查询。调试时保留 `source_text`，判断该字段是原句明确要求、规则提取，还是模型补出来的。

## 在 GitHub 按这个顺序读

| 接口名 | 用途 | 位置 |
| --- | --- | --- |
| `plan_query()` | 看如何根据类别及子类等既定范围生成字段清单，再把可用字段和当前状态交给模型 | [计划入口](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/query_schema_v2.py#L1346) |
| `QueryPlan` | 对照 `operations`、`filter_groups`、`scenario`、`raw`。选型条件、待核验应用场景和过程诊断分别在这些位置 | [计划数据结构](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/query_schema_v2.py#L90) |
| `run_v2_turn()` | 阅读 `plan_query` 到 `apply_plan` 之间的规则和后面的精度请求整理，看到计划怎样变成最终执行输入 | [计划的调用方](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/v2_pipeline.py#L446) |

如果计划里出现不恰当的规格字段，可以先看[计划约束的测试](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/tests/test_planner_constraint_guard.py#L1)，再对照[校验](./validator.md)里的拒绝记录。
