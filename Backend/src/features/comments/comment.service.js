const Comment = require('./comment.model');
const Task = require('../tasks/task.model');
const Project = require('../Projects/project.model');
const ProjectMember = require('../project-members/project-member.model');

function httpError(message, statusCode) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

const COMMENT_AUTHOR_FIELDS = 'name email';

class CommentService {

  async checkTaskAccess(taskId, userId) {
    const task = await Task.findById(taskId);

    if (!task) {
      throw httpError('Task not found', 404);
    }

    if (!task.projectId) {
      if (task.createdBy.toString() !== userId.toString()) {
        throw httpError('You do not have access to this task', 403);
      }
      return task;
    }

    const isMember = await ProjectMember.findOne({
      projectId: task.projectId,
      userId: userId,
    });

    if (isMember) {
      return task;
    }

    // FIX: the project owner is not a ProjectMember row (see
    // Projects/project.model.js -> ownerId), so without this fallback
    // the owner is locked out of comments on their own project's tasks.
    const project = await Project.findById(task.projectId);
    if (project && project.ownerId.toString() === userId.toString()) {
      return task;
    }

    throw httpError('You do not have access to this project task', 403);
  }

  async createComment(taskId, userId, content) {
    if (!content || !content.trim()) {
      throw httpError('Comment content is required', 400);
    }

    await this.checkTaskAccess(taskId, userId);

    const comment = await Comment.create({
      taskId,
      userId,
      content: content.trim(),
    });

    return comment.populate('userId', COMMENT_AUTHOR_FIELDS);
  }

  async getCommentsByTask(taskId, userId) {
    await this.checkTaskAccess(taskId, userId);

    const comments = await Comment.find({ taskId })
      .sort({ createdAt: 1 })
      .populate('userId', COMMENT_AUTHOR_FIELDS);

    return comments;
  }

  async updateComment(commentId, userId, content) {
    if (!content || !content.trim()) {
      throw httpError('Comment content is required', 400);
    }

    const comment = await Comment.findById(commentId);

    if (!comment) {
      throw httpError('Comment not found', 404);
    }

    if (comment.userId.toString() !== userId.toString()) {
      throw httpError('You can only edit your own comment', 403);
    }

    comment.content = content.trim();
    await comment.save();

    return comment.populate('userId', COMMENT_AUTHOR_FIELDS);
  }

  async deleteComment(commentId, userId) {
    const comment = await Comment.findById(commentId);

    if (!comment) {
      throw httpError('Comment not found', 404);
    }

    if (comment.userId.toString() !== userId.toString()) {
      throw httpError('You can only delete your own comment', 403);
    }

    await comment.deleteOne();

    return { message: 'Comment deleted successfully' };
  }
}

module.exports = new CommentService();
