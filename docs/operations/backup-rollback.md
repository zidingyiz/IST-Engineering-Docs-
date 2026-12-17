# 备份、恢复与回滚

本页用于确认正在运行的版本、找到历史发布和备份，并识别可以回退的目标。先按[服务器登录](./server.md)连接。下面的查询可以在服务运行时执行。

## 1. 查当前运行目录和历史发布

```bash
for unit in ist-ai-librarian.service ist-wecom-always-on.service ist-wecom-callback.service; do
  workdir=$(systemctl show "$unit" -p WorkingDirectory --value)
  printf '\n%s\n当前目录 %s\n' "$unit" "$workdir"
  case "$workdir" in
    */releases/*)
      release_root="${workdir%/releases/*}/releases"
      sudo -n find "$release_root" -mindepth 1 -maxdepth 1 -type d -print | sort
      ;;
    *)
      printf '当前工作目录在 releases 目录之外。查受控交接附件里的旧版目录。\n'
      ;;
  esac
done
```

当前运行目录以 `WorkingDirectory` 为准。这条命令列出的目录供比对。企业微信列表包含开发和测试阶段的发布。选择回退目标前，要找到部署记录，确认该版本此前作为生产运行过，以及对应的启动配置、代码、数据和索引均可用。Web 本次切换以前的版本保留在服务旧根目录，具体路径见受控的《生产运维命令与路径》。

## 2. 找切换时的备份

```bash
sudo -n find /var/backups -maxdepth 1 -type d -name 'ist-wrap-up-*' -print | sort
```

将本次部署记录中的备份目录路径粘贴到以下命令中。输出仅含目录路径。

```bash
printf '输入对应的备份目录：'
read -r BACKUP_DIR
sudo -n find "${BACKUP_DIR:?备份目录为空}" -mindepth 1 -maxdepth 1 -type d -print | sort
```

| 对象 | 恢复时的作用 |
| --- | --- |
| 服务定义与版本目录 | 核对旧启动配置和可运行源码 |
| 产品数据和知识索引 | 核对目标版本需要的结构化记录、资料及索引 |
| 运行状态的 SQLite 快照 | 供获准人员在隔离环境验证账户、会话等状态的恢复 |

<!-- OWNER_DESIGN_INPUT_START -->

优先回滚代码和启动指针，避免覆盖切换后产生的新会话。

<!-- OWNER_DESIGN_INPUT_END -->

## 3. Web 历史回滚记录与操作入口

<!-- CODEX_TECHNICAL_INPUT_START -->

12 月 17 日首次 Web 切换遇到运行账号无法读取新依赖。恢复旧启动配置后，HTTP 回到 200。修复目录读取权限后再次切换成功。核对旧版时，应能在受控附件看到原有应用入口、原启动路径和本次新增的 systemd 覆盖文件。

需要按旧版恢复时，安排维护窗口，依照受控附件《部署与回滚交接》确认覆盖项、备份位置和旧入口，再切换 Web 的启动配置。回退后，用[网页管理](./web-management.md)里的健康检查验证 Web，用获准账号验证登录和代表性选型。企业微信使用独立服务和版本，出现企业微信故障时先根据其部署记录识别目标版本。

这次核对执行了版本与备份查找。生产备份包含 4 个 Web 和 3 个企业微信 SQLite 一致性快照。实际回滚和状态库恢复属于接管后的受控操作。

<!-- CODEX_TECHNICAL_INPUT_END -->
