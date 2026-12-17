# Embedding 向量化

向量化把产品记录、知识片段和用户问题变成可以比较的数字数组。比如“怎么接线”和“引脚连接”措辞不同，检索可以通过向量把它们放到同一批待核对的资料里。产品事实与适用关系仍由目录和证据确定。

<!-- OWNER_DESIGN_INPUT_START -->

资料索引建好后可以供多次查询复用。生成片段向量与查询向量时要使用匹配的模型，索引上线时一起核对维度、片段顺序和资料清单。字符重叠保留片段边缘的上下文，例如避免把一条安装限制从它限定的设备条件中切开。片段仍需带型号或资料归属，语义相似度无法代替这些信息。

<!-- OWNER_DESIGN_INPUT_END -->

## 先区分建索引和运行时查询

| 时点 | 输入 → 输出 | 排查重点 |
| --- | --- | --- |
| 离线建索引 | 产品 JSON 和知识 JSON/PDF → 文本片段 → 批量生成向量 → `manifest.json` 与 `vectors.npy` | 清单记录向量模型、维度、片段顺序及来源。向量的每一行对应清单中同位置的片段 |
| Web 读取索引 | 索引目录 → 清单、向量矩阵 | `load_index()` 检查两个文件都存在且片段数和向量行数相同 |
| 在线普通召回 | 用户问题 → 用清单所记录的模型生成查询向量 → `vectors @ query_vector` 得到各片段的分数 | 看模型和维度是否匹配，再看[召回](./retrieval.md)怎样限制候选与资料范围 |

## 在 GitHub 按这个顺序读

| 接口名 | 用途 | 位置 |
| --- | --- | --- |
| `build_sensor_index()` | 从来源 JSON/PDF 到片段与两个索引文件的完整入口。可对照 `sources`、`chunks` 和 `embedding_model` | [索引构建](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/kb.py#L531) |
| `embed_texts()` | 查看按批调用嵌入接口和向量归一化。读代码即可看清输入输出，实际执行会调用配置的服务 | [嵌入接口](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/kb.py#L157) |
| `load_index()` | 查看服务启动时如何读入两份关联文件 | [索引加载](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/kb.py#L672) |

想确认文件来源时，先看清单的来源文件名和哈希。有关资料结构见 [RAG 知识架构](../architecture/rag.md)。
