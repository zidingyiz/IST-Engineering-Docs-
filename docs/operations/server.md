# 服务器配置与状态检查

用本页建立个人 SSH 登录，确认生产进程及其实际源码目录。后续的网页、企业微信和回滚手册都从这个 SSH 会话开始。

## 1. 让接手人能独立登录阿里云

公司阿里云管理员先给接手人开通公司账号下的 RAM（资源访问管理）身份，确认能打开目标 ECS（云服务器）实例。公司至少保留一个可以独立处理实例登录和安全组的管理员账号。把实例公网 IP、SSH 主机指纹和公司获准的运维网络写入受控的《生产运维命令与路径》，并移交给接手人。

在阿里云控制台打开 **ECS → 实例 → 目标实例 → 安全组 → 入方向**。如果接手人需要从本机直连，请确认公司批准的出口 IP 已获准访问 TCP 22。需要补规则时，由有权限的管理员以该出口 IP 的 `/32` 或批准的网段创建规则。安全组解决网络连通，Linux 账号的公钥决定谁可以登录。[阿里云 OpenSSH 指南](https://www.alibabacloud.com/help/en/ecs/user-guide/connect-to-a-linux-instance-by-using-an-ssh-key-pair)

## 2. 接手人在自己电脑上生成 SSH 密钥

在 macOS 或 Linux 的终端执行。若文件已存在，先选一个新文件名并在后续命令中使用同名路径。

```bash
ssh-keygen -t ed25519 -f "$HOME/.ssh/ist-ecs" -C "ist-ecs-handover"
cat "$HOME/.ssh/ist-ecs.pub"
```

设置私钥口令。把以 `ssh-ed25519` 开头的一整行公钥交给公司管理员。私钥 `ist-ecs` 留在生成它的电脑上。

## 3. 公司管理员把公钥追加到 Linux 的 admin 账号

由仍可登录的公司维护人使用现有 SSH 会话，或由获准的云管理员从 ECS 控制台的远程连接入口进入。控制台可用的方式取决于公司的权限及实例配置。AccessKey、RAM 权限、ECS 安全组和 Linux 登录密钥各自独立。[阿里云 ECS 远程连接方式](https://www.alibabacloud.com/help/en/ecs/user-guide/connect-to-instance)

在服务器执行 `whoami`，输出应是 `admin`。如当前已经是 root 或有 sudo 的其他维护账号，先执行 `sudo -iu admin`，再运行下面的整段。出现提示后粘贴公钥并回车。

```bash
bash <<'BASH'
set -eu
test "$(id -un)" = admin
test "$HOME" = /home/admin
umask 077
install -d -m 700 "$HOME/.ssh"
chmod 700 "$HOME/.ssh"
keyfile="$HOME/.ssh/authorized_keys"
touch "$keyfile"
chmod 600 "$keyfile"
printf '请粘贴接手人的完整 SSH 公钥，然后回车：' >/dev/tty
IFS= read -r key </dev/tty
case "$key" in
  ssh-ed25519\ *) ;;
  *) echo "需要 ssh-ed25519 公钥。"; exit 1 ;;
esac
printf '%s\n' "$key" | ssh-keygen -lf /dev/stdin
if ! grep -Fqx -- "$key" "$keyfile"; then
  printf '\n%s\n' "$key" >> "$keyfile"
fi
stat -c '%A %U %n' "$HOME/.ssh" "$keyfile"
BASH
```

正常时最后两行分别显示 `admin` 所有的 `drwx------` 和 `-rw-------`。保留现有运维会话，直到接手人从自己的电脑验收成功。当前主机已核实使用 `/home/admin/.ssh/authorized_keys`，开启公钥认证，密码认证关闭。公钥追加无需重启 SSH。[阿里云实例登录凭据说明](https://www.alibabacloud.com/help/en/ecs/user-guide/instance-logon-credential-management)

## 4. 接手人从自己电脑试登录并验收权限

另开一个**本机**终端，从受控附件拿实例公网 IP 并输入。第一次连接时，把终端显示的指纹与附件或公司控制台提供的指纹核对一致后再接受。

```bash
printf '输入生产 ECS 公网 IP：'
read -r SERVER_IP
ssh -i "$HOME/.ssh/ist-ecs" -o IdentitiesOnly=yes "admin@$SERVER_IP"
```

连上后在**服务器**执行这几行。第一行应显示 `admin`。后两行应打印允许执行的命令。若提示权限不足，由公司管理员核对接手人使用的账号与运维授权。

```bash
whoami
sudo -n -l -- /usr/bin/systemctl start ist-ai-librarian.service
sudo -n -l -- /usr/bin/systemctl stop ist-ai-librarian.service
```

连接超时先查实例状态、当前出口 IP 和安全组；出现 `Permission denied (publickey)` 时查用户名、私钥路径以及服务器上 `authorized_keys` 的公钥和权限。需要核对服务器当前 ED25519 指纹时，让已有访问的维护人在服务器运行 `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`。结束服务器会话使用 `exit`。

<!-- OWNER_DESIGN_INPUT_START -->

登录前由公司维护人确认接管角色。先做只读核对，再决定是否申请变更。

<!-- OWNER_DESIGN_INPUT_END -->

## 5. 识别服务、实际源码目录和告警

在已登录的**服务器**运行。正常时三个单元的 `LoadState` 是 `loaded`，`ActiveState` 是 `active`。`WorkingDirectory` 表示本次启动使用的版本目录。`FragmentPath` 和 `DropInPaths` 分别显示基础服务文件与覆盖配置的路径。

```bash
for unit in ist-ai-librarian.service ist-wecom-always-on.service ist-wecom-callback.service; do
  systemctl show "$unit" -p Id -p LoadState -p ActiveState -p UnitFileState \
    -p WorkingDirectory -p FragmentPath -p DropInPaths
done
```

| 服务单元 | 负责什么 | 后续步骤 |
| --- | --- | --- |
| `ist-ai-librarian.service` | Web 登录、问答和选型 | [网页管理](./web-management.md) |
| `ist-wecom-always-on.service` | 企业微信长连接、消息队列和问答 | [企业微信管理](./wecom-management.md) |
| `ist-wecom-callback.service` | 独立运行的旧 HTTP 回调 | [企业微信旧回调](./wecom-management.md#查看旧-http-回调代码) |

<!-- CODEX_TECHNICAL_INPUT_START -->

网页故障时，可先查最近 15 分钟的告警。企业微信只需替换为相应单元名。内部终端查看即可，交接时只记录时间、单元和脱敏错误类型。

```bash
sudo -n journalctl -u ist-ai-librarian.service --since '15 minutes ago' -p warning -n 20 --no-pager
```

<!-- CODEX_TECHNICAL_INPUT_END -->

**核验记录（2026-12-17）**。已用现有公钥连接生产机，核对 SSH 配置、文件权限、三个服务状态、当前工作目录和启停授权。新增公钥步骤用于正式交接，生产上未增写公钥或修改安全组。
