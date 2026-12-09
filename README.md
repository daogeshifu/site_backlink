<div align="center">

<h1>site_backlink</h1>

<p><strong>面向独立站 SEO 的全流程外链管理 AI Skill（<code>seo-ai-link</code>）</strong></p>
<p>从竞品外链挖掘、渠道筛选、浏览器自动提交到收录回访与本地可视化报告，一站式闭环执行。</p>

<p>
  <img src="https://img.shields.io/badge/Version-v1.1-2563eb?style=flat-square&labelColor=18181b" alt="Version v1.1" />
  <img src="https://img.shields.io/badge/Python-3.9%2B-3776ab?style=flat-square&labelColor=18181b" alt="Python 3.9+" />
  <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows-475569?style=flat-square&labelColor=18181b" alt="macOS | Windows" />
  <a href="assets/library/usable_sites.jsonl"><img src="https://img.shields.io/badge/CCG%20Library-998%20Sites-059669?style=flat-square&labelColor=18181b" alt="CCG Library 998 Sites" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-All%20Rights%20Reserved-334155?style=flat-square&labelColor=18181b" alt="All Rights Reserved" /></a>
</p>

<p>
  <a href="#核心能力">核心能力</a> ·
  <a href="#平台支持">平台支持</a> ·
  <a href="#快速开始">快速开始</a> ·
  <a href="#内置库与报告">内置库与报告</a> ·
  <a href="#许可说明">许可说明</a>
</p>

</div>

---

## 核心能力

| 阶段 | 核心能力 | 交付产物 |
| :--- | :--- | :--- |
| **01 挖掘竞品外链** | 支持免费 Google 搜索与按量计费 DataForSEO Backlinks API，按来源域名去重 | 单竞品最高整理 **1,000** 个去重来源站 |
| **02 筛选外链渠道** | 结合内置 CCG 外链库与本地记录，按行业、免费/付费、提交方式与链接属性过滤 | 契合当前独立站的优先提交清单 |
| **03 自动提交外链** | AI 在浏览器中核对条件、填写表单并留存证据；付费、回链或徽章先征得确认 | 按独立站隔离的提交台账（`ledger.json`） |
| **04 回访与出报告** | 提交次日起核验上线页面与 `dofollow` / `nofollow` 属性 | 可离线打开的本地交互式 HTML 报告 |

> [!NOTE]
> **本地优先与安全隔离**：站点档案、提交台账与报告全存本机指定目录；Playwright MCP 使用独立浏览器档案（豆包仅在新建标签页中操作），不触碰日常浏览器的账号与数据。

## 平台支持

运行于 **macOS / Windows 本机**，需 **Python 3.9+**（Windows 请使用原生 PowerShell 与 Windows 版 Python）。

