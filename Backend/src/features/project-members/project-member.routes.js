const express = require("express");
const router = express.Router();
const projectMemberController = require("./project-member.controller");
const authenticate = require("../Auth/auth.middleware");

const {
    loadProjectAccess,
    isProjectMember,
    isProjectAdmin,
    isProjectOwner,
} = require("./project-member.middleware");

router.get(
    "/:projectId/members",
    authenticate,
    loadProjectAccess,
    isProjectMember,
    projectMemberController.getProjectMembers
);

router.post(
    "/:projectId/members",
    authenticate,
    loadProjectAccess,
    isProjectAdmin,
    projectMemberController.addMember
);

router.delete(
    "/:projectId/members/:userId",
    authenticate,
    loadProjectAccess,
    isProjectAdmin,
    projectMemberController.removeMember
);

router.patch(
    "/:projectId/members/:userId",
    authenticate,
    loadProjectAccess,
    isProjectOwner,
    projectMemberController.updateMemberRole
);

module.exports = router;