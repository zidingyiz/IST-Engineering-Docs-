# 会话数据库

会话数据库保存应用运行过程中产生的数据。主工作树中，SQLite 主要承担账户、访客与会话等运行状态。传感器型号和技术规格来自[结构化产品数据](../architecture/database.md)。处理用户对话之前，需要先确认会话所属用户和可访问范围。

## 会话隔离与运行数据

<!-- OWNER_DESIGN_INPUT_START -->

状态库应独立保护，不放进项目发布包。优先核对备份副本，一致性检查通过仍需做恢复演练。

<!-- OWNER_DESIGN_INPUT_END -->

## 维护、清理与备份

<!-- CODEX_TECHNICAL_INPUT_START -->

维护时先确认环境、数据范围和影响，再用只读查询核对要处理的记录。清理或修改前应备份并确认可恢复，避免误删会话或遗漏关联记录。生产切换时的备份目录按[备份、恢复与回滚](./backup-rollback.md)查找。先向有数据权限的维护人领取一份可访问的隔离副本。

<!-- CODEX_TECHNICAL_INPUT_END -->

## 状态库与清理影响

下面的文件名来自生产切换时的快照清单。这里的影响按对应数据职责说明，实际调整先在隔离副本演练。

| 渠道与库 | 内容 | 删除相关记录可能影响 |
| --- | --- | --- |
| Web `users.db` | 注册账户、权限及应用设置 | 用户无法登录、角色或应用设置丢失 |
| Web `conversations.db` | 登录用户的历史对话 | 对话列表、历史消息和后续追问上下文缺失 |
| Web `guest_sessions.db` | 访客会话和临时状态 | 活跃访客丢失会话进度或需要重新建立会话 |
| Web `contact_submissions.db` | 联系表单及提交记录 | 历史提交查不到，后续联系或追踪受影响 |
| 企业微信 `store.sqlite` | 长连接会话、消息、处理尝试与计数 | 在途处理、追问条件、回复确认或次数状态受影响 |
| 企业微信 `admission.sqlite` | 共享接纳和消息去重状态 | 已接收的消息可能被再次接纳或重复处理 |
| 企业微信 `budget.diagnostics.sqlite` | 用量、次数及诊断台账 | 用量统计、对账及问题追溯出现缺口 |

已留存 4 个 Web 和 3 个 WeCom SQLite 一致性快照。旧 HTTP 回调如仍收业务事件，要单独核对它的状态与备份。**保留期和可清理范围待按公司数据约定确认，完整隔离恢复待验收。** 可先列出计划清理的对象、时间范围和命中数量，再对隔离快照做完整性检查与恢复测试。至少核对 Web 的登录和会话，以及 WeCom 的会话、去重和计数在恢复后符合预期。

## 安全查询、备份与清理

Web 的账户、会话、访客和联系表单使用运行 SQLite，企业微信另有自己的会话、去重与次数及用量状态。产品八表和索引见[产品数据](../architecture/database.md)。

在存放隔离快照的公司受控终端运行下列命令，输入快照文件的绝对路径。脚本使用 Python 自带的 SQLite 模块，只读打开现有文件，输出完整性检查结果和表名。

```bash
printf '输入隔离快照的完整路径：'
read -r SNAPSHOT
python3 - "${SNAPSHOT:?快照路径为空}" <<'PYSQL'
import sqlite3
import sys
from contextlib import closing
from pathlib import Path

path = Path(sys.argv[1]).resolve(strict=True)
with closing(sqlite3.connect(path.as_uri() + "?mode=ro", uri=True)) as db:
    for result, in db.execute("PRAGMA quick_check"):
        print(result)
    for name, in db.execute("SELECT name FROM sqlite_schema WHERE type='table' ORDER BY name"):
        print(name)
PYSQL
```

第一行正常返回 `ok`，之后是供核对的表名。完整性检查只能验证快照结构。恢复演练还需在隔离环境验证服务能使用该快照。清理前确认保留政策、影响范围与可恢复的备份，把写入安排在批准窗口。
