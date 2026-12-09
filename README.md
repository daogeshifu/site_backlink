# site_backlink

用于独立站 SEO 的外链管理 Skill。可以查找竞品的外链来源，筛选适合自己站点的提交渠道，并用本地 HTML 报告查看哪些外链已经上线。v1.1 内置的 CCG 外链库记录了 998 个网站，其中 293 个标记为可用。

## 安装

在 macOS 终端或 Windows 的 Git Bash 中，按使用的工具选择一条命令。安装目录沿用技能名 `seo-ai-link`。

```bash
# Codex
git clone https://github.com/daogeshifu/site_backlink.git ~/.agents/skills/seo-ai-link

# Claude Code
git clone https://github.com/daogeshifu/site_backlink.git ~/.claude/skills/seo-ai-link
```

首次在新对话中调用 `seo-ai-link` 时，按提示选择用户数据目录，保存站点资料、提交台账和报告。运行需要 Python 3.9+。在 Codex 或 Claude Code 中操作浏览器还需要 Node.js 18+、Chrome 和 Playwright MCP。[环境配置](references/setup.md)

## 使用示例

- `用 seo-ai-link 查找竞品 example.com 的外链来源，优先用 Google 搜索。`
- `从外链库中筛选与我的站点同行业、可免费提交的网站，列出优先顺序。`
- `帮我的站点提交外链，并把提交结果记入台账。`
- `回访已提交的网站，核实哪些页面已经挂上链接，生成 HTML 报告。`

Google 搜索适合发现公开提到竞品的页面。需要更完整的外链数据时，可以选用按量计费的 DataForSEO API。[报告示例](assets/screenshots/library-report.png) · [问题反馈](https://github.com/daogeshifu/site_backlink/issues)

## 来源与许可

本项目版权归陈朝歌chen 所有，保留所有权利。CCG 外链库由原作者整理。公开发布修改版须取得作者书面许可。[原项目](https://github.com/chenchaoge/seo-ai-link) · [许可条款](LICENSE)
