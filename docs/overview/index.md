# 项目总览

## 项目背景与业务目标

<!-- CHATGPT_BACKGROUND_INPUT_START -->

IST 的传感器有不同类别、型号和规格变体。工程师做选型或回答技术问题时，常需要查阅多份 Datasheet（产品数据手册），再结合使用场景对照参数。

IST AI Librarian 用于协助员工用自然语言查找产品、比较技术参数和了解使用条件。它提供选型参考，最终适用性仍需工程师根据原始资料和应用条件确认。

<!-- CHATGPT_BACKGROUND_INPUT_END -->

## 主要工作

Librarian 使用两类资料。整理后的产品参数适合回答「哪些候选满足条件」，产品文档适合解释「这个参数在什么条件下适用」。大语言模型（LLM）帮助理解问题、整理需求和组织回答，程序根据明确的参数条件筛选产品。这样，读者可以把建议对应到产品参数或原始资料。

[硬件调试](../hardware/index.md)介绍湿度传感器设备、固件和测试记录的交接框架。

## 交接范围

<!-- CHATGPT_BACKGROUND_INPUT_START -->

交接涵盖硬件调试、Librarian 架构与产品数据、问答流程、服务器与企业微信维护，以及后续开发和回归测试。待移交资产和责任以[最终交接清单](../handover-checklist.md)记录。

<!-- CHATGPT_BACKGROUND_INPUT_END -->

## 阅读顺序

先读[系统总览](../architecture/system-overview.md)，再按职责前往[问答流程](../pipeline/index.md)、[运维手册](../operations/server.md)或[回归测试](../reference/regression-tests.md)。

## 版本说明

待确认：文档、代码与部署版本，见[仓库与版本管理](../development/repository.md)。[最终交接清单](../handover-checklist.md)用于记录交付情况。

## 从数据到可用交付

最初的工作把分散的产品表和资料变成可按型号核对的目录。随后增加结构化筛选、知识检索和多轮查询，最后把 Web 与企业微信入口分开运行，分别进行交付验收。湿度传感器调试为独立硬件工作，见[硬件章节](../hardware/index.md)。

12 月 17 日的生产验收确认 Web 可登录、查询并显示候选。PT1000 示例返回 306 款候选；A 级且覆盖 0–200 ℃ 的示例区分了 187 款可核实产品和 10 款证据不足产品。企业微信新版仍在隔离测试阶段。参见[现行服务](../operations/wecom-management.md)。
