# 回归测试

回归测试用于确认改动之后，原来能够正确处理的选型和问答场景仍然成立。比较结果时，要同时看系统理解的条件、找到的候选和回答所依据的资料。

## Golden Gate Regression

<!-- CODEX_TECHNICAL_INPUT_START -->

Golden Gate Regression 将经典 25 题组织为可重复检查的基准，并标出必须通过的关键案例。它用于在修改前后发现旧场景是否退化。正式执行入口、基线版本和验收状态待核实。

<!-- CODEX_TECHNICAL_INPUT_END -->

## 经典 25 题与专项测试

<!-- CODEX_TECHNICAL_INPUT_START -->

经典 25 题是既有的代表性问题集。专项测试聚焦更窄的行为，例如比较条件是否被保留，或证据不足时是否给出过度肯定的选型建议。最终题库与专项覆盖范围待确认。

<!-- CODEX_TECHNICAL_INPUT_END -->

## 执行与验收

待补充：准备数据、运行命令、结果核对项及失败后的定位方式。
