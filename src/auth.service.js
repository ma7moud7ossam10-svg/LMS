const jwt = require("jsonwebtoken");
const User = require("./models/User");

function requireJwtSecret() {
    if (!process.env.JWT_SECRET) {
        const error = new Error("Authentication is not configured");
        error.status = 500;
        throw error;
    }
    return process.env.JWT_SECRET;
}

async function register({ name, email, password }) {
    if (!name || !name.trim()) {
        const error = new Error("Name is required");
        error.status = 400;
        throw error;
    }
    if (!email || !email.trim()) {
        const error = new Error("Email is required");
        error.status = 400;
        throw error;
    }
    if (typeof password !== "string" || password.length < 8) {
        const error = new Error("Password must be at least 8 characters");
        error.status = 400;
        throw error;
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
        const error = new Error("Email is already registered");
        error.status = 409;
        throw error;
    }

    return User.create({
        name: name.trim(),
        email: email.trim(),
        password,
        role: "student"
    });
}

async function login(email, password) {
    if (!email || !password) {
        const error = new Error("Email and password are required");
        error.status = 400;
        throw error;
    }

    const user = await User.findOne({
        email: email.toLowerCase().trim()
    }).select("+password");

    if (!user || !user.isActive || !user.comparePassword(password)) {
        const error = new Error("Invalid email or password");
        error.status = 401;
        throw error;
    }

    const secret = requireJwtSecret();
    const token = jwt.sign(
        { role: user.role },
        secret,
        { subject: user._id.toString(), expiresIn: "1d" }
    );

    return { user, token };
}

module.exports = { register, login, requireJwtSecret };
