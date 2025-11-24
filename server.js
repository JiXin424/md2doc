const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const MarkdownIt = require('markdown-it');
const officegen = require('officegen');

const app = express();
const PORT = 3030;

// 创建uploads目录（如果不存在）
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

// 创建downloads目录（如果不存在）
const downloadsDir = path.join(__dirname, 'downloads');
if (!fs.existsSync(downloadsDir)) {
    fs.mkdirSync(downloadsDir);
}

// 配置multer用于文件上传
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        if (path.extname(file.originalname) === '.md') {
            cb(null, true);
        } else {
            cb(new Error('只允许上传.md文件'));
        }
    }
});

// 初始化markdown解析器
const md = new MarkdownIt();

// 静态文件服务
app.use(express.static('public'));
app.use('/downloads', express.static(downloadsDir));

// 主页路由
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 文件上传和转换路由
app.post('/convert', upload.single('mdFile'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: '请上传Markdown文件' });
    }

    const inputPath = req.file.path;
    const fileName = path.parse(req.file.originalname).name;
    const outputPath = path.join(downloadsDir, `${fileName}-${Date.now()}.docx`);

    try {
        // 读取Markdown文件
        const markdownContent = fs.readFileSync(inputPath, 'utf8');

        // 转换为HTML
        const htmlContent = md.render(markdownContent);

        // 创建Word文档
        const docx = officegen('docx');

        // 将HTML转换为简单文本（去除HTML标签）
        const textContent = htmlContent.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');

        // 添加内容到Word文档
        const pObj = docx.createP();
        pObj.addText(textContent);

        // 生成Word文档
        const output = fs.createWriteStream(outputPath);

        output.on('error', (err) => {
            console.error('输出文件错误:', err);
            res.status(500).json({ error: '生成Word文档失败' });
        });

        docx.on('finalize', (written) => {
            console.log(`Word文档生成完成，大小: ${written} bytes`);

            // 删除上传的临时文件
            fs.unlinkSync(inputPath);

            // 返回下载链接
            const downloadUrl = `/downloads/${path.basename(outputPath)}`;
            res.json({
                success: true,
                downloadUrl: downloadUrl,
                fileName: path.basename(outputPath)
            });
        });

        docx.on('error', (err) => {
            console.error('生成Word文档错误:', err);
            res.status(500).json({ error: '生成Word文档失败' });
        });

        docx.generate(output);

    } catch (error) {
        console.error('转换错误:', error);
        res.status(500).json({ error: '转换失败: ' + error.message });
    }
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
});