| 客户端 | 适用入口 | 调用方式 | 客户端获取 |
| :--- | :--- | :--- | :--- |
| **Codex** (`codex`) | macOS / Windows 本地 CLI、IDE 扩展、桌面端 | `$seo-ai-link`（桌面端可直接说明使用） | [安装指南](https://developers.openai.com/codex/quickstart/) |
| **Claude Code** (`claude`) | macOS / Windows 终端、Claude 桌面端本地 Code 会话 | `/seo-ai-link <任务>` | [安装指南](https://code.claude.com/docs/en/quickstart) |
| **DeepSeek Harness** (`dsh`) | Apple 芯片 Mac、64 位 Windows、本机 `dsh web` | `/seo-ai-link <任务>` | [客户端下载](https://www.deepseek.com/zh/harness/) |
| **豆包工作电脑版** (`doubao_desk`) | macOS / Windows 桌面端本地工作任务 | 对话框「更多技能」选择 `seo-ai-link` | [客户端下载](https://www.doubao.com/work) |

## 快速开始

### 1. 安装技能

在已安装 Git 的 macOS 终端或 Windows PowerShell 中执行对应命令（Codex 与 DeepSeek Harness 共用目录，只需克隆一次）：

```sh
# Codex / DeepSeek Harness
git clone https://github.com/daogeshifu/site_backlink.git "$HOME/.agents/skills/seo-ai-link"

# Claude Code
git clone https://github.com/daogeshifu/site_backlink.git "$HOME/.claude/skills/seo-ai-link"
```

<details>
<summary><strong>豆包工作电脑版安装步骤（ZIP 导入，无需配置 Playwright）</strong></summary>

1. [下载技能 ZIP](https://github.com/daogeshifu/site_backlink/archive/refs/heads/main.zip) 并解压，定位到同时包含 `SKILL.md`、`scripts/`、`references/`、`assets/` 的目录。
2. 在桌面端打开 **技能·连接器·伙伴 → 我的技能 → 上传技能**，选择上述完整文件夹（若窗口仅接受压缩包，请重新打包使 `SKILL.md` 位于压缩包第一层）。
3. 新建本地工作任务并选中 `seo-ai-link`。豆包使用内置浏览器完成复核、提交与回访，可直接跳至 **第 3 步**。[豆包工作技能说明](https://www.feishu.cn/content/article/7677519271848610746)

</details>

### 2. 连接浏览器（Playwright MCP）

安装 **Chrome** 与 **Node.js 20+**（[Playwright MCP 环境要求](https://github.com/microsoft/playwright-mcp#requirements)），按所用客户端添加一次 `playwright` 服务：

| 客户端 | macOS 终端 | Windows PowerShell |
| :--- | :--- | :--- |
| **Codex** | `codex mcp add playwright -- npx -y @playwright/mcp@latest` | `codex mcp add playwright -- cmd.exe /c npx -y @playwright/mcp@latest` |
| **Claude Code** | `claude mcp add --scope user playwright -- npx -y @playwright/mcp@latest` | `claude mcp add --scope user playwright -- cmd.exe /c npx -y @playwright/mcp@latest` |

<details>
<summary><strong>DeepSeek Harness 配置 Playwright MCP</strong></summary>

在当前 MCP 设置中添加 `stdio` 服务，保存后打开新会话（[DSH 配置示例](https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/mcp/mcp-manager)）：

| 系统 | 类型 | 名称 | 命令 | 参数 |
| :--- | :--- | :--- | :--- | :--- |
| **macOS** | `stdio` | `playwright` | `npx` | `["-y", "@playwright/mcp@latest"]` |
| **Windows** | `stdio` | `playwright` | `cmd.exe` | `["/c", "npx", "-y", "@playwright/mcp@latest"]` |

</details>

### 3. 初始化并执行任务

在新会话中启用 `seo-ai-link`，发送以下指令完成环境自检并指定本地用户目录（[详细环境配置](references/setup.md)）：

```text
检查 seo-ai-link 的运行环境，并打开内置外链报告
```

初始化完成后，直接发送任务即可（将 `example.com` 换为目标竞品）：

| 场景 | 示例指令 |
| :--- | :--- |
| **挖掘竞品外链** | `用 Google 搜索查找竞品 example.com 的外链，按行业整理可免费提交的渠道。` |
| **筛选渠道并提交** | `列出最适合我站的 5 个免费渠道，等我确认后再提交，并把结果记入台账。` |
| **回访与出报告** | `从我的站点台账里回访已提交的网站，列出已经挂上链接的页面，并更新 HTML 报告。` |

## 内置库与报告

`v1.1` 内置 **CCG 外链库**共收录 **998 个站点**（**169** 免费 · **124** 付费 · **705** 不可用，[查看可用渠道原始记录](assets/library/usable_sites.jsonl)）。以下为库中部分核对样本：

| 来源域名 | 所属行业 | 费用 | 链接属性 | 判断依据 | 核对日期 |
| :--- | :--- | :---: | :---: | :---: | :---: |
| `alternativeto.net` | 计算机、电子与科技 | 免费 | `nofollow` | 提交实测 | 2026-10-28 |
| `toolify.ai` | AI 产品工具 | 付费 | `dofollow` | 人工复核 | 2026-10-28 |
| `futuretools.io` | AI 产品工具 | 免费 | `nofollow` | 自动预判 | 2026-11-03 |

<div align="center">
  <br />
  <img src="assets/screenshots/library-report.png" alt="外链报告预览" width="840" />
  <p><sub>外链报告界面预览（含用户站点的历史报告截图）</sub></p>
</div>

- **离线体验内置库**：下载后可在本机直接打开 [`assets/report/外链报告.html`](assets/report/外链报告.html)。
- **项目报告与台账**：运行后打开 `<用户目录>/外链报告.html` 查看待提交、已提交及已收录页面；原始台账位于 `data/sites/<站点域名>/ledger.json`。

## 许可说明

本项目版权归 **陈朝歌chen** 所有，保留所有权利；CCG 外链库由原作者整理。可免费安装用于个人及客户 SEO 服务，公开发布修改版须取得作者书面许可。

[原项目](https://github.com/chenchaoge/seo-ai-link) · [许可条款](LICENSE) · [问题反馈](https://github.com/daogeshifu/site_backlink/issues)
