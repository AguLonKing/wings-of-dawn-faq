# 黎明之翼 · FAQ 汉化站（The Wings of Dawn）

《The Wings of Dawn｜FAQ 汉化》的社区静态资料站，参考星海工坊 `xiaoya-crafts` 的做法：
纯静态 HTML/CSS/JS + JSON 数据，放在 GitHub 仓库里，用 GitHub Pages 直接发布（不需要后端，也不需要 GitHub Actions）。

来源：https://docs.qq.com/doc/DY1JRcXpJR0xpZnV5
原文更新：2024-10-22 ｜ 汉化状态：汉化修订中，更新日期 2026-12-18
本站整理：2026-12-19

> 发布记录：2026-12-19 首次 Pages 自动构建因 GitHub runner 连接超时失败，随后通过新提交重新触发构建。

## 目录结构

```
index.html            页面骨架
styles.css            深空 / 极光 / 玻璃卡 / 果冻按钮样式
app.js                取数渲染、搜索、按章筛选、展开收起、星野 canvas
data/faq.json         结构化 FAQ：6 章 / 152 问 / 15 龙 / 42 术语 / 免责声明
data/site.json        站点元信息
assets/logo.svg       黎明之翼徽记（自制 SVG 图标）
.nojekyll             让 GitHub Pages 不做 Jekyll 处理
README.md
```

## 功能

- 6 个主题章节、152 个问答（含子章节分组），按原文档顺序保留
- 搜索：题干 + 答案全文；多个词用空格分开（全部命中）；高亮命中
- 按章筛选；`/` 快捷键聚焦搜索框；Esc 清空
- 展开全部 / 收起全部；搜索命中 ≤25 条时自动展开
- 15 种元素龙的名称对照卡（火 / 冰 / 水 / 酸 / 雷 五色）
- 42 条中英术语对照
- 星空 canvas + 滚动 reveal + 阅读进度条 + 回到顶部
- 响应式，手机、电脑都能打开

## 本地预览

```powershell
cd sites\wings-of-dawn-faq
python -m http.server 8765
# http://127.0.0.1:8765/
```

（不能直接双击 `index.html` 用 file:// 打开——浏览器会禁止 fetch JSON。）

## 发布到 GitHub Pages

1. 在 GitHub 建一个空仓库，例如 `wings-of-dawn-faq`（public）
2. 把本目录所有文件传到仓库根目录（保持 `data/`、`assets/` 相对位置）
3. 仓库 Settings → Pages → Build and deployment：
   - Source: `Deploy from a branch`
   - Branch: `main` / `/ (root)`
4. 等一两分钟，地址是 `https://<你的GitHub用户名>.github.io/wings-of-dawn-faq/`

和星海工坊一样没有 `.github/workflows`：直接更新 main 就会自动重新发布。
如果仓库名不是 `wings-of-dawn-faq`、或者用了自定义域名，只需改浏览器地址，不需要改站内路径。

## 数据来源与整理说明

- 从腾讯文档 `opendoc` 接口取回正文块（`initialAttributedText`），解码后按原顺序处理
- 原文档是富文本，包含 Word 域码（HYPERLINK/TOC 等），已抽成 URL/去掉残留
- 结构：`第1章…第6章`；子节只做了 3.1–3.6、4.1–4.4、5.2（原文档本来没有 5.1 小标题）
- 原文档有 2 组重复问答（「龙族的成长需要很长时间吗？」「如何解锁新的龙族？」），**按原样保留**，共 152 个问答（其中 2 对同问不同答）
- 文档附带的 17 个 Discord 目录链接需要 Discord 登录，站内未重复列出，原始链接仍在 `faq.json` 的 `links` / `faqDirectory`
- 原始文档页面如果继续修订，这个站不会自动同步；需要重新抓取并更新 `data/faq.json`

## 更新数据

原始转换脚本在 `C:\Users\Legion\ai_manager_workspace\docs\wings-faq\`（不在站点发布目录中）：
- `extract_faq.py`：opendoc → 正文块
- `build_faq_data.py`：分章 / 问答 / 龙种表 / 术语表
- `prep_site_data.py`：清残留域码、写站点 `data/faq.json`
