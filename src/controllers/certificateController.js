const mongoose = require("mongoose");
const Certificate = require("../models/Certificate");
const certificateService = require("../certificate.service");

function sendError(next, status, message) {
    const error = new Error(message);
    error.status = status;
    next(error);
}

exports.issueCertificate = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.courseId)) {
            return sendError(next, 400, "Invalid course ID");
        }
        if (req.user.role !== "student") {
            return sendError(next, 403, "Only students can receive certificates");
        }

        const result = await certificateService.issueCertificate(
            req.user.id,
            req.params.courseId
        );
        res.status(201).json({
            success: true,
            message: "Certificate issued",
            data: result.certificate
        });
    } catch (error) {
        next(error);
    }
};

exports.getMyCertificates = async (req, res, next) => {
    try {
        const certificates = await Certificate.find({ student: req.user.id })
            .populate("course", "title slug")
            .sort({ issuedAt: -1 });
        res.json({ success: true, data: certificates });
    } catch (error) {
        next(error);
    }
};

exports.getCertificate = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return sendError(next, 400, "Invalid certificate ID");
        }
        const filter = { _id: req.params.id };
        if (req.user.role !== "admin") filter.student = req.user.id;

        const certificate = await Certificate.findOne(filter)
            .populate("student", "name email")
            .populate("course", "title slug");
        if (!certificate) return sendError(next, 404, "Certificate not found");
        res.json({ success: true, data: certificate });
    } catch (error) {
        next(error);
    }
};

exports.verifyCertificate = async (req, res, next) => {
    try {
        const code = String(req.params.code || "").trim().toUpperCase();
        if (!code) return sendError(next, 400, "Certificate code is required");
        const certificate = await Certificate.findOne({ code })
            .populate("student", "name")
            .populate("course", "title");
        if (!certificate) return sendError(next, 404, "Certificate not found");
        res.json({
            success: true,
            data: {
                valid: true,
                code: certificate.code,
                student: certificate.student?.name,
                course: certificate.course?.title,
                issuedAt: certificate.issuedAt
            }
        });
    } catch (error) {
        next(error);
    }
};

exports.downloadCertificate = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return sendError(next, 400, "Invalid certificate ID");
        }
        const filter = { _id: req.params.id };
        if (req.user.role !== "admin") filter.student = req.user.id;

        const certificate = await Certificate.findOne(filter)
            .populate("student", "name email")
            .populate("course", "title slug");
        if (!certificate) return sendError(next, 404, "Certificate not found");

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            `attachment; filename="certificate-${certificate.code}.pdf"`
        );
        certificateService.generateCertificatePdf(certificate).pipe(res);
    } catch (error) {
        next(error);
    }
};
