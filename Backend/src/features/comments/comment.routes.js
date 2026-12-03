const express = require('express');
const router = express.Router();
const commentController = require('./comment.controller');
const authMiddleware = require('../Auth/auth.middleware');

router.post('/tasks/:taskId/comments', authMiddleware, commentController.createComment);
router.get('/tasks/:taskId/comments', authMiddleware, commentController.getCommentsByTask);
router.put('/comments/:commentId', authMiddleware, commentController.updateComment);
router.delete('/comments/:commentId', authMiddleware, commentController.deleteComment);

module.exports = router;