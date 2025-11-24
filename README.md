# Markdown to Word Converter

一个简单的Web应用程序，可以将Markdown文件转换为Word文档。

## 功能特性

- 上传Markdown (.md) 文件
- 自动转换为Word文档格式
- 下载转换后的文档
- 拖拽上传支持
- 响应式Web界面

## 安装和运行

1. 安装依赖：
```bash
npm install
```

2. 启动服务器：
```bash
npm start
```

3. 访问应用：
打开浏览器访问 `http://localhost:3030`

## 使用方法

1. 打开Web页面
2. 选择或拖拽Markdown文件到上传区域
3. 点击"转换为Word文档"按钮
4. 等待转换完成
5. 点击下载链接获取Word文档

## 技术栈

- **后端**: Node.js + Express
- **文件上传**: Multer
- **Markdown解析**: markdown-it
- **Word文档生成**: officegen
- **前端**: HTML + CSS + JavaScript

## 目录结构

```
md2doc-converter/
├── server.js          # Express服务器
├── package.json       # 项目依赖
├── public/            # 静态文件
│   └── index.html     # 前端页面
├── uploads/           # 临时上传文件夹
└── downloads/         # 生成的Word文档
```

## 注意事项

- 只支持.md格式的文件上传
- 转换后的Word文档会自动下载
- 上传的临时文件会在转换完成后自动删除# md2doc
