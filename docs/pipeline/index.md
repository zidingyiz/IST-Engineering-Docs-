# 问答流程总览

问答流程把自然语言问题变成可检查的产品条件，再把产品和资料整理成回答。以下用假设的传感器选型问题串联各模块，表示职责关系。实际执行顺序与特殊分支待核实。

## 主流程与特殊分支

1. 用户提出工作温度要求，并询问安装条件。分类识别产品范围，查询计划把温度要求和资料问题整理出来。
2. 校验检查参数名、比较方向与单位，筛选用可比较的条件检查产品记录，得到候选。
3. 知识召回可以借助向量化找到与问题意思相近的资料，并结合候选型号缩小范围。回答生成汇总候选和资料依据。
4. 用户追问时，会话状态用于接续仍适用的条件。范围不清或证据不足时，应根据具体情形说明缺口或澄清需求。

<!-- OWNER_DESIGN_INPUT_START -->

待作者填写：梳理一次问答的实际执行顺序、分支条件和各阶段交接的数据。说明缺少上下文、无结果及多轮追问走哪些路径。

<!-- OWNER_DESIGN_INPUT_END -->

## 各模块入口

以下按导航顺序列出。理解选型时可把 Planner、Validator、Filter 连读，再看 Embedding 如何帮助 Retrieval 查找资料。

1. [Classification 分类](./classification.md)
2. [Embedding 向量化](./embedding.md)
3. [Planner 查询计划](./planner.md)
4. [Validator 校验与标准化](./validator.md)
5. [Filter 结构化筛选](./filter.md)
6. [Retrieval 知识召回](./retrieval.md)
7. [Generation 回答生成](./generation.md)
8. [Query State 会话状态](./query-state.md)
