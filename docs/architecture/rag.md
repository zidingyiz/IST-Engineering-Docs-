# RAG 知识架构

RAG（检索增强生成）在组织回答前先找相关资料，再把找到的内容交给大语言模型。它适合回答选型参数之外的问题，例如资料如何描述某个变体的安装条件。

## 知识文档与 Chunk

<!-- CODEX_TECHNICAL_INPUT_START -->

产品数据手册等资料可以切成 Chunk（便于单独检索的短段落）。合适的片段应保留读懂内容所需的上下文，并能追溯到来源。最终切分规则和保存的来源信息待核实。

<!-- CODEX_TECHNICAL_INPUT_END -->

## Embedding 索引与产品绑定

Embedding（向量化）把文字转换成可比较的一组数字。向量索引让系统找到与问题意思相近的片段，即使两者用词不同。型号或变体绑定用于缩小资料范围，避免把同系列另一型号的说明当成候选型号的依据。

<!-- OWNER_DESIGN_INPUT_START -->

待作者填写：解释 Chunk 如何与 Model 或 Variant 关联，并记录索引和绑定策略的取舍。

<!-- OWNER_DESIGN_INPUT_END -->

## 更新与验证

<!-- CODEX_TECHNICAL_INPUT_START -->

资料修订后，需要确认旧片段是否仍会被找出、新片段是否关联到正确型号，以及典型问题能否找到相应段落。最终索引版本与构建参数待确认。检索时如何挑选片段见[知识召回](../pipeline/retrieval.md)。

<!-- CODEX_TECHNICAL_INPUT_END -->
