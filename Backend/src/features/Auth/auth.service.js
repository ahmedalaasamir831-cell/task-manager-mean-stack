const User = require("../User/user.model");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

async function registerUser(name, email, password) {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw new Error("Email already exists");
    }

    const user = await User.create( { name,email,password } );

    const token = jwt.sign( { userId: user._id, tokenVersion: user.tokenVersion }, process.env.JWT_SECRET );

    return {
        token,
        user: { _id: user._id, id: user._id, name: user.name, email: user.email },
    };
}

async function loginUser(email, password) {
    const user = await User.findOne({ email });

    if (!user) {
        throw new Error("Invalid email or password");
    }

    const isPasswordCorrect = await bcrypt.compare( password,user.password );

    if (!isPasswordCorrect) {
        throw new Error("Invalid email or password");
    }

    const token = jwt.sign( { userId: user._id, tokenVersion: user.tokenVersion }, process.env.JWT_SECRET );

    return {
        token,
        user: { _id: user._id, id: user._id, name: user.name, email: user.email },
    };
}

async function logoutUser(userId) {

    const user = await User.findByIdAndUpdate(
        userId,
        {
            $inc: {
                tokenVersion: 1
            }
        },
        {
            new: true
        }
    );

    if (!user) {
        throw new Error("User not found");
    }

    return true;
}

async function getCurrentUser(userId) {
    const user = await User.findById(userId).select("-password");

    if (!user) {
        throw new Error("User not found");
    }

    return user;
}

module.exports = { registerUser, loginUser, getCurrentUser, logoutUser };