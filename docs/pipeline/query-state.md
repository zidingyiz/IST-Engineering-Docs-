# Query State 会话状态

## 模块用途

Query State（会话状态）记录当前对话中仍然适用的查询条件，让用户在追问时可以接着上一次的选择继续查。后续查询规划可结合状态理解用户提到的「这些型号」或「刚才的温度范围」。

## 系统级设计思想

<!-- OWNER_DESIGN_INPUT_START -->

待作者填写：说明状态更新时机、跨轮合并规则及异常时何时保留或丢弃已有条件。

<!-- OWNER_DESIGN_INPUT_END -->

## 输入与输出

例如，「还要适合室外」表示追加条件，「把温度范围改一下」表示替换条件，「取消安装方式要求」表示移除条件。有效条件应归属当前会话，不同用户或另起的查询需要明确边界。状态结构和存储方式待核实。运行数据的维护见[会话数据库](../operations/session-database.md)。

### 实现细节待确认

<!-- CODEX_TECHNICAL_INPUT_START -->

待核实：核实会话隔离、读写入口和异常恢复，存储维护见[会话数据库](../operations/session-database.md)。

<!-- CODEX_TECHNICAL_INPUT_END -->

## 主要代码接口

| 接口名 | 用途 | 位置 |
| --- | --- | --- |
| 待最终代码确认 | 待补充 | `[FINAL_REPOSITORY_PATH_PENDING]` |
