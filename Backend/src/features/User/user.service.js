const User = require("./user.model");
const bcrypt = require("bcrypt");

async function getProfile(userId) {
    const user = await User.findById(userId).select("-password");

    if (!user) {
        throw new Error("User not found");
    }

    return user;
}

async function updateProfile(userId, data) {
    const user = await User.findById(userId);

    if (!user) {
        throw new Error("User not found");
    }

    const { name, email } = data;

    if (name !== undefined) {
        user.name = name;
    }

    if (email !== undefined) {
        const existingUser = await User.findOne({
            email,
            _id: { $ne: userId }
        });

        if (existingUser) {
            throw new Error("Email already exists");
        }

        user.email = email;
    }

    await user.save();

    const updatedUser = await User.findById(userId).select("-password");
    return updatedUser;
}

async function changePassword(userId, oldPassword, newPassword) {
    const user = await User.findById(userId);

    if (!user) {
        throw new Error("User not found");
    }

    const isPasswordCorrect = await bcrypt.compare( oldPassword, user.password );

    if (!isPasswordCorrect) {
        throw new Error("Old password is incorrect");
    }

    user.password = newPassword;

    await user.save();

    return true;
}

module.exports = {
    getProfile,
    updateProfile,
    changePassword
};