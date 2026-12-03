const express = require("express");
const Project = require("./project.model");
const ProjectMember = require("../project-members/project-member.model");
const authenticate = require("../Auth/auth.middleware");

const router = express.Router();

// 1. CREATE PROJECT (POST /api/projects)
router.post("/", authenticate, async (req, res) => {
    try {
        const project = await Project.create({
            name: req.body.name,
            description: req.body.description || "",
            ownerId: req.user.userId,
        });

        res.status(201).json({
            success: true,
            data: project,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

// 2. GET ALL ACCESSIBLE PROJECTS (GET /api/projects)
router.get("/", authenticate, async (req, res) => {
    try {
        const memberships = await ProjectMember.find({ userId: req.user.userId });
        const memberProjectIds = memberships.map(m => m.projectId);

        const projects = await Project.find({
            $or: [
                { ownerId: req.user.userId },
                { _id: { $in: memberProjectIds } }
            ]
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: projects,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

// 3. GET PROJECT BY ID (GET /api/projects/:id)
router.get("/:id", authenticate, async (req, res) => {
    try {
        const membership = await ProjectMember.findOne({
            projectId: req.params.id,
            userId: req.user.userId
        });

        const project = await Project.findOne({
            _id: req.params.id,
            $or: [
                { ownerId: req.user.userId },
                ...(membership ? [{ _id: req.params.id }] : [])
            ]
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found or access denied",
            });
        }

        res.status(200).json({
            success: true,
            data: project,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

// 4. UPDATE PROJECT (PUT /api/projects/:id)
router.put("/:id", authenticate, async (req, res) => {
    try {
        const project = await Project.findOneAndUpdate(
            {
                _id: req.params.id,
                ownerId: req.user.userId
            },
            {
                name: req.body.name,
                description: req.body.description,
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found or unauthorized to update",
            });
        }

        res.status(200).json({
            success: true,
            data: project,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

// 5. DELETE PROJECT (DELETE /api/projects/:id)
router.delete("/:id", authenticate, async (req, res) => {
    try {
        const project = await Project.findOneAndDelete({
            _id: req.params.id,
            ownerId: req.user.userId
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found or unauthorized to delete",
            });
        }

        res.status(200).json({
            success: true,
            message: "Project deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

module.exports = router;