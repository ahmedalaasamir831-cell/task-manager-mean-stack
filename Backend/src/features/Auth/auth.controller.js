const {
    registerUser,
    loginUser,
    getCurrentUser,
    logoutUser
} = require("./auth.service");

async function register(req, res) {
    try {
        const name = req.body.name;
        const email = req.body.email;
        const password = req.body.password;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: "PLZ,ENTER NAME && EMAIL && PASS", });
        }

        const result = await registerUser( name, email, password );

        res.status(201).json({ success: true, message: "User registered successfully", token: result.token, user: result.user});

    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
}

async function login(req, res) {
    try {
        const email = req.body.email;
        const password = req.body.password;

        if (!email || !password) {
            return res.status(400).json({success: false, message: "PLZ,ENTER EMAIL && PASS" });
        }

        const result = await loginUser( email, password );

        res.status(200).json({success: true, message: "Login successful", token: result.token, user: result.user });

    } catch (error) {
        res.status(401).json({
            success: false,
            message: error.message,
        });
    }
}

async function me(req, res) {
    try {
        const user = await getCurrentUser(req.user.userId);

        res.status(200).json({ success: true, message:"", user });

    } catch (error) {
        res.status(404).json({ success: false, message: error.message });
    }
}

async function logout(req, res) {

    try {

        await logoutUser(req.user.userId);

        return res.status(200).json({
            success: true,
            message: "Logout successful"
        });

    } catch (error) {

        return res.status(400).json({
            success: false,
            message: error.message
        });

    }
}

module.exports = {
    register,
    login,
    me,
    logout
};