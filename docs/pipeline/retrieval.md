# Retrieval 知识召回

召回负责给已经找到的产品补充资料。假设用户问“这些 LFS 电导率传感器怎么接线”，筛选器或产品身份解析先圈定相关产品，召回再从索引里给这些产品找可用的接线片段。

<!-- OWNER_DESIGN_INPUT_START -->

召回优先查找与查询和候选相关的资料，随后检查片段是否真的适用于对应型号或变体。同系列产品可能使用措辞近似的手册，也可能有不同的封装、引脚或安装要求。无法确认归属的片段可作背景或提示进一步查证，具体产品结论应引用能绑定到该产品的证据。

<!-- OWNER_DESIGN_INPUT_END -->

## 一条资料怎样进入回答

1. 普通问答分支传入问题、产品类别、有限数量的当前候选，必要时传入唯一型号。已有查询向量可直接复用，否则由召回生成。
2. 资料片段先按类别和适用性限定范围，再按向量相似度排序。产品目录记录和知识资料返回为两个结果列表。
3. 知识命中附带 `binding_basis` 及 `applicable_candidate_ids`。接线说明引用的是同类产品、同一型号还是某个具体变体，要从这些绑定信息判断。
4. 在普通 Web 筛选分支，回答使用筛选器提供的产品列表和召回得到的知识片段。A 级温度精度专用分支查表后直接渲染结果。

例如，一段文字同时包含“接线”和“电导率”，仅有关键词相似只能帮助排序。排查某款变体能否使用该说明时，先看它是否在片段绑定的候选 ID 里。

## 在 GitHub 按这个顺序读

| 接口名 | 用途 | 位置 |
| --- | --- | --- |
| `_answer_filter_query()` | 查候选从哪里来、传入多少个，以及排序后哪些结果交给回答 | [筛选与召回的连接点](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/v2_pipeline.py#L210) |
| `retrieve_balanced_context()` | 看 `product_hits` 与 `knowledge_hits` 怎么取、各路排序的上限及输出字段 | [召回入口](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/retrieval_router.py#L246) |
| `bind_knowledge_to_candidates()` | 对照片段归属标注和候选身份，检查绑定条件 | [证据绑定](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/retrieval_router.py#L91) |

可先读[资料绑定测试](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/qwen_product_kb/tests/test_rag_candidate_knowledge_binding.py#L1)里的夹具，观察同类别但不同型号的片段怎样处理。[向量化](./embedding.md)解释相似度数据从哪里来。
