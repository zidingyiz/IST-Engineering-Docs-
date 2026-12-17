# 回归测试

回归测试用于确认改动之后，原来能够正确处理的选型和问答场景仍然成立。比较结果时，要同时看系统理解的条件、找到的候选和回答所依据的资料。

## Golden Gate Regression

<!-- CODEX_TECHNICAL_INPUT_START -->

Golden Gate Regression 用固定检查条件发现回归。它有独立夹具和判定脚本，执行说明见下文。

<!-- CODEX_TECHNICAL_INPUT_END -->

## 经典 25 题与专项测试

<!-- CODEX_TECHNICAL_INPUT_START -->

经典 25 题是既有的代表性问题集。专项测试聚焦更窄的行为，例如比较条件是否被保留，或证据不足时是否给出过度肯定的选型建议。最终题库与专项覆盖范围待确认。

<!-- CODEX_TECHNICAL_INPUT_END -->

## 执行与验收

先用最小集合验证这次改动，再按需要运行完整回放。

## 分开使用两套题库

实际 Golden Gate 入口为 `src/run_golden_regression.py`，基线文件是 `qwen_product_kb/tests/fixtures/golden_regression/golden_cases.json`。其中的规则比较操作、候选和披露。经典 25 题由 `src/run_classic_test_suite.py` 及受控录制证据维护。[2026-08-26 经典 25 题报告](https://github.com/zidingyiz/IST-Librarian/blob/e65058056322cbbfcd244044124125ebadda31b0/docs/classic-25-historical-report.md)保留旧版原回答及评价，供复用题目和历史回看。当前版本重跑时答法、候选、数量或引用可能有变化，按当前条件和证据验收。

交接时先读 `qwen_product_kb/tests/test_golden_regression_gate.py` 的离线断言，以及 README 里的 40 项冒烟入口。回放验证关注条件、状态、候选和证据边界。Golden Gate 的直接执行入口可能访问模型；需要录制传输或另行批准。没有预期结果的案例记待判定。

已知结果是冻结版 238 项定向测试和 40 项冒烟通过；生产仅验收 Q22 和 Q19。本轮在冻结源码副本另跑了下面的最小离线集合，共 91 项通过。

## 最小上线验收

先在隔离环境执行相关测试，再按实际改动安排少量真实冒烟。只改文档时构建文档；改到运行行为时按下表取对应测试和对照问题。

| 改动 | 离线先验证 | 真实冒烟核对 |
| --- | --- | --- |
| Planner、分类或条件合并 | `test_model_role_configuration.py`、`test_p1_guard_accuracy_session.py`。用固定输入比较原句、计划、执行条件，覆盖 OR、追问替换和撤销 | Web 用获准账号在新会话跑 Q19，再改温区，核对条件和证据变化 |
| 八表、产品 JSON 或精度规则 | `test_eight_table_schema.py`、`test_db_grounded_filters.py`、`test_temperature_accuracy_simple_p3.py`。查改动变体及一条同类对照，核对精度查表指纹 | 查本次受影响产品，再用 Q19 核对独立温度精度分支 |
| RAG 知识片段、索引或 Embedding | `test_rag_candidate_knowledge_binding.py`。校验清单与向量，加入一个同类不同型号的反例 | 问具体型号的接线或安装，核对引用片段确实适用于它 |
| 企业微信通道 | 隔离 SDK 及合成多轮测试，核对身份、状态、去重、回复确认和回退 | 使用获准内部账号先查一题、再追问；核对回复送达及当前版本的长回复行为，见[企业微信管理](../operations/wecom-management.md) |

::: details 在源码仓库运行离线最小集合
在仓库根目录运行。离线用例使用本地资料或模拟客户端；如果首次需要装测试依赖，下载软件包与访问模型服务是两件事。

```bash
PYTHONPATH="$PWD/qwen_product_kb" uv run --locked --no-install-project --with pytest python -m pytest -q \
  qwen_product_kb/tests/test_model_role_configuration.py \
  qwen_product_kb/tests/test_p1_guard_accuracy_session.py \
  qwen_product_kb/tests/test_db_grounded_filters.py \
  qwen_product_kb/tests/test_temperature_accuracy_simple_p3.py \
  qwen_product_kb/tests/test_rag_candidate_knowledge_binding.py \
  src/tests/test_eight_table_schema.py
```

经典 25 题完整录制夹具在受控工程归档。`test_q17_q19_candidate_answer_contract.py` 中部分测试依赖该录制文件。历史的 `test_planner_constraint_guard.py` 有旧模型配置夹具，与冻结运行时的字段有差异。把这些旧测试作为补充定位材料，执行时记录夹具版本。
:::

### 用 Q19 核对上线结果

用新会话输入“实验室设备需要达到 Class A 级精度，测量范围 0–200 ℃，请推荐合适的 Pt100 或 Pt1000 型号。”

1. **看条件。** 产品范围是铂 RTD。100 Ω 与 1000 Ω 同组 OR，工作温区覆盖 0–200 ℃。A 级须按这段温区核对精度证据。
2. **看候选。** 记录可核实、部分温区和证据不足三类的数量。上次生产验收为 187／0／10，正文展示 10 款。抽查一款规格的工作温区、精度适用区间与来源。
3. **看追问。** 在同一会话改温区时，确认电阻备选条件仍在。只针对已核验的参数给出结论，缺应用资料时说明待验证。

目录更新后，在相同问题下用旧、新版本分别记录有效条件、候选 ID 和证据分组。按 CSV、精度规则或资料来源归类新增、移除和分组变更，抽查代表性变体。解释清楚后，保存新提交、资产指纹、预期差异和代表性样例为新基线。若条件、产品证据或资料绑定发生无法解释的变化，先定位差异再发布。

## 业务验收范围

| 产品与问法 | 当前有的证据 | 使用边界 |
| --- | --- | --- |
| 温度传感器选型 | Web 生产实测 Q22（PT1000，306 款候选）和 Q19（0–200 ℃、A 级、PT100 或 PT1000） | 精度适用区间需覆盖目标温区。字段或适用范围缺失时，说明证据不足 |
| 电导率产品的型号、规格查询 | 本轮用完整八表离线重建并按订货号复查 LFS1K0.1107；RAG 绑定另有离线测试 | 接线、安装或介质兼容性需核对资料适用的型号、变体与工况 |
| 流量、湿度等目录范围 | 以对应产品的本地夹具和资料证据为准。本次生产冒烟范围为两条温度题 | 目录中有记录时，可以给出有来源的参数。介质、封装或安装信息缺失时，保留待核实项 |
| 企业微信新版 | Linux 隔离验证及模拟 ACK，真实多轮和管理员权限仍待完成 | 将离线链路可用和线上业务验收分别记录 |

例如某款铂 RTD 的工作温区包含 0–200 ℃，但资料只给到 150 ℃ 的 A 级适用温区，就只报告可证实的那一段。某型号缺安装说明时，给出参数和可查资料，安装能力留待核对。
