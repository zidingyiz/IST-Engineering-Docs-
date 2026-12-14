# Embedding 向量化

## 模块用途

Embedding（向量化）把一段文字转换成一组数字，便于比较两段文字的意思是否接近。输入可以是用户问题或产品文档片段，输出是供知识检索比较的向量。

## 系统级设计思想

<!-- OWNER_DESIGN_INPUT_START -->

待作者填写：说明查询向量与索引向量应保持哪些一致性约束，以及向量化失败时的取舍。

<!-- OWNER_DESIGN_INPUT_END -->

## 输入与输出

例如，问「如何接线」时，检索可能找到标题为「引脚连接」的说明。向量相近可以帮助找到资料，工作温度是否覆盖某个范围仍要用产品字段比较。参见 [RAG 知识架构](../architecture/rag.md)。

### 实现细节待确认

<!-- CODEX_TECHNICAL_INPUT_START -->

待核实：核实向量化入口、输入预处理、输出约定以及与 [RAG 知识架构](../architecture/rag.md)的衔接。

<!-- CODEX_TECHNICAL_INPUT_END -->

## 主要代码接口

| 接口名 | 用途 | 位置 |
| --- | --- | --- |
| 待最终代码确认 | 待补充 | `[FINAL_REPOSITORY_PATH_PENDING]` |
