const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '.')));

// Import data
const newsData = require('./data/news.json');
const toolsData = require('./data/tools.json');
const comparisonsData = require('./data/comparisons.json');
const guidesData = require('./data/guides.json');

// API Routes

// 获取所有发展动态
app.get('/api/news', (req, res) => {
    res.json({
        success: true,
        data: newsData
    });
});

// 获取单个动态详情
app.get('/api/news/:id', (req, res) => {
    const news = newsData.find(n => n.id === parseInt(req.params.id));
    if (news) {
        res.json({ success: true, data: news });
    } else {
        res.status(404).json({ success: false, message: 'Not found' });
    }
});

// 获取所有工具（支持分类筛选）
app.get('/api/tools', (req, res) => {
    const { category } = req.query;
    
    if (category && category !== 'all') {
        const categoryKey = category === 'models' ? 'models' : category;
        if (toolsData[categoryKey]) {
            res.json({
                success: true,
                data: toolsData[categoryKey],
                category: category
            });
        } else {
            res.status(404).json({ success: false, message: 'Category not found' });
        }
    } else {
        // 返回所有工具
        res.json({
            success: true,
            data: toolsData,
            categories: Object.keys(toolsData)
        });
    }
});

// 获取指定分类的工具
app.get('/api/tools/:category', (req, res) => {
    const { category } = req.params;
    if (toolsData[category]) {
        res.json({
            success: true,
            data: toolsData[category],
            category: category
        });
    } else {
        res.status(404).json({ success: false, message: 'Category not found' });
    }
});

// 获取单个工具详情
app.get('/api/tools/detail/:id', (req, res) => {
    const toolId = req.params.id;
    for (const category of Object.keys(toolsData)) {
        const tool = toolsData[category].find(t => t.id === toolId);
        if (tool) {
            res.json({ success: true, data: tool, category: category });
            return;
        }
    }
    res.status(404).json({ success: false, message: 'Tool not found' });
});

// 获取对比数据
app.get('/api/comparisons', (req, res) => {
    const { type } = req.query;
    
    if (type && comparisonsData[type]) {
        res.json({
            success: true,
            data: comparisonsData[type],
            type: type
        });
    } else {
        res.json({
            success: true,
            data: comparisonsData
        });
    }
});

// 获取使用指南
app.get('/api/guides', (req, res) => {
    const { id } = req.query;
    
    if (id) {
        const guide = guidesData.find(g => g.id === id);
        if (guide) {
            res.json({ success: true, data: guide });
        } else {
            res.status(404).json({ success: false, message: 'Guide not found' });
        }
    } else {
        res.json({
            success: true,
            data: guidesData
        });
    }
});

// 获取单个指南详情
app.get('/api/guides/:id', (req, res) => {
    const guide = guidesData.find(g => g.id === req.params.id);
    if (guide) {
        res.json({ success: true, data: guide });
    } else {
        res.status(404).json({ success: false, message: 'Guide not found' });
    }
});

// 获取网站统计信息
app.get('/api/stats', (req, res) => {
    const allTools = [
        ...toolsData.coding,
        ...toolsData.writing,
        ...toolsData.ppt,
        ...toolsData.models
    ];
    
    res.json({
        success: true,
        data: {
            newsCount: newsData.length,
            toolsCount: allTools.length,
            categories: {
                coding: toolsData.coding.length,
                writing: toolsData.writing.length,
                ppt: toolsData.ppt.length,
                models: toolsData.models.length
            },
            guidesCount: guidesData.length
        }
    });
});

// Serve index.html for all other routes (SPA support)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`AI Hub Server running on http://localhost:${PORT}`);
    console.log(`API Endpoints:`);
    console.log(`  - GET /api/news          - 获取发展动态列表`);
    console.log(`  - GET /api/news/:id     - 获取动态详情`);
    console.log(`  - GET /api/tools        - 获取工具列表 (?category=coding)`);
    console.log(`  - GET /api/tools/:category - 获取分类工具`);
    console.log(`  - GET /api/tools/detail/:id - 获取工具详情`);
    console.log(`  - GET /api/comparisons  - 获取对比数据 (?type=coding)`);
    console.log(`  - GET /api/guides       - 获取使用指南`);
    console.log(`  - GET /api/guides/:id  - 获取指南详情`);
    console.log(`  - GET /api/stats       - 获取统计信息`);
});
