# 黎明之翼 · FAQ 汉化站（The Wings of Dawn）

《The Wings of Dawn｜FAQ 汉化》的社区静态资料站，参考星海工坊 `xiaoya-crafts` 的做法：
纯静态 HTML/CSS/JS + JSON 数据，放在 GitHub 仓库里，用 GitHub Pages 直接发布（不需要后端，也不需要 GitHub Actions）。

- 线上地址：https://agulonking.github.io/wings-of-dawn-faq/
- 仓库：https://github.com/AguLonKing/wings-of-dawn-faq
- 来源：https://docs.qq.com/doc/DY1JRcXpJR0xpZnV5
- 原文更新：2024-10-22 ｜ 汉化状态：汉化修订中，更新日期 2026-12-18
- 本站整理：2026-12-19 ｜ v2：表格还原 + 描述/问答分离 + 龙种设定图 ｜ v3：龙族百科图文并排

## 目录结构

```
index.html            页面骨架
styles.css            深空 / 极光 / 玻璃卡 / 表格 / modal 样式
app.js                取数渲染、搜索、按章筛选、表格 / 描述块、龙图 modal、星野 canvas
data/faq.json         结构化 FAQ：6 章 / 152 问 / 13 张表 / 15 龙（含 image + lore）/ 42 术语
data/site.json        站点元信息
assets/logo.svg       黎明之翼徽记（自制 SVG）
assets/dragons/*.webp 15 张龙种设定图（来自 wod.zip，942×1283，WebP q84）
.nojekyll             让 GitHub Pages 不做 Jekyll 处理
README.md
```

## v2 内容结构

`data/faq.json` 的每一章 → `groups`（子节/总览）里有两类内容：

- `references`：**资料描述**，固定内容，直接展开，不是问答。3.1 的说明段落、小标题、
  「元素储能恢复方式」和 2 张表都在这里。页面用金色 `DESCRIPTION · 资料描述` 卡 + “Q&A · 问答” 分隔条与问答区分。
- `questions`：真正的问答 `{q, answer}`，页面用折叠卡片显示。

`answer` / `references` 是 rich blocks：
- `{type:'p', text}` 段落
- `{type:'h', text, level}` 资料小标题
- `{type:'note', text}` 说明
- `{type:'table', title, columns, rows, note, variant}` 真表格：`columns` 为表头，`rows` 为二维数组，单元格可含 `\n` 多段。

### 13 张对照表（不含文首龙种表与附录术语表）

3.1 资料区（2）：`env` 环境恢复、`resource` 资源恢复。
问答答案（11）：`forms` 无翼/无足龙形态、`growth` 成长时间、`elements` 五种元素特性、`buffs` 增益、`debuffs` 减益、`abilities` 14 种龙的特殊能力、`groupsize` 群体上限、`eggs` 每窝蛋数、`pigment` 色素突变、`nomad` 游牧龙数量上限、`channels` 聊天频道。

- 原文表头照录；原文没有表头的对照块（元素特性、增益/减益、能力表），本站加了列名方便阅读（`addedColumns:true`，不改原文内容）。
- 转换脚本 `build_faq_v2.py` 把每个答案/描述块扁平化后与 v1 原文字逐项比对，必须完全一致才写文件。

## 龙种设定图（点卡片弹出 / 再点收回）

- 来自用户提供的 `wod.zip` 的 15 张 `Discord_About-the-Dragons_<元素>_Tier-<1..3>.png`
- 已按图中 Name 字段核对：Fire T1 Valhad、T2 Dustrius、T3 Vulgan；Ice T1 Lumanira、T2 Celevrix、T3 Icy Crown；Water T1 Ardeun、T2 Aquaros、T3 Thalassic Song；Acid T1 Vitreus、T2 Noctura、T3 Truffle；Lightning T1 Kirin、T2 Prawn Reaper、T3 Exo。
- 转为 `assets/dragons/<英文名 slug>.webp`（942×1283，q84，15 张共约 2.64MB），`dragonTable[].image` 指向它，另有 `source` / `tier` / width / height。
- 点击任意龙种卡片 → `#dragonModal` 弹出设定图；点击图片/空白处收回（Esc 也可）；关闭后焦点回到原卡片，`aria-expanded` 正确切换。

## 龙族百科文字（v3，与图片并排）

- 来源：`D:\QQ\保存文件\The Wings of Dawn 龙族百科.docx`（另一位联合制作人翻译，15 只龙各一页）
- `build_dragon_lore.py` 解析 docx：每个 Heading 1 龙名下依次为「基础资料」两行、1 张图、`物种描述`、`特殊能力`。
- `data/faq.json` 的 `dragonTable[].lore`：
  `{ scientificName, size, element, form, diet, description:[...], ability:[...], documentName, nameEnFromDoc }`。
- 按中文龙名与现有 15 条 `dragonTable` 逐一对齐，已断言 15/15 匹配、元素一致、每条都有 5 项基础资料、描述段、能力段。
- 文档把光织龙英文写作 `Lunamira`；官方设定图/原对照表是 `Lumanira`。本站按中文名对齐，展示用 `Lumanira`，`lore.documentName` 保留 `光织龙（Lunamira）`。
- 弹窗：桌面 1250×880 两栏，**左边大图、右边百科文字**（标题、学名/体型/元素/形态/食性、物种描述、特殊能力、来源脚注）；右侧独立滚动。≤900px 自动改为图上文下单栏、整窗滚动。

## 功能

- 6 章、152 个问答（含原文档 2 组重复问答，按原样保留）
- 3.1 的资料描述直接展开，与问答分隔
- 搜索题干 + 答案 + 表格单元格；命中高亮；多词 AND；按章筛选；`/` 聚焦；Esc 清空
- 展开全部 / 收起全部；搜索命中 ≤25 条自动展开
- 15 种元素龙卡片（点击看设定图）、15 张 WebP 图片
- 42 条中英术语对照
- 星空 canvas + 滚动 reveal + 阅读进度条 + 回到顶部
- 响应式：390px 下表格在容器内横向滚动，不撑宽页面；modal 适配手机

## 本地预览

```powershell
cd sites\wings-of-dawn-faq
python -m http.server 8765
# http://127.0.0.1:8765/
```

不能直接双击 index.html 用 file:// 打开（浏览器会禁止 fetch JSON）。

## 更新 / 发布

- 直接改仓库文件并 commit 到 main，GitHub Pages 会自动构建。
- 原始转换脚本在工作区 `docs\wings-faq\`：
  - `build_faq_v2.py`（v1→v2 表格/描述结构；断言内容等价）
  - `build_dragon_images.py`（wod.zip 图片 → WebP + 映射到 dragonTable）
- 原文档如果继续修订，本网站不会自动同步，需要重新抓取并更新 `data/faq.json`。
