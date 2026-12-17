# 网页管理

本页用于查看 Web 服务代码、检查网页故障和在维护窗口启停服务。先按[服务器登录](./server.md)连接，接下来的命令都在服务器终端运行。公网网页入口从受控的《生产运维命令与路径》领取。

## 1. 确认 Web 服务能否应答

```bash
systemctl is-active nginx.service
systemctl is-active ist-ai-librarian.service
curl -fsS --max-time 5 http://127.0.0.1:8501/_stcore/health
```

正常时前两行返回 `active`，健康检查返回 `ok`。本机健康检查通过后，再在浏览器用公司提供的网页地址检查登录页、使用获准账号登录，并用 PT1000 温区及精度题验证问答。网页打不开且本机检查通过时，优先查域名、HTTPS 和代理。只有问答失败时，记录发生时间并查[告警日志](./server.md)。

<!-- OWNER_DESIGN_INPUT_START -->

先区分访问、登录和业务查询故障。只读检查可避免把路由或授权误判为模型故障。

<!-- OWNER_DESIGN_INPUT_END -->

## 按症状排查

按症状找到第一站。Web 的[健康检查](#_1-确认-web-服务能否应答)只验证服务能应答；登录和问答分别用获准的测试账号复现。

| 症状 | 先查哪里 | 正常表现或下一站 |
| --- | --- | --- |
| 网页能打开，登录失败 | 同一入口用获准测试账号验证，记录是否拒绝登录、登录后被退回，还是缺查询权限 | 登录应进入对应角色的页面。只有一个账号受影响时先查账号状态和权限；多人同时失败时查[Web 服务告警和状态库](./server.md#_5-识别服务、实际源码目录和告警) |
| 登录正常，所有问答失败 | 查 Web 健康和同一时段的服务日志，再看模型角色配置与索引是否成对可读 | 健康返回 `ok`。若全部问答失败，按日志区分模型调用、目录读取或索引载入问题，见[模型配置](./model-config.md) |
| 问答能答，只有选型错或候选突然变少 | 留下脱敏问题，按[流程总览](../pipeline/index.md#从异常结果反查代码)对照计划、已执行条件、候选和证据 | Q19 应保留 PT100/PT1000 同组 OR，分别核对工作温区和精度适用温区。若输入相同且版本有变，对照[验收基线](../reference/regression-tests.md#用-q19-核对上线结果) |
| 企业微信收到消息，但没有回复 | 查[长连接和队列](./wecom-management.md#_1-查看长连接是否已就绪)，再按同一时间点看接收、后端处理和回复确认 | 健康文件应持续刷新且已认证。队列积压看后端处理；处理已完成但用户无回复时看回复确认及长度限制 |

## 2. 打开当前运行的 Web 代码

```bash
web_dir=$(systemctl show ist-ai-librarian.service -p WorkingDirectory --value)
printf '%s\n' "$web_dir"
cd "${web_dir:?Web 工作目录为空}"
ls -ld -- qwen_product_kb/app_query_schema.py src CSV
sed -n '1,60p' qwen_product_kb/app_query_schema.py
```

`qwen_product_kb/app_query_schema.py` 是 Web 入口，`qwen_product_kb/` 下可以继续查看问答实现，`src/` 有产品数据处理脚本，`CSV/` 是[产品八表](../architecture/database.md)。`sed` 只显示指定行，供定位文件。

## 3. 启动 Web

<!-- CODEX_TECHNICAL_INPUT_START -->

在恢复或维护窗口运行。启动后执行健康检查，首次探测超时可等几秒再执行一次。仍不通过就查看告警和工作目录。

```bash
sudo -n /usr/bin/systemctl start ist-ai-librarian.service
systemctl is-active ist-ai-librarian.service
curl -fsS --max-time 5 http://127.0.0.1:8501/_stcore/health
```

正常时返回 `active` 和 `ok`，随后在浏览器确认登录与问答。

## 4. 停止 Web

先通知业务并等待正在进行的请求结束。执行后，Web 问答在重新启动前不可用。

```bash
sudo -n /usr/bin/systemctl stop ist-ai-librarian.service
systemctl is-active ist-ai-librarian.service
```

预期显示 `inactive`。此时 `is-active` 返回非零是正常结果。维护完成后使用上面的启动步骤并复查网页。运行状态与开机自启动是两项设置，日常启停只用 `start` 和 `stop`。

<!-- CODEX_TECHNICAL_INPUT_END -->

本轮核对了生产健康检查、源码定位、日志读取和启停权限。启停命令留给维护窗口。
