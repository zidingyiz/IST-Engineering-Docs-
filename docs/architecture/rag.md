# RAG 知识架构

RAG（检索增强生成）在组织回答前先找相关资料，再把找到的内容交给大语言模型。它适合回答选型参数之外的问题，例如资料如何描述某个变体的安装条件。

## 知识文档与 Chunk

<!-- CODEX_TECHNICAL_INPUT_START -->

产品数据手册等资料可以切成 Chunk（便于单独检索的短段落）。合适的片段应保留读懂内容所需的上下文，并能追溯到来源。最终切分规则和保存的来源信息待核实。

<!-- CODEX_TECHNICAL_INPUT_END -->

## Embedding 索引与产品绑定

Embedding（向量化）把文字转换成可比较的一组数字。向量索引让系统找到与问题意思相近的片段，即使两者用词不同。型号或变体绑定用于缩小资料范围，避免把同系列另一型号的说明当成候选型号的依据。

### 系统级设计思想

<!-- OWNER_DESIGN_INPUT_START -->

结构化字段适合比较温度、阻值等明确条件，长文档适合回答安装、使用限制以及「为什么推荐」之类的问题。拆片后的向量负责快速找到相似资料，来源与产品归属负责限制证据的适用范围。在选型流程中，候选集合由已验证条件和结构化产品数据确定。

<!-- OWNER_DESIGN_INPUT_END -->

## 更新与验证

<!-- CODEX_TECHNICAL_INPUT_START -->

资料修订后，需要确认旧片段是否仍会被找出、新片段是否关联到正确型号，以及典型问题能否找到相应段落。最终索引版本与构建参数待确认。检索时如何挑选片段见[知识召回](../pipeline/retrieval.md)。

<!-- CODEX_TECHNICAL_INPUT_END -->

### 发布知识资源

`qwen_product_kb/Source/` 保存产品 JSON 和拆成片段的文本。每组索引的 `manifest.json` 记录行与资料元数据，`vectors.npy` 保存等顺序的向量。冻结包验证了两组 1,024 维索引，对应 10 和 1,212 行。更新应成对验证行数、维度和来源，绝不能混搭旧向量与新清单。

筛选已有候选时，召回需要核对变体或型号归属。产品通用介绍可以作为背景，证据不足的型号仍需明确标注。重建向量会调用 Embedding 服务，需要另行授权；元数据更新也要在独立副本验证。

### 按片段变化选择索引更新方式

在隔离副本中先把本次更新后的产品 JSON 放在仓库根目录。若只变更该 JSON 的来源元数据，且知识资料未改，用下面的命令尝试生成暂存清单。

```bash
uv run --locked --no-install-project python src/refresh_index_source_metadata.py \
  --output /tmp/ist-staged-manifest.json
```

命令逐个比较产品片段的文本、身份、顺序等字段，检查成功才输出暂存清单。`CHUNK_CHANGED_REEMBED_REQUIRED` 或片段数不符时，应走重建。此工具检查产品片段，知识资料改动需另行核对并重建相关索引。

下面的综合索引入口会调用 Embedding 服务。运行前准备获准的隔离配置。资料默认从仓库的 `qwen_product_kb/Source/` 读取，输出到单独目录。

```bash
uv run --locked --no-install-project python qwen_product_kb/ingest_conductivity.py \
  --product-json MVP_sensor_product_knowledge.json \
  --index-dir /tmp/ist-candidate-index
```

重建产物为 `manifest.json` 和 `vectors.npy`。先核对来源文件与哈希、向量模型和维度、片段数与向量行数，再用已知型号测试新资料能召回、相近型号的内容不会串用。发布时使用同一目录生成的清单与向量。
