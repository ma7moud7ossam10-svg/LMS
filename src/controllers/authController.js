const authService = require("../auth.service");

exports.register = async (req, res, next) => {
    try {
        const user = await authService.register(req.body);
        res.status(201).json({
            success: true,
            message: "Registration successful",
            data: user
        });
    } catch (error) {
        if (error.code === 11000) error.status = 409;
        if (error.name === "ValidationError") error.status = 400;
        next(error);
    }
};

exports.login = async (req, res, next) => {
    try {
        const { user, token } = await authService.login(
            req.body.email,
            req.body.password
        );
        res.json({
            success: true,
            message: "Login successful",
            token,
            data: user
        });
    } catch (error) {
        next(error);
    }
};

exports.getCurrentUser = (req, res) => {
    res.json({
        success: true,
        data: {
            id: req.user.id,
            role: req.user.role
        }
    });
};
