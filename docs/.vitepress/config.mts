import { defineConfig, type DefaultTheme } from 'vitepress'

const librarian: DefaultTheme.SidebarItem[] = [
  {
    text: '系统架构',
    collapsed: false,
    items: [{ text: '系统总览', link: '/architecture/system-overview.html' }],
  },
  {
    text: '数据架构',
    collapsed: false,
    items: [
      { text: '数据库与产品数据', link: '/architecture/database.html' },
      { text: 'RAG 知识架构', link: '/architecture/rag.html' },
    ],
  },
  {
    text: '问答流程',
    collapsed: false,
    items: [
      { text: '流程总览', link: '/pipeline/' },
      { text: 'Classification 分类', link: '/pipeline/classification.html' },
      { text: 'Embedding 向量化', link: '/pipeline/embedding.html' },
      { text: 'Planner 查询计划', link: '/pipeline/planner.html' },
      { text: 'Validator 校验与标准化', link: '/pipeline/validator.html' },
      { text: 'Filter 结构化筛选', link: '/pipeline/filter.html' },
      { text: 'Retrieval 知识召回', link: '/pipeline/retrieval.html' },
      { text: 'Generation 回答生成', link: '/pipeline/generation.html' },
      { text: 'Query State 会话状态', link: '/pipeline/query-state.html' },
    ],
  },
]

const development: DefaultTheme.SidebarItem[] = [
  {
    text: '开发维护',
    collapsed: false,
    items: [
      { text: '已知问题', link: '/development/known-issues.html' },
      { text: '改进路线图', link: '/development/roadmap.html' },
      { text: '仓库与版本管理', link: '/development/repository.html' },
      { text: '文档维护与交接', link: '/development/documentation-maintenance.html' },
    ],
  },
  {
    text: '技术参考',
    collapsed: false,
    items: [
      { text: '代码接口速查', link: '/reference/code-interfaces.html' },
      { text: '回归测试', link: '/reference/regression-tests.html' },
    ],
  },
]

const overview: DefaultTheme.SidebarItem[] = [
  {
    text: '项目与交接',
    collapsed: false,
    items: [
      { text: '项目总览', link: '/overview/' },
      { text: '最终交接清单', link: '/handover-checklist.html' },
      { text: '文档维护与交接', link: '/development/documentation-maintenance.html' },
    ],
  },
]

export default defineConfig({
  lang: 'zh-CN',
  base: process.env.DOCS_BASE || '/',
  title: 'IST Engineering Documentation',
  description: 'IST 工程技术文档 · System Architecture, Development & Operations',
  markdown: { codeCopyButtonTitle: '复制代码' },
  themeConfig: {
    nav: [
      { text: '项目总览', link: '/overview/', activeMatch: '^/(overview/|handover-checklist)' },
      { text: '硬件调试', link: '/hardware/', activeMatch: '^/hardware/' },
      { text: 'AI Librarian', link: '/architecture/system-overview.html', activeMatch: '^/(architecture|pipeline)/' },
      { text: '运维手册', link: '/operations/server.html', activeMatch: '^/operations/' },
      { text: '开发与参考', link: '/development/known-issues.html', activeMatch: '^/(development|reference)/' },
    ],
    sidebar: {
      '/overview/': overview,
      '/handover-checklist': overview,
      '/hardware/': [{
        text: '硬件调试',
        collapsed: false,
        items: [{ text: '湿度传感器调试', link: '/hardware/' }],
      }],
      '/architecture/': librarian,
      '/pipeline/': librarian,
      '/operations/': [{
        text: '运行与维护',
        collapsed: false,
        items: [
          { text: '服务器配置与状态检查', link: '/operations/server.html' },
          { text: '模型与 API 配置', link: '/operations/model-config.html' },
          { text: '网页管理', link: '/operations/web-management.html' },
          { text: '会话数据库', link: '/operations/session-database.html' },
          { text: '企业微信管理', link: '/operations/wecom-management.html' },
          { text: '备份、恢复与回滚', link: '/operations/backup-rollback.html' },
        ],
      }],
      '/development/': development,
      '/reference/': development,
    },
    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一页', next: '下一页' },
    sidebarMenuLabel: '文档导航',
    returnToTopLabel: '回到顶部',
    darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色主题',
    darkModeSwitchTitle: '切换到深色主题',
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
          modal: {
            displayDetails: '显示详细结果',
            resetButtonTitle: '清除搜索',
            backButtonTitle: '返回',
            noResultsText: '没有找到结果',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
          },
        },
      },
    },
  },
})
