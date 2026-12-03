const taskService = require("./task.service");

class TaskController {
    async createTask(req, res) {
        try {
            const task = await taskService.createTask(
                req.body,
                req.user.userId
            );

            res.status(201).json({
                success: true,
                message: "Task created successfully",
                data: task,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
            });
        }
    }

    async getTasks(req, res) {
        try {
            const tasks = await taskService.getTasks(
                req.user.userId,
                req.query
            );

            res.status(200).json({
                success: true,
                data: tasks,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
            });
        }
    }

    async getTaskById(req, res) {
        try {
            const { id } = req.params;

            const task = await taskService.getTaskById(
                id,
                req.user.userId
            );

            res.status(200).json({
                success: true,
                data: task,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
            });
        }
    }

    async updateTask(req, res) {
        try {
            const { id } = req.params;

            const task = await taskService.updateTask(
                id,
                req.body,
                req.user.userId
            );

            res.status(200).json({
                success: true,
                message: "Task updated successfully",
                data: task,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
            });
        }
    }

    async deleteTask(req, res) {
        try {
            const { id } = req.params;

            const task = await taskService.deleteTask(
                id,
                req.user.userId
            );

            res.status(200).json({
                success: true,
                message: "Task deleted successfully",
                data: task,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
            });
        }
    }

    async changeTaskStatus(req, res) {
        try {
            const { id } = req.params;
            const { status } = req.body;

            const task = await taskService.changeTaskStatus(
                id,
                status,
                req.user.userId
            );

            res.status(200).json({
                success: true,
                message: "Task status updated successfully",
                data: task,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
            });
        }
    }
}

module.exports = new TaskController();