# 文档维护与交接

这套交接手册用 VitePress 从 Markdown 构建。维护从 [IST-Engineering-Docs- 仓库](https://github.com/zidingyiz/IST-Engineering-Docs-)的文档交付分支开始，产品代码在独立仓库维护。

## 第一次接手

交付文档在 `main` 分支。任何人可以查看公开文档，维护人需要仓库写入权限才能提交改动。以下命令在自己电脑的终端运行，使用已验证的 Node.js 24.15.0 和 npm 11.12.1。

```bash
git clone https://github.com/zidingyiz/IST-Engineering-Docs-.git IST-Engineering-Docs
cd IST-Engineering-Docs
npm ci
npm run docs:dev
```

打开 [本地文档预览](http://127.0.0.1:5173/)。启动成功后可以直接改 Markdown 并在浏览器看效果，结束时在终端按 `Ctrl+C`。已有本地副本时，进入仓库根目录即可执行 npm 命令。

## 要改什么，就到哪里

| 要更新的内容 | 在仓库里编辑 |
| --- | --- |
| 总览、数据、RAG 和架构图 | `docs/architecture/`，配图随正文放在 `docs/architecture/assets/` |
| 问答模块和 GitHub 源码链接 | `docs/pipeline/`，链接优先固定到已核对的源码提交 |
| 生产步骤、备份和故障检查 | `docs/operations/`，具体生产地址、密钥和原始证据放公司受控附件 |
| 湿度传感器调试 | `docs/hardware/index.md` |
| 回归方法、版本和接手清单 | `docs/reference/`、`docs/development/` 和 `docs/handover-checklist.md` |
| 导航、侧栏和搜索配置 | `docs/.vitepress/config.mts`，只有新增、移动或重命名页面时才核对对应入口 |

正文用 UTF-8 Markdown，页面标题用 H1，章节用 H2/H3。修改时保留 `OWNER_DESIGN_INPUT_START` 和 `OWNER_DESIGN_INPUT_END` 注释。命令或验收结论有变化时，注明核对环境、对应版本和实测或待核实状态。

## 构建、校对和提交

在仓库根目录执行。第一条生成静态页面，第二条在本机查看该次构建，第三条检查 Git 差异格式，可在另一个终端运行。

```bash
npm run docs:build
npm run docs:preview
git diff --check
```

在 [构建预览](http://127.0.0.1:4173/) 检查修改页、侧栏、搜索、代码块和图片。构建输出位于 `docs/.vitepress/dist/`，依赖安装使用 `package-lock.json`。提交只选 Markdown、配置和确实引用的图示，把安装目录、构建产物、审阅附件和原始证据留在本地或公司受控位置。

在交付分支基础上为每次改动创建工作分支。提交前用 `git status --short` 和 `git diff --cached` 检查要推送的内容。交接时记录文档分支和提交 SHA，仓库 README 提供维护入口。

## 更新 GitHub Pages

文档内容进入 `main` 后，[部署工作流](https://github.com/zidingyiz/IST-Engineering-Docs-/actions/workflows/pages.yml)会按锁文件安装依赖、构建站点并发布到 [GitHub Pages](https://zidingyiz.github.io/IST-Engineering-Docs-/)。发布完成后打开线上首页、一个运维章节和一条交叉链接，确认与该次构建一致。

部署路径由工作流中的 `DOCS_BASE` 设置。本机预览保持根路径。排查时先看 Actions 的构建或部署日志，再核对 Pages 设置的来源是 GitHub Actions。

## 交给下一位维护人

- [ ] 接手人能用自己的 GitHub 账号拉取交付分支，从干净目录执行 `npm ci` 和 `npm run docs:build`。
- [ ] 接手人知道文档仓库、产品代码仓库及公司受控附件的入口，能打开自己获准查看的材料。
- [ ] 接手人能定位一页、修改 Markdown、检查本机预览并提交工作分支。
- [ ] 交接记录保留当前文档提交、对应产品版本和仍待核实的事项。GitHub Pages 提供线上阅读，本机预览供编辑核对。
