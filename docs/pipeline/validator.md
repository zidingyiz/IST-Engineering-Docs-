# Validator 校验与标准化

Planner 可能生成目录无法执行的条件。本模块先整理模型的 JSON，再按当前产品范围确认字段、值、操作符和单位可执行。筛选时还会对实际加载的目录复核。

<!-- OWNER_DESIGN_INPUT_START -->

模型返回的计划只是建议，字段契约决定它能否进入筛选。校验先核对产品类别是否支持字段，再检查操作符、数据类型、单位和条件结构。例如区间覆盖需要两个有效端点，工作温区和精度适用温区各有自己的含义。遇到无法执行的操作，应保留拒绝原因，避免错误条件改变候选。

<!-- OWNER_DESIGN_INPUT_END -->

## 两次检查分别管什么

| 检查点 | 示例 | 失败后从哪里找原因 |
| --- | --- | --- |
| 计划写入会话前 | “覆盖 0–200 ℃”需要两个可比较的端点。用户只说“高温”时，由模型填出的具体阈值可能触发 `UNSUPPORTED_QUANTIFICATION` | `plan.raw.operation_validation` 中的 `status` 和 `errors`，再看原句 |
| 真正比较产品前 | 字段可能已知，但在当前类别、子类或介质的目录里没有对应能力。这样的条件可被标记为 `OUT_OF_SCOPE` | `FilterQueryResult.rejected` 中的 `reason`、`operation` 和 `scope` |
| 同一个 OR 组 | PT100 或 PT1000 的其中一项无效时，执行层拒绝整组，避免只剩一个备选 | 该项诊断会附带整组 `group` |

## 在 GitHub 按这个顺序读

| 接口名 | 用途 | 位置 |
| --- | --- | --- |
| `normalize_plan()` | 从模型 JSON 构建 `QueryPlan`。沿 `operations` 与 `filter_groups` 找规范字段及诊断放在哪里 | [计划归一化](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/query_schema_v2.py#L844) |
| `validate_plan_operations()` | 遍历单项和组内条件，写入 `operation_validation`，并检查定量要求是否有原句依据 | [写入前的校验](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/query_schema_v2.py#L813) |
| `catalog_for_products()`、`operation_contract_error()` | 查看当前产品集合支持的字段及条件结构，再查比较器要求的单位和操作符 | [执行字段表](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/filter_contract.py#L110) · [条件契约](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/product_filter_v2.py#L461) |
| `execute_filter_query()` | 查看本次实际执行了哪些项，区分全部拒绝和部分执行 | [执行时的复核](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/product_filter_v2.py#L514) |

对照计划里提出的条件和实际生效的条件。这样可以区分“条件没有执行”和“条件执行了，但没有产品满足”。
