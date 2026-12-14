# Validator / Normalization

## 模块用途

Validator（条件校验）检查查询条件能否用于筛选。Normalization（标准化）把意思相同的字段名或可换算的单位整理成一致表示。两者处理的是计划中的条件，目标是让 [Filter](./filter.md) 拿到有效、可比较的产品字段。

## 系统级设计思想

<!-- OWNER_DESIGN_INPUT_START -->

待作者填写：说明字段、单位、取值合法性的责任边界，以及动态 Filter 字段允许范围的来源。

<!-- OWNER_DESIGN_INPUT_END -->

## 输入与输出

例如，两个数值即使用了相同单位，也需要确认各自表示工作温度、存储温度还是别的参数。有效范围、比较符号和未知字段如何处理，应在最终规则冻结后说明。

### 实现细节待确认

<!-- CODEX_TECHNICAL_INPUT_START -->

待核实：核实字段映射、单位转换、合法性与动态字段约束的处理顺序。

<!-- CODEX_TECHNICAL_INPUT_END -->

## 主要代码接口

| 接口名 | 用途 | 位置 |
| --- | --- | --- |
| 待最终代码确认 | 待补充 | `[FINAL_REPOSITORY_PATH_PENDING]` |
