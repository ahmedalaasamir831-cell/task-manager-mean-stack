const express = require("express");

const router = express.Router();

const taskController = require("./task.controller");

const authenticate = require("../Auth/auth.middleware");

router.post(
    "/",
    authenticate,
    taskController.createTask
);

router.get(
    "/",
    authenticate,
    taskController.getTasks
);

router.get(
    "/:id",
    authenticate,
    taskController.getTaskById
);

router.put(
    "/:id",
    authenticate,
    taskController.updateTask
);

router.delete(
    "/:id",
    authenticate,
    taskController.deleteTask
);

router.patch(
    "/:id/status",
    authenticate,
    taskController.changeTaskStatus
);

module.exports = router;