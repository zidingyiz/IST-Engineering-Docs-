# Query State 会话状态

`QueryPlan` 描述这轮要改什么，`QueryState` 描述到这轮为止真正生效的条件。Web 会把新的状态交给下一轮。追问结果不符合预期时，可以用两轮状态及中间计划定位变更出在哪一步。

<!-- OWNER_DESIGN_INPUT_START -->

把当前仍有效的条件集中放在 Query State 中，下一轮只需更新发生变化的部分。追加温区不应丢失前一轮选中的 PT1000，撤销温区也只影响相应条件。结构化状态保存筛选项、条件组、分类范围和必要的参考对象；对话消息另由会话层管理。多轮由此可以对照每次计划和更新后的状态。

<!-- OWNER_DESIGN_INPUT_END -->

## 跟两轮对话看一次合并

| 时点 | 用户动作 | 应核对的字段 |
| --- | --- | --- |
| 第一轮完成 | PT100 或 PT1000，覆盖 0–200 ℃ | `category` 为温度产品；`filter_groups` 保存电阻备选；温区在有效 `filters` 中 |
| 第二轮提交 | “温区改为 0–150 ℃” | 计划中温区的 `action` 是 `replace` |
| 第二轮执行 | 继续查询 | 新状态的温区是 0–150 ℃，原电阻组仍在；如查询同时含精度要求，继续核对 `temperature_accuracy_request` |
| 更新被拒绝 | 提交无法执行的变更 | 对照旧条件和 `compatibility_warnings` 中的 `FILTER_UPDATE_REJECTED` |

## 在 GitHub 按这个顺序读

| 接口名 | 用途 | 位置 |
| --- | --- | --- |
| `QueryState`、`to_dict()` | 找区别最大的几组字段。分类范围在 `category` 和 `structured_facets`，有效谓词在 `filters` 和 `filter_groups`，特定规则请求有自己的字段 | [状态数据结构](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/query_schema_v2.py#L113) |
| `apply_plan()` | 查看保留、替换、撤销的分支。重置或改查另一类别会从新状态开始。被拒的变更保留旧条件并加入警告 | [状态合并](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/query_schema_v2.py#L1696) |
| `run_v2_turn()` | 看合并之后怎样处理精度请求，以及状态如何随回答返回给网页 | [状态的调用位置](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/v2_pipeline.py#L446) |

[会话与精度测试](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/tests/test_p1_guard_accuracy_session.py#L1)适合对照追加、保持和撤销行为。运行数据的维护见[会话数据库](../operations/session-database.md)。
