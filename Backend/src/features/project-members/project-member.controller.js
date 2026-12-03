const projectMemberService = require("./project-member.service");

class ProjectMemberController {
    async getProjectMembers(req, res) {
        try {
            const { projectId } = req.params;
            const members = await projectMemberService.getProjectMembers(projectId);

            res.status(200).json({
                success: true,
                data: members,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
            });
        }
    }

    async addMember(req, res) {
        try {
            const { projectId } = req.params;
            const emailOrUserId = req.body.email || req.body.userId;

            if (!emailOrUserId) {
                throw new Error("Email or User ID is required");
            }

            const member = await projectMemberService.addMember(projectId, emailOrUserId);

            res.status(201).json({
                success: true,
                message: "Member added successfully",
                data: member,
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
            });
        }
    }

    async removeMember(req, res) {
        try {
            const { projectId, userId } = req.params;
            const member = await projectMemberService.removeMember(projectId, userId);

            res.status(200).json({
                success: true,
                message: "Member removed successfully",
                data: member,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
            });
        }
    }

    async updateMemberRole(req, res) {
        try {
            const { projectId, userId } = req.params;
            const { role } = req.body;

            let member;

            if (role === "ADMIN") {
                member = await projectMemberService.promoteMemberToAdmin(projectId, userId);
            } else if (role === "MEMBER") {
                member = await projectMemberService.demoteAdminToMember(projectId, userId);
            } else {
                throw new Error("Invalid role");
            }

            res.status(200).json({
                success: true,
                message: "Member role updated successfully",
                data: member,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
            });
        }
    }
}

module.exports = new ProjectMemberController();