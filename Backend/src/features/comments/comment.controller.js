const commentService = require('./comment.service');

class CommentController {
  async createComment(req, res) {
    try {
      const { taskId } = req.params;
      const { content } = req.body;
      const userId = req.user.userId;

      const comment = await commentService.createComment(taskId, userId, content);

      res.status(201).json({
        success: true,
        data: comment,
      });
    } catch (error) {
      res.status(error.statusCode || 400).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getCommentsByTask(req, res) {
    try {
      const { taskId } = req.params;
      const userId = req.user.userId;

      const comments = await commentService.getCommentsByTask(taskId, userId);

      res.status(200).json({
        success: true,
        data: comments,
      });
    } catch (error) {
      res.status(error.statusCode || 400).json({
        success: false,
        message: error.message,
      });
    }
  }

  async updateComment(req, res) {
    try {
      const { commentId } = req.params;
      const { content } = req.body;
      const userId = req.user.userId;

      const comment = await commentService.updateComment(commentId, userId, content);

      res.status(200).json({
        success: true,
        data: comment,
      });
    } catch (error) {
      res.status(error.statusCode || 400).json({
        success: false,
        message: error.message,
      });
    }
  }

  async deleteComment(req, res) {
    try {
      const { commentId } = req.params;
      const userId = req.user.userId;

      const result = await commentService.deleteComment(commentId, userId);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      res.status(error.statusCode || 400).json({
        success: false,
        message: error.message,
      });
    }
  }
}

module.exports = new CommentController();
