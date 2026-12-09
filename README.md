# site_backlink · 独立站外链管理

`seo-ai-link` 是给独立站 SEO 团队用的 AI 技能。给它一个竞品域名，可以查出哪些网站链接了竞品、哪些渠道也适合自己的站点，并一路跟踪到外链上线。

## 能做什么

| 任务 | 结果 |
| --- | --- |
| 挖掘竞品外链 | 用 Google 搜索发现候选页面，或用按量计费的 DataForSEO Backlinks API 拉取外链。按来源域名去重，每个竞品最多整理 1,000 个来源网站。 |
| 筛选外链渠道 | 在内置 CCG 外链库和自己的记录中，按行业、免费或付费、提交方式和链接属性筛选，列出优先提交的网站。 |
| 提交外链 | AI 在浏览器中核对条件、填写表单，按独立站记录提交结果。遇到付费、要求回链或放置徽章的渠道，先征得确认。 |
| 回访和出报告 | 从提交次日起核实对方网站是否已展示链接，记录上线页面和链接属性，生成可在本机打开的 HTML 报告。 |

## 支持哪些平台

本项目支持在 **macOS 或 Windows 本机**运行，需要 Python 3.9 或以上。Windows 请使用原生 PowerShell 和 Windows 版 Python。先安装一个客户端，再按下一节安装技能。

| 客户端 | 本技能适用的系统与入口 | 安装后如何调用 | 客户端安装入口 |
| --- | --- | --- | --- |
| Codex（`codex`） | macOS、Windows 的本地 CLI、IDE 扩展或桌面会话 | CLI / IDE 输入 `$seo-ai-link`，桌面会话可直接说「使用 seo-ai-link」 | [Codex 安装指南](https://developers.openai.com/codex/quickstart/) |
| Claude Code（`claude`） | macOS、Windows 的终端，或 Claude 桌面端的本地 Code 会话 | 输入 `/seo-ai-link`，后面接任务 | [Claude Code 安装指南](https://code.claude.com/docs/en/quickstart) |
| DeepSeek Harness（`dsh`） | 桌面版支持 Apple 芯片 Mac 和 64 位 Windows，也可在本机运行 `dsh web` | 输入 `/seo-ai-link`，后面接任务 | [DeepSeek Harness 下载](https://www.deepseek.com/zh/harness/) |
| 豆包工作电脑版（`doubao_desk`） | macOS、Windows 桌面客户端中的本地工作任务 | 在对话框的「更多技能」选择 `seo-ai-link`，然后描述任务 | [豆包工作电脑版下载](https://www.doubao.com/work) |

## 安装与使用

### Codex、Claude Code、DeepSeek Harness

**1. 安装技能。** 在装有 Git 的 macOS 终端或 Windows PowerShell 中选择对应命令。Codex 和 DeepSeek Harness 默认读取同一目录，两者共用时只需克隆一次。

```sh
# Codex 或 DeepSeek Harness
git clone https://github.com/daogeshifu/site_backlink.git "$HOME/.agents/skills/seo-ai-link"

# Claude Code
git clone https://github.com/daogeshifu/site_backlink.git "$HOME/.claude/skills/seo-ai-link"
```

**2. 连接浏览器。** 安装 Chrome 和 Node.js 20 或以上，按下表给所用客户端添加一次 `playwright` 服务，用于打开页面、提交表单和回访。[Playwright MCP 环境要求](https://github.com/microsoft/playwright-mcp#requirements)

| 客户端 | macOS 终端 | Windows PowerShell |
| --- | --- | --- |
| Codex | `codex mcp add playwright -- npx -y @playwright/mcp@latest` | `codex mcp add playwright -- cmd.exe /c npx -y @playwright/mcp@latest` |
| Claude Code | `claude mcp add --scope user playwright -- npx -y @playwright/mcp@latest` | `claude mcp add --scope user playwright -- cmd.exe /c npx -y @playwright/mcp@latest` |

DeepSeek Harness 在当前配置的 MCP 设置中添加 `stdio` 服务，名称填 `playwright`。macOS 的命令填 `npx`，参数填 `["-y", "@playwright/mcp@latest"]`。Windows 的命令填 `cmd.exe`，参数填 `["/c", "npx", "-y", "@playwright/mcp@latest"]`。保存后打开新会话。[DSH 配置示例](https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/mcp/mcp-manager)

### 豆包工作电脑版

1. 从 GitHub 下载本仓库的 ZIP 并解压，找到同时包含 `SKILL.md`、`scripts/`、`references/` 和 `assets/` 的文件夹。[下载技能 ZIP](https://github.com/daogeshifu/site_backlink/archive/refs/heads/main.zip)
2. 在桌面端打开「技能·连接器·伙伴」→「我的技能」→「上传技能」，选择上述完整文件夹。如果窗口只接受 ZIP，将文件夹中的内容压缩，让 `SKILL.md` 位于压缩包第一层。导入后可在技能列表看到 `seo-ai-link`。
3. 新建本地工作任务并选中该技能。豆包使用内置浏览器进行复核、提交与回访，可直接进入首次使用步骤。[豆包工作技能说明](https://www.feishu.cn/content/article/7677519271848610746)

### 第一次使用（四个平台通用）

在新会话中选中技能，发送「检查 seo-ai-link 的运行环境，并打开内置外链报告」。按提示选一个本地文件夹，保存站点资料、分析结果和提交台账。报告打开后，可以直接发送下面的任务，把示例域名换成自己的竞品。[详细环境配置](references/setup.md)

- `用 Google 搜索查找竞品 example.com 的外链，按行业整理可免费提交的渠道。`
- `列出最适合我站的 5 个免费渠道，等我确认后再提交，并把结果记入台账。`
- `从我的站点台账里回访已提交的网站，列出已经挂上链接的页面，并更新 HTML 报告。`

## 结果示例

随 v1.1 发布的 CCG 外链库有 **998 个网站**，其中 169 个标为免费、124 个标为付费、705 个标为不可用。下面三条取自仓库内置记录，日期是该记录的核对日期。[可用渠道原始记录](assets/library/usable_sites.jsonl)

| 来源域名 | 所属行业 | 费用 | 库中记录的链接属性 | 判断依据 | 核对日期 |
| --- | --- | --- | --- | --- | --- |
| alternativeto.net | 计算机、电子与科技 | 免费 | nofollow | 提交实测 | 2026-10-28 |
| toolify.ai | AI 产品工具 | 付费 | dofollow | 人工复核 | 2026-10-28 |
| futuretools.io | AI 产品工具 | 免费 | nofollow | 自动预判 | 2026-11-03 |

下载后可在本机打开 `assets/report/外链报告.html` 浏览内置外链库。运行自己的项目后，打开 `<用户目录>/外链报告.html` 可查看各站点的待提交、已提交和已收录记录，已收录项可查看实际挂链页面。原始台账保存在 `data/sites/<站点域名>/ledger.json`。[内置 HTML 报告](assets/report/外链报告.html) · [含用户站点的历史报告截图](assets/screenshots/library-report.png)

---

本项目版权归陈朝歌chen 所有，保留所有权利。CCG 外链库由原作者整理。公开发布修改版须取得作者书面许可。[原项目](https://github.com/chenchaoge/seo-ai-link) · [许可条款](LICENSE) · [问题反馈](https://github.com/daogeshifu/site_backlink/issues)
