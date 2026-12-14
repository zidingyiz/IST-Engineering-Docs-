# 会话数据库

会话数据库保存应用运行过程中产生的数据。主工作树中，SQLite 主要承担账户、访客与会话等运行状态。传感器型号和技术规格来自[结构化产品数据](../architecture/database.md)。处理用户对话之前，需要先确认会话所属用户和可访问范围。

## 会话隔离与运行数据

<!-- OWNER_DESIGN_INPUT_START -->

待作者填写：说明多用户隔离方式、运行数据库的查询入口与数据范围。

<!-- OWNER_DESIGN_INPUT_END -->

## 维护、清理与备份

<!-- CODEX_TECHNICAL_INPUT_START -->

维护时先确认环境、数据范围和影响，再用只读查询核对要处理的记录。清理或修改前应备份并确认可恢复，避免误删会话或遗漏关联记录。生产表结构、服务器位置 `[SERVER_PATH_PENDING]` 和操作步骤待核实。

<!-- CODEX_TECHNICAL_INPUT_END -->
