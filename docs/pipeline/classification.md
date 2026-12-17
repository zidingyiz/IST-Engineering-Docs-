# Classification 分类

分类在选型前先决定去哪类产品里查。比如“找能覆盖 0–200 ℃ 的 PT100 或 PT1000”进入温度产品范围，“改成 0–150 ℃”则继续在上一轮温度产品范围内查。后面的筛选字段和可比较数据都由这个范围决定。

<!-- OWNER_DESIGN_INPUT_START -->

先找问题中已经明确的产品身份和类别。精确订购号或明确类别可以走本地解析；需要结合上一轮条件时，再让分类模型协助。这样，「还要能到 150 ℃」能继续沿用前一轮的温度传感器类别，只有明确改查另一类产品时才切换。候选类别受产品目录限制，型号重名或已确认范围冲突时先澄清。

<!-- OWNER_DESIGN_INPUT_END -->

## 看一次分类决策

| 输入 | 优先看什么 | 对下游的影响 |
| --- | --- | --- |
| 用户输入已知产品名或订货号 | [识别目录中的产品身份](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/question_classifier.py#L116)；单轮编排也会先处理精确产品身份 | 已知身份能提供类别，需澄清的身份先处理 |
| 明确提到新的传感器类别 | 本地规则和当前类别 | 显式要求换类时带上 `category_action=replace` |
| “改成 0–150 ℃” | `current_category` 和历史 | 保持已有类别，交给 Planner 处理温区 |
| 无明确类别且没有可用上下文 | 目录给出的允许类别、分类模型结果 | `sensor_type` 仍为空时设置 `needs_clarification` |

## 在 GitHub 按这个顺序读

| 接口名 | 用途 | 位置 |
| --- | --- | --- |
| `run_v2_turn()` | 找精确产品身份、已确认范围和类别判断的顺序。这里决定 Planner 能收到什么类别 | [单轮流程](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/v2_pipeline.py#L446) |
| `classify_sensor_category()` | 看本地匹配、类别词、上下文和模型兜底。输出里的 `sensor_type`、`category_action` 与 `needs_clarification` 是交给调用方看的主要字段 | [Web V2 类别判断](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/question_classifier.py#L172) |
| `classify_question()` | 另一条问法和资料分类接口。跟这条 Web V2 选型链路时从上两行开始 | [旧分类入口](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/question_classifier.py#L379) |

范围错时先对照原句和上轮 `state.category`，再查分类结果来自规则、实体还是模型。确认类别正确后，再进入[计划](./planner.md)看 PT100/PT1000 被写成什么条件。
