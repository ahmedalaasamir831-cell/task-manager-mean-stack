const {
    getProfile,
    updateProfile,
    changePassword
} = require("./user.service");

async function profile(req, res) {
    try {
        const user = await getProfile(req.user.userId);

        res.status(200).json({success: true, user:user });

    } catch (error) {
        res.status(404).json({success: false, message: error.message });
    }
}

async function update(req, res) {
    try {
        const user = await updateProfile( req.user.userId, req.body );

        res.status(200).json({success: true, message: "Profile updated successfully", user:user });

    } catch (error) {
        res.status(400).json({success: false, message: error.message });
    }
}

async function updatePassword(req, res) {
    try {
        const { oldPassword, newPassword } = req.body;

        if (!oldPassword || !newPassword) {
            return res.status(400).json({success: false, message: "Old password and new password are required"});
        }

        await changePassword( req.user.userId, oldPassword, newPassword );

        res.status(200).json({success: true, message: "Password changed successfully" });

    } catch (error) {
        res.status(400).json({success: false, message: error.message });
    }
}

module.exports = {
    profile,
    update,
    updatePassword
};