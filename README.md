# IST Engineering Documentation

IST 工程技术文档。本站提供中文技术交接目录，覆盖湿度传感器调试、AI Librarian、运维和开发参考。接手或更新本站时，先看[文档维护与交接](docs/development/documentation-maintenance.md)。

## 本地运行

已验证环境为 Node.js 24.15.0、npm 11.12.1 和 VitePress 1.6.4。在线版见 [IST 工程交接手册](https://zidingyiz.github.io/IST-Engineering-Docs-/)。在本机终端依次执行以下命令。

```sh
git clone https://github.com/zidingyiz/IST-Engineering-Docs-.git IST-Engineering-Docs
cd IST-Engineering-Docs
npm ci
npm run docs:dev
```

已有本地工程时，进入工程根目录直接执行上面的 npm 命令。开发预览地址为 <http://127.0.0.1:5173/>。按 Ctrl+C 停止。要验证构建产物，在仓库目录执行：

```sh
npm run docs:build
npm run docs:preview
```

构建预览地址为 <http://127.0.0.1:4173/>。这两个服务均绑定到本机回环地址，指定端口占用时会退出。构建预览使用 Vite 5.4.21 提供静态文件，以确保主机绑定参数生效。

## 维护页面和导航

- 在 `docs/` 下编辑 UTF-8 Markdown。文件名用英文，标题和导航用中文。以 H1 作为页标题，使用 H2/H3 组织章节和本页目录。
- 新增或移动页面时，同步更新 `docs/.vitepress/config.mts` 中的顶部导航和侧栏，以及受影响的正文链接。构建后检查跳转与搜索。
- 将正文引用的图示放在对应章节的 `assets/`，共用静态资源放在 `docs/public/`。使用相对于引用页的 Markdown 链接指向其他文档。
- 作者直接替换页面内的待填文字，保留 `OWNER_DESIGN_INPUT` 标记。自动编辑应保留其中已填写的正文。

## 内部资料

提交前确认文本、图示及样例数据获准公开。禁止提交密钥、密码、SSH 私钥、真实员工信息、会话或客户数据及整份历史报告。正式内容的归属、授权及发布由作者确认。
