# Filter 结构化筛选

筛选器用当前目录里的规格判断有效条件。对“PT100 或 PT1000，覆盖 0–200 ℃”，先决定可用的目录范围，再比较每个变体的标称电阻与工作温区。A 级精度由后面的专用查表核对。

<!-- OWNER_DESIGN_INPUT_START -->

筛选按目录中的真实参数进行判断。要求覆盖 0–200 ℃ 时，产品的工作温区要覆盖整个区间；随后仍要核对 A 级精度规则是否适用于这段区间。PT100 或 PT1000 属于备选关系，需要在同组使用 OR。输出应说明匹配、无匹配和证据不足的差别，避免为了凑数自动放宽条件。

<!-- OWNER_DESIGN_INPUT_END -->

## 用三条假设记录看匹配规则

| 已有规格 | 普通条件结果 | 原因 |
| --- | --- | --- |
| 100 Ω，工作温区 −50–250 ℃ | 匹配 | 电阻组满足一项，工作温区覆盖整个 0–200 ℃ |
| 1000 Ω，工作温区 20–250 ℃ | 不匹配 | 温区有重叠，但覆盖不到 0–20 ℃ |
| 1000 Ω，工作温区无可用证据 | 待核验 | 证据不足，不能计入已匹配候选 |

以上是用于读代码的假设数据。普通条件满足后，A 级分支还要检查精度适用区间。在真实 Q19 验收中，查表输出了 187 款可核实、0 款仅支持部分温区、10 款证据不足。这组数字来自当次部署的目录和请求。

## 在 GitHub 按这个顺序读

| 接口名 | 用途 | 位置 |
| --- | --- | --- |
| `execute_filter_query()` | 跟着目录范围、字段能力和实际谓词读完执行函数。结果里 `products` 放匹配项，`rejected` 放未执行条件，`unverified_product_ids` 放由于规格证据不足未能确认的变体 | [执行与结果](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/product_filter_v2.py#L514) |
| `_predicate_outcome()` / `_product_matches_groups()` | 看单个事实怎样返回匹配、不匹配或证据不足，以及如何组合组内 OR 和组间 AND | [单条件比较](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/product_filter_v2.py#L279) · [组比较](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/product_filter_v2.py#L390) |
| `accuracy_results()` | 进入独立的温度精度规则，核对工作温区、精度适用区间和等级要求 | [精度筛选](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/temperature_accuracy_query.py#L167) |

遇到零结果时先看 `status`。有效条件下的正常空结果、全部条件被拒和筛选执行不可用对应不同排查方向。
