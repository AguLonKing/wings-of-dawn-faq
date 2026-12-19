# 黎明之翼 · 中文资料库

The Wings of Dawn 社区汉化资料站，现为联合制作人搭建并发布的新版原生静态站（羊皮纸 / 酒红 / 龙族典籍风格）。
纯 HTML + CSS + JS，无构建步骤，GitHub Pages 直接托管。

- 线上：https://agulonking.github.io/wings-of-dawn-faq/
- 来源版本：https://superwhitedevil.github.io/wings-of-dawn/
- 对应源提交：`9d64d78d4f15b60a8a8ffd09142387e6b13fd607`
- 维护指南：`WOD-Architecture.html`（架构、改法、验收）
- 备用参考：`#disclaimer` 的「资料来源与声明」里保留原站链接与 Discord 目录

## 文件

```
index.html        页头、横幅、搜索、contact 模板、<dialog> 骨架
style.css         羊皮纸/酒红主题与响应式（文件名是单数 style.css）
app.js            hash 路由、章节切换、搜索、展开、龙种详情 dialog
content.js        const book = {...}：简介、六章 152 问、15 龙 lore、42 术语等
sigil.svg        站点图标
dawn.webp        横幅背景
Discord_About-the-Dragons_*.webp   15 张龙种图（与 index.html 同级）
WOD-Architecture.html              原版《网站架构与维护》指南
.nojekyll         GitHub Pages 不做 Jekyll 处理
README.md
```

## 新站结构要点

- hash 路由：`#home`、`#faq`、`#sec-3`、`#sec-5_0`（章节_分类，下划线后从0计数）、`#intro`、`#dragons`、`#dragons_火`、`#glossary`、`#contact`、`#disclaimer`
- 目录/分类切换调用 `switchChapter()`，只替换右栏，不整页跳转
- 搜索：题干、答案、龙种 lore、术语； `#search` 输入即搜；`/` 聚焦；回车定位结果
- 龙种图鉴：点击 `<button data-id>` → `dialog.showModal()` 展示图 + 基础资料 + 物种描述 + 特殊能力
- 六章 152 问、13 张表、15 龙、42 术语的数据都在 `content.js` 的 `book` 中；`image` 字段是旧路径（不使用），实际加载用 `source.replace('.png','.webp')`
- 联系人模板在 `index.html` 的 `<template id="people">`（白铮、阿骨 + 各自 SVG 头像）

## 版本 / 备份

2026-12-19 以联合制作人发布的新版替换了本仓库原先的「黎明之翼 FAQ」v3.4 站点。
替换前已备份（不在部署目录内）：

- 工作区 `backups\wings-of-dawn-20261219\`：旧站完整 zip（23 文件）、新站原始 `WOD-Source.zip`、线上快照 zip、原架构指南、`backup-manifest.json` 和 `README_BACKUP.md`
- 旧站最后 commit：`6b0abfd`
