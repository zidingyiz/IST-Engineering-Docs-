# 问答流程总览

第一次读代码，可以用这个问题跟一遍 Web 流程：“找能覆盖 0–200 ℃ 的 PT100 或 PT1000，内置测温元件需要 A 级精度。”它同时涉及类别、备选条件、工作温区和独立的精度证据。下面的链接指向经核对的 Web 版本。

本页适合在验收、改需求或排障时查读。项目负责人和开发者先掌握模块职责、输入输出和验收结果，遇到具体问题再沿链接追踪实现。详见[接管原则](../architecture/system-overview.md#接手这个由-ai-辅助开发的项目)。

## 从网页入口找到主流程

[网页收到问题](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/app_query_schema.py#L1154) → [查询权限检查](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/auth/query_access.py#L9) → [单轮编排](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/v2_pipeline.py#L446)。打开 `run_v2_turn()` 时，先看参数里的 `question`、上一轮 `state`、目录清单 `manifest` 和向量矩阵 `vectors`。它返回回答、下一轮状态、此次计划及命中证据。看完这个入口，再按下表跳转。

| 走到哪里 | 本例留下什么 | 从哪里读 |
| --- | --- | --- |
| 分类 | `temperature_sensor`，决定到哪个产品类别找数据 | [Classification](./classification.md) |
| 计划 | 工作温区覆盖 0–200 ℃、标称电阻 100 Ω 或 1000 Ω，以及等级要求 | [Planner](./planner.md) |
| 校验 | 可执行的字段、操作符及条件值，或具体拒绝原因 | [Validator](./validator.md) |
| 合并会话 | 将这轮变更应用到有效条件。用户接着说“改为 0–150 ℃”，用同一状态处理 | [Query State](./query-state.md) |
| 筛选 | 用目录规格核对工作温区和标称电阻，再按独立温度精度规则核验 A 级 | [Filter](./filter.md) |
| 召回与回答 | 本题的精度分支直接渲染查表结果。带资料问题的普通路径会召回证据并生成回答 | [Retrieval](./retrieval.md) · [Generation](./generation.md) |
| 向量化 | 普通资料问答会用查询向量比较文档片段。建索引时已生成片段向量 | [Embedding](./embedding.md) |

<!-- OWNER_DESIGN_INPUT_START -->

把问题、计划、有效条件、筛选结果和回答分开保存或传递，维护者就能判断差异出现在哪一段。例如用户说「改成 0 到 150 ℃」，若计划识别了替换操作却仍筛出旧温区结果，应先检查状态合并和筛选输入。每个阶段提供下游可以核对的产物。

<!-- OWNER_DESIGN_INPUT_END -->

## 从异常结果反查代码

| 看到的现象 | 先看哪个产物 |
| --- | --- |
| “改为 0–150 ℃”后仍用旧温区 | 对比本轮 `QueryPlan` 和合并后的 `QueryState` |
| 只剩 PT1000 | 对照 `filter_groups` 是否保留了 100 Ω 和 1000 Ω 两项 |
| 候选为空 | 先看筛选状态、被拒条件和证据不足的项目，再判断是否确实无匹配 |
| 回答用了别的型号的说明 | 核对证据上的 `binding_basis` 和 `applicable_candidate_ids` |
| 回答只列出几款 | 对比候选总数、`state.limit` 和回答实际展示数 |

在已拉取的源码根目录，可以用下面的命令定位定义和调用。阅读测试文件也能直接看到输入、夹具和断言，它们比直接发一次线上请求更容易定位分支。

```bash
git grep -n 'run_v2_turn\|run_v2_state' -- qwen_product_kb
git grep -n 'execute_filter_query\|accuracy_results' -- qwen_product_kb
```

[Q17/Q19 候选与回答测试](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/tests/test_q17_q19_candidate_answer_contract.py#L1)用于理解温区、精度及展示之间的约定。企业微信生产链路使用独立旧核心，版本参照[企业微信管理](../operations/wecom-management.md)。
