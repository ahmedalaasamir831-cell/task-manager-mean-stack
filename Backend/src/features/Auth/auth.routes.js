const express = require("express");

const router = express.Router();
const authenticate = require("./auth.middleware");

const {
    register,
    login,
    me,
    logout
} = require("./auth.controller");

router.post("/register", register);

router.post("/login", login);

router.get("/me", authenticate, me);

router.post("/logout", authenticate, logout);

module.exports = router;