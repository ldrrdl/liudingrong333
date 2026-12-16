/**
 * 去哪儿旅行网页仿制项目 - AI 知识库路由（MVC - Route 层）
 * 作者：刘丁荣  学号：24002120516  时间：2026-12-11
 * 映射 controllers/aiController.js 的接口：
 *   POST   /api/ai/chat           AI 问答（RAG 检索增强）
 *   GET    /api/kb/files          知识库文件列表
 *   POST   /api/kb/upload         知识库文件上传（multipart，需原始请求体）
 *   POST   /api/kb/sample         添加示例文档
 *   PUT    /api/kb/files/:id      重命名知识库文件（编辑）
 *   DELETE /api/kb/files/:id      删除知识库文件
 */
'use strict';

const express = require('express');

module.exports = function (ai) {
  const router = express.Router();

  /* 控制器自行解析原始请求体（JSON 问答 + multipart 上传共用），因此不使用 express.json */
  router.use(function (req, res, next) {
    const pathname = req.baseUrl + req.path;
    Promise.resolve(ai.handleAiApi(req, res, pathname, req.method)).then(function (handled) {
      if (!handled && !res.writableEnded) next();
    }).catch(next);
  });

  return router;
};
