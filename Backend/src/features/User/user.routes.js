const express = require("express");

const router = express.Router();

const {
    profile,
    update,
    updatePassword
} = require("./user.controller");

const authenticate = require("../Auth/auth.middleware");

router.get(
    "/profile",
    authenticate,
    profile
);

router.put(
    "/profile",
    authenticate,
    update
);

router.put(
    "/change-password",
    authenticate,
    updatePassword
);

module.exports = router;