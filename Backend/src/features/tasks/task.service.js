const Task = require("./task.model");
const Project = require("../Projects/project.model");
const ProjectMember = require("../project-members/project-member.model");

class TaskService {
    async createTask(taskData, userId) {
        const {
            title,
            description,
            priority,
            dueDate,
            assigneeId,
            projectId,
        } = taskData;

        // Personal Task
        if (!projectId) {
            const task = await Task.create({
                title,
                description,
                priority,
                dueDate,
                createdBy: userId,
                assigneeId: assigneeId || null,
                projectId: null,
            });
            return await task.populate([
                { path: "assigneeId", select: "name email" },
                { path: "createdBy", select: "name email" }
            ]);
        }

        // Project Task
        const project = await Project.findById(projectId);

        if (!project) {
            throw new Error("Project not found");
        }

        // Check current user's role in the project
        const role = await this.getProjectRole(project, userId);

        if (role !== "OWNER" && role !== "ADMIN") {
            throw new Error("Only project owner or admin can create project tasks");
        }

        if (!assigneeId) {
            throw new Error("Assignee is required for project tasks");
        }

        // Assignee must be a project member or project owner
        const isAssigneeOwner = project.ownerId.toString() === assigneeId.toString();
        if (!isAssigneeOwner) {
            const assigneeMembership = await ProjectMember.findOne({
                projectId,
                userId: assigneeId,
            });

            if (!assigneeMembership) {
                throw new Error("Assignee must be a project member or project owner");
            }
        }

        const task = await Task.create({
            title,
            description,
            priority,
            dueDate,
            createdBy: userId,
            assigneeId,
            projectId,
        });

        return await task.populate([
            { path: "assigneeId", select: "name email" },
            { path: "createdBy", select: "name email" }
        ]);
    }

    async getTasks(userId, filters = {}) {
        const projectMemberships = await ProjectMember.find({ userId });

        const memberProjectIds = projectMemberships.map(
            (membership) => membership.projectId
        );

        const ownedProjects = await Project.find({ ownerId: userId });

        const ownedProjectIds = ownedProjects.map(
            (project) => project._id
        );

        const accessibleProjectIds = [
            ...memberProjectIds,
            ...ownedProjectIds,
        ];

        const query = {
            $or: [
                {
                    createdBy: userId,
                    projectId: null,
                },
                {
                    projectId: { $in: accessibleProjectIds },
                },
            ],
        };

        if (filters.projectId) {
            query.$and = [
                {
                    projectId: filters.projectId,
                },
            ];
        }

        if (filters.status) {
            query.status = filters.status;
        }

        if (filters.priority) {
            query.priority = filters.priority;
        }

        if (filters.assigneeId) {
            query.assigneeId = filters.assigneeId;
        }

        return await Task.find(query)
            .populate("assigneeId", "name email")
            .populate("createdBy", "name email");
    }

    async getTaskById(taskId, userId) {
        const task = await Task.findById(taskId)
            .populate("assigneeId", "name email")
            .populate("createdBy", "name email");

        if (!task) {
            throw new Error("Task not found");
        }

        await this.validateTaskAccess(task, userId);

        return task;
    }

    async updateTask(taskId, taskData, userId) {
        const task = await Task.findById(taskId);

        if (!task) {
            throw new Error("Task not found");
        }

        // Personal Task
        if (!task.projectId) {
            if (task.createdBy.toString() !== userId.toString()) {
                throw new Error("You are not allowed to update this task");
            }

            Object.assign(task, taskData);

            await task.save();

            return await task.populate([
                { path: "assigneeId", select: "name email" },
                { path: "createdBy", select: "name email" }
            ]);
        }

        // Project Task
        const project = await Project.findById(task.projectId);

        if (!project) {
            throw new Error("Project not found");
        }

        const role = await this.getProjectRole(project, userId);

        if (role !== "OWNER" && role !== "ADMIN") {
            throw new Error("Only project owner or admin can update project tasks");
        }

        // If assignee is being changed, validate new assignee
        if (taskData.assigneeId) {
            const isAssigneeOwner = project.ownerId.toString() === taskData.assigneeId.toString();
            if (!isAssigneeOwner) {
                const membership = await ProjectMember.findOne({
                    projectId: task.projectId,
                    userId: taskData.assigneeId,
                });

                if (!membership) {
                    throw new Error("Assignee must be a project member or owner");
                }
            }
        }

        Object.assign(task, taskData);

        await task.save();

        return await task.populate([
            { path: "assigneeId", select: "name email" },
            { path: "createdBy", select: "name email" }
        ]);
    }

    async deleteTask(taskId, userId) {
        const task = await Task.findById(taskId);

        if (!task) {
            throw new Error("Task not found");
        }

        // Personal Task
        if (!task.projectId) {
            if (task.createdBy.toString() !== userId.toString()) {
                throw new Error("You are not allowed to delete this task");
            }

            await task.deleteOne();

            return task;
        }

        // Project Task
        const project = await Project.findById(task.projectId);

        if (!project) {
            throw new Error("Project not found");
        }

        const role = await this.getProjectRole(project, userId);

        if (role !== "OWNER" && role !== "ADMIN") {
            throw new Error("Only project owner or admin can delete project tasks");
        }

        await task.deleteOne();

        return task;
    }

    async changeTaskStatus(taskId, status, userId) {
        const task = await Task.findById(taskId);

        if (!task) {
            throw new Error("Task not found");
        }

        if (!["NOT_DONE", "DONE"].includes(status)) {
            throw new Error("Invalid task status");
        }

        // Personal Task
        if (!task.projectId) {
            if (task.createdBy.toString() !== userId.toString()) {
                throw new Error("You are not allowed to change this task status");
            }
        } else {
            // Project Task
            const project = await Project.findById(task.projectId);

            if (!project) {
                throw new Error("Project not found");
            }

            const role = await this.getProjectRole(project, userId);

            // Owner/Admin can change status
            if (role !== "OWNER" && role !== "ADMIN") {
                // Normal member can only change status of assigned task
                if (
                    !task.assigneeId ||
                    task.assigneeId.toString() !== userId.toString()
                ) {
                    throw new Error(
                        "You can only change the status of tasks assigned to you"
                    );
                }
            }
        }

        task.status = status;

        await task.save();

        return await task.populate([
            { path: "assigneeId", select: "name email" },
            { path: "createdBy", select: "name email" }
        ]);
    }

    async validateTaskAccess(task, userId) {
        // Personal Task
        if (!task.projectId) {
            if (task.createdBy.toString() !== userId.toString()) {
                throw new Error("You are not allowed to access this task");
            }

            return true;
        }

        // Project Task
        const project = await Project.findById(task.projectId);

        if (!project) {
            throw new Error("Project not found");
        }

        const role = await this.getProjectRole(project, userId);

        if (!role) {
            throw new Error("You are not a member of this project");
        }

        return true;
    }

    async getProjectRole(project, userId) {
        // Project owner
        if (project.ownerId.toString() === userId.toString()) {
            return "OWNER";
        }

        // Project member/admin
        const membership = await ProjectMember.findOne({
            projectId: project._id,
            userId,
        });

        if (!membership) {
            return null;
        }

        return membership.role;
    }
}

module.exports = new TaskService();