const ProjectMember = require("./project-member.model");
const Project = require("../Projects/project.model");
const User = require("../User/user.model");

const MEMBER_USER_FIELDS = "name email";

const mongoose = require("mongoose");

class ProjectMemberService {
    async getProjectMembers(projectId) {
        return await ProjectMember.find({ projectId }).populate("userId", MEMBER_USER_FIELDS);
    }

    async addMember(projectId, emailOrUserId) {
        const project = await Project.findById(projectId);

        if (!project) {
            throw new Error("Project not found");
        }

        const isObjectId = mongoose.Types.ObjectId.isValid(emailOrUserId);
        const user = await User.findOne(
            isObjectId
                ? { $or: [{ _id: emailOrUserId }, { email: emailOrUserId }] }
                : { email: emailOrUserId }
        );

        if (!user) {
            throw new Error("User not found with provided email");
        }

        if (project.ownerId.toString() === user._id.toString()) {
            throw new Error("Project owner cannot be added as a member");
        }

        const existingMember = await ProjectMember.findOne({
            projectId,
            userId: user._id,
        });

        if (existingMember) {
            throw new Error("User is already a project member");
        }

        const projectMember = await ProjectMember.create({
            projectId,
            userId: user._id,
            role: "MEMBER",
        });

        return projectMember.populate("userId", MEMBER_USER_FIELDS);
    }

    async removeMember(projectId, userId) {
        const { membership } = await this.validateMembershipOperation(projectId, userId);

        await membership.deleteOne();

        return membership;
    }

    async promoteMemberToAdmin(projectId, userId) {
        const { membership } = await this.validateMembershipOperation(projectId, userId);

        if (membership.role !== "MEMBER") {
            throw new Error("User is already an admin");
        }

        membership.role = "ADMIN";

        await membership.save();

        return membership.populate("userId", MEMBER_USER_FIELDS);
    }

    async demoteAdminToMember(projectId, userId) {
        const { membership } = await this.validateMembershipOperation(projectId, userId);

        if (membership.role !== "ADMIN") {
            throw new Error("User is not an admin");
        }

        membership.role = "MEMBER";

        await membership.save();

        return membership.populate("userId", MEMBER_USER_FIELDS);
    }

    async validateMembershipOperation(projectId, userId) {
        const project = await Project.findById(projectId);

        if (!project) {
            throw new Error("Project not found");
        }

        if (project.ownerId.toString() === userId.toString()) {
            throw new Error("Project owner cannot be modified");
        }

        const membership = await ProjectMember.findOne({ projectId, userId });

        if (!membership) {
            throw new Error("User is not a project member");
        }

        return { project, membership };
    }
}

module.exports = new ProjectMemberService();
