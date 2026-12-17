# IST 工程技术文档

System Architecture, Development & Operations

这份手册面向接手湿度传感器调试或 IST AI Librarian 的工程师。AI Librarian 帮助员工查找传感器、比较参数和查阅产品资料。

## 阅读指南

| 如果你要了解 | 从这里开始 |
| --- | --- |
| 项目背景、目标和交接范围 | [项目总览](./overview/index.md) |
| 系统组成与请求处理 | [AI Librarian 系统总览](./architecture/system-overview.md) |
| 硬件接线与验证记录 | [湿度传感器调试](./hardware/index.md) |
| 服务运行与故障排查 | [服务器配置与状态检查](./operations/server.md) |
| 可维护接口与测试入口 | [代码接口速查](./reference/code-interfaces.md) · [回归测试](./reference/regression-tests.md) |

## 第一次阅读

先读项目总览，再到系统总览看一个问题如何得到回答。接手值班可以直接从服务器章开始，接手硬件则从设备和测试条件开始。

## 当前交付状态

Web 生产端已经使用 Phase 3B.1。企业微信主通道仍运行原生产版本，新核心只在隔离环境验证。先读[版本管理](./development/repository.md)确认正在维护的是哪一个版本，再按[接管清单](./handover-checklist.md)索取权限。运维命令和生产路径由指定维护者通过受控附件交付。
