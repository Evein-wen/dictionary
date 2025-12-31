# 电子词典 H5 网页版

一个简洁高效的在线英语词典，支持单词查询、语音发音和历史记录功能。

## 功能特点

- 🔍 快速查词 - 支持英语单词查询
- 🔊 语音发音 - 点击发音按钮朗读单词
- 📖 历史记录 - 自动保存查询记录
- 📱 H5 响应式 - 完美适配移动端和桌面端
- ⚡ 实时搜索 - 使用免费 API 获取词典数据

## 在线访问

部署后可通过以下地址访问：
- Vercel: https://你的项目名.vercel.app

## 本地运行

1. 直接双击 `index.html` 在浏览器中打开
2. 或使用本地服务器：
   ```bash
   python -m http.server 8000
   ```
   然后访问 http://localhost:8000

## 技术栈

- 纯 HTML/CSS/JavaScript
- Dictionary API: https://dictionaryapi.dev
- Web Speech API（语音合成）
- LocalStorage（本地存储）

## 项目结构

```
d:/电子词典项目/
├── index.html      # 主页面
├── styles.css      # 样式文件
├── app.js          # 核心逻辑
└── README.md       # 说明文档
```

## License

MIT
