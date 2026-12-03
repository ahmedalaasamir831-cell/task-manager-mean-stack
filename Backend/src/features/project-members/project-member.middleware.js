const Project = require("../Projects/project.model");
const ProjectMember = require("./project-member.model");

const loadProjectAccess = async (req, res, next) => {
    try {
        const { projectId } = req.params;
        const userId = req.user.userId;

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        const membership = await ProjectMember.findOne({
            projectId,
            userId,
        });

        req.project = project;
        req.projectMember = membership;

        next();
    } catch (error) {
        next(error);
    }
};

const isProjectMember = (req, res, next) => {
    const userId = req.user.userId;

    if (req.project.ownerId.toString() === userId.toString()) {
        return next();
    }

    if (req.projectMember) {
        return next();
    }

    return res.status(403).json({
        success: false,
        message: "You are not a member of this project",
    });
};

const isProjectAdmin = (req, res, next) => {
    const userId = req.user.userId;

    if (req.project.ownerId.toString() === userId.toString()) {
        return next();
    }

    if (req.projectMember && req.projectMember.role === "ADMIN") {
        return next();
    }

    return res.status(403).json({
        success: false,
        message: "Admin access required",
    });
};

const isProjectOwner = (req, res, next) => {
    const userId = req.user.userId;

    if (req.project.ownerId.toString() === userId.toString()) {
        return next();
    }

    return res.status(403).json({
        success: false,
        message: "Project owner access required",
    });
};

module.exports = {
    loadProjectAccess,
    isProjectMember,
    isProjectAdmin,
    isProjectOwner,
};