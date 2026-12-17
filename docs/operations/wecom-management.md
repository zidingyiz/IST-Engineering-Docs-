# 企业微信管理

当前接收问答的是企业微信机器人长连接。SDK（接入组件）把消息交给 always-on 适配器，适配器完成用户校验、排队、调用问答核心和回复确认。旧 HTTP callback 另有独立服务。先按[服务器登录](./server.md)连接，后续命令在服务器执行。

## 1. 查看长连接是否已就绪

```bash
systemctl is-active ist-wecom-always-on.service
```

`active` 表示进程存在。要检查机器人连接和队列，从受控的《生产运维命令与路径》取 **WeCom 健康文件**的完整路径，在服务器输入。

```bash
printf '输入 WeCom 健康文件的完整路径：'
read -r WECOM_HEALTH
sudo -n python3 - "$WECOM_HEALTH" <<'PY'
import json
import sys
import time
from pathlib import Path

path = Path(sys.argv[1])
data = json.loads(path.read_text())
print("文件更新时间距今（秒）", int(time.time() - path.stat().st_mtime))
for key in ("authenticated_ready", "global_stop", "queue_depth", "in_flight"):
    print(key, data[key])
PY
```

正常时文件更新时间接近当前时间，`authenticated_ready` 为 `True`，`global_stop` 为 `False`。维护前等 `queue_depth` 和 `in_flight` 都降到 0。文件过期或连接未认证时，先检查告警。服务启动后也要重新执行这一节，避免把启动前遗留的健康文件当成恢复证据。

```bash
sudo -n journalctl -u ist-wecom-always-on.service --since '15 minutes ago' -p warning -n 20 --no-pager
```

<!-- OWNER_DESIGN_INPUT_START -->

由 adapter 统一处理授权、去重和回复确认。Web 与企业微信会话需保持隔离，即使后续使用同一核心版本。

<!-- OWNER_DESIGN_INPUT_END -->

## 2. 查看生产版代码

```bash
wecom_dir=$(systemctl show ist-wecom-always-on.service -p WorkingDirectory --value)
printf '%s\n' "$wecom_dir"
cd "${wecom_dir:?企业微信工作目录为空}"
ls -ld -- src/ist_wecom_adapter/always_on_service.py bot/src/ist_wecom_bot core-snapshot/app
```

`src/ist_wecom_adapter/always_on_service.py` 是长连接运行入口，`src/ist_wecom_adapter/` 是适配器，`bot/src/ist_wecom_bot/` 是企业微信 SDK 层，`core-snapshot/app/` 是这一版使用的问答核心。

### 查看旧 HTTP 回调代码

旧回调运行在单独的单元和目录。用途尚待核实，长连接故障时先按上面的路径排查。

```bash
callback_dir=$(systemctl show ist-wecom-callback.service -p WorkingDirectory --value)
printf '%s\n' "$callback_dir"
cd "${callback_dir:?旧回调工作目录为空}"
ls -ld -- wecom_kf_callback.py wecom_kf_adapter
```

### 旧 HTTP 回调的路由与影响

| 目前能确认的事 | 能据此判断什么 |
| --- | --- |
| 归档显示 Nginx 把 `/wecom/kf/callback` 转发到旧回调进程，Web 根路径另走 Web 服务 | 两个入口分开，旧回调有自己的路由与监听 |
| 历史部署时，回环健康返回 200，公网回调曾返回应用层 503 | 证明当时请求能走到进程。健康和路由结果都无法证明真实业务消息已成功处理 |
| 当前已知问答通道使用 always-on 长连接 | 旧回调有无业务流量、是否仍绑定某个企业微信应用，仍待以平台配置和请求记录核实 |

接手时按这三步核对。先在企业微信管理后台查看相关应用是否仍登记该回调 URL。再查代理与旧回调进程在相同时间窗口的请求记录，只记录时间、路径、状态码和请求数。若看到请求，继续区分平台验证、探测和实际事件。若窗口中没有请求，记下观察日期与时长。

```bash
systemctl is-active ist-wecom-callback.service
curl -fsS --max-time 5 -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8502/healthz
sudo -n journalctl -u ist-wecom-callback.service --since '7 days ago' -n 200 --no-pager
```

这些命令分别看进程、回环健康和服务日志。日志仅供内部检查；已保存的日志未必覆盖完整观察窗口。停止旧回调后，保留的代理路由可能报上游错误，仍使用这个 URL 的平台事件会受影响。上线记录确认 Web 与长连接分别运行在独立服务上。

::: details 切换新版长连接前还要补的验收
已完成的是 Linux 隔离 SDK、合成双用户和模拟请求。下一步在获准内部账号上确认真实多轮条件的新增、替换、撤销与会话隔离，检查长回复处理和管理员权限，再演练排空队列、切换单一长连接及恢复旧版。现行 16,001 UTF-8 字节样例未自动分段。新版交付要固定发布版本、索引与状态兼容性，并留下验收记录。
:::

## 3. 停止和启动长连接

<!-- CODEX_TECHNICAL_INPUT_START -->

先通知用户并确认队列排空。停止合成验证或备用环境里使用同一机器人身份的实例后，生产应只有一个接收者。下面的启停每次只操作长连接单元。

停止时执行下面两行，预期显示 `inactive`，此时 `is-active` 返回非零是正常结果。

```bash
sudo -n /usr/bin/systemctl stop ist-wecom-always-on.service
systemctl is-active ist-wecom-always-on.service
```

恢复时执行下面两行，预期显示 `active`。接着按第 1 节检查健康文件确有更新且重新认证成功，再用获准企业微信账号发一条测试消息，确认收到回复。

```bash
sudo -n /usr/bin/systemctl start ist-wecom-always-on.service
systemctl is-active ist-wecom-always-on.service
```

<!-- CODEX_TECHNICAL_INPUT_END -->

旧 HTTP 回调只有在已确认维护影响范围时才单独启停。选其中一个操作，执行后确认所选目标状态。

```bash
# 停止旧回调
sudo -n /usr/bin/systemctl stop ist-wecom-callback.service
systemctl is-active ist-wecom-callback.service
```

```bash
# 启动旧回调
sudo -n /usr/bin/systemctl start ist-wecom-callback.service
systemctl is-active ist-wecom-callback.service
```

本轮确认两个生产单元的状态、代码位置及启停权限。长连接的健康文件已核实，认证正常且当时没有积压。启停命令留给维护窗口。

## 消息和会话限制

排查时依次核对是否收到消息、问答是否处理完成、回复是否送达。现行长连接保留鉴权、并发、排队、去重与回复确认。获准员工的次数和 Token（模型文本用量）计数仍保留，业务次数拒绝省略。回复超过 16,000 UTF-8 字节会拒绝，16,001 字节的测试未自动切段。状态文件的维护见[会话数据库](./session-database.md)。
