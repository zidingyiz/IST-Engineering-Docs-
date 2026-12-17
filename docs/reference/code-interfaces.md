# 代码接口速查

按模块查找正式代码接口。接口名、用途与位置将在代码和仓库结构确认后填写。

## 架构与数据

| 接口名 | 用途 | 位置 |
| --- | --- | --- |
| `build_knowledge()` | 验证并组装八表的产品记录 | `src/eight_table_converter.py` |

## 问答流程

| 接口名 | 用途 | 位置 |
| --- | --- | --- |
| `run_authorized_v2_turn()` | 核对权限并执行一轮查询 | `qwen_product_kb/auth/query_access.py` |

## 运维与集成

| 接口名 | 用途 | 位置 |
| --- | --- | --- |
| `Settings.from_env()` | 从私有环境取得模型配置 | `qwen_product_kb/kb.py` |

## 核实范围

<!-- CODEX_TECHNICAL_INPUT_START -->

表中仅收录已冻结并有复用价值的接口。

<!-- CODEX_TECHNICAL_INPUT_END -->

## Phase 3B.1 维护接口

位置相对已同步的 Web 发布仓库 `IST-Librarian`，基准为提交 `76549f7c6aa7`。企业微信旧生产副本的私有路径见内部交接，不能套用下表的文件位置。

| 接口名 | 用途 | 位置 |
| --- | --- | --- |
| `build_knowledge()` | 验证 CSV 关联并生成产品结构 | `src/eight_table_converter.py` |
| `load_index()` | 读出清单及行对齐的向量 | `qwen_product_kb/kb.py` |
| `run_authorized_v2_turn()` | 检查搜索权限，返回回答、状态、计划和证据 | `qwen_product_kb/auth/query_access.py` |
| `plan_query()`、`apply_plan()` | 生成计划并将有效操作写入状态 | `qwen_product_kb/query_schema_v2.py` |
| `execute_filter_query()` | 根据清单和状态生成候选及诊断 | `qwen_product_kb/product_filter_v2.py` |
| `retrieve_balanced_context()` | 检索与候选关联的片段 | `qwen_product_kb/retrieval_router.py` |
| `answer_v2()` | 输出有候选与证据边界的回答 | `qwen_product_kb/answer_v2.py` |

维护测试可把已加载的 manifest 和临时 `QueryState` 传给 `execute_filter_query(manifest, state)`，检查候选和拒绝原因。完整接口的入参以该提交源码为准；授权查询可能访问模型，离线环境应替换传输。
