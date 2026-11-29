const crypto = require("crypto");
const PDFDocument = require("pdfkit");
const Certificate = require("./models/Certificate");
const Enrollment = require("./models/Enrollment");
const Section = require("./models/Section");
const Lesson = require("./models/Lesson");
const Progress = require("./models/Progress");
const Course = require("./models/Course");
const User = require("./models/User");

function createCertificateCode() {
    return `LMS-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
}

async function getEligibility(studentId, courseId) {
    const [student, course, enrollment] = await Promise.all([
        User.findById(studentId).select("name role isActive"),
        Course.findById(courseId).select("title instructor status isActive"),
        Enrollment.exists({ student: studentId, course: courseId, status: "active" })
    ]);

    if (!student || !student.isActive || student.role !== "student") {
        const error = new Error("Valid active student not found");
        error.status = 404;
        throw error;
    }
    if (!course || !course.isActive || course.status !== "published") {
        const error = new Error("Active published course not found");
        error.status = 404;
        throw error;
    }
    if (!enrollment) {
        const error = new Error("An active course enrollment is required");
        error.status = 403;
        throw error;
    }

    const sections = await Section.find({ course: courseId, isActive: true }).select("_id");
    const sectionIds = sections.map((section) => section._id);
    const lessons = await Lesson.find({
        section: { $in: sectionIds },
        isActive: true
    }).select("_id");
    const lessonIds = lessons.map((lesson) => lesson._id);

    const completedLessons = lessonIds.length === 0
        ? 0
        : await Progress.countDocuments({
            student: studentId,
            course: courseId,
            lesson: { $in: lessonIds },
            completed: true
        });
    const completionPercent = lessonIds.length === 0
        ? 0
        : Math.round((completedLessons / lessonIds.length) * 100);

    return {
        eligible: lessonIds.length > 0 && completedLessons === lessonIds.length,
        student,
        course,
        totalLessons: lessonIds.length,
        completedLessons,
        completionPercent
    };
}

async function issueCertificate(studentId, courseId) {
    const eligibility = await getEligibility(studentId, courseId);
    if (!eligibility.eligible) {
        const error = new Error("Certificate requires 100% lesson completion");
        error.status = 409;
        throw error;
    }

    let certificate = await Certificate.findOne({
        student: studentId,
        course: courseId
    });
    if (!certificate) {
        try {
            certificate = await Certificate.create({
                student: studentId,
                course: courseId,
                code: createCertificateCode()
            });
        } catch (error) {
            if (error.code === 11000) {
                certificate = await Certificate.findOne({
                    student: studentId,
                    course: courseId
                });
            } else {
                throw error;
            }
        }
    }
    await certificate.populate([
        { path: "student", select: "name email" },
        { path: "course", select: "title slug" }
    ]);
    return { certificate, eligibility };
}

function generateCertificatePdf(certificate) {
    const document = new PDFDocument({ size: "A4", layout: "landscape", margin: 50 });
    document.rect(20, 20, 841, 595).stroke();
    document.fontSize(16).text("CERTIFICATE OF COMPLETION", 0, 100, {
        align: "center"
    });
    document.moveDown();
    document.fontSize(12).text("This certificate is awarded to", { align: "center" });
    document.moveDown();
    document.fontSize(30).text(certificate.student.name, { align: "center" });
    document.moveDown();
    document.fontSize(12).text("for successfully completing", { align: "center" });
    document.moveDown();
    document.fontSize(22).text(certificate.course.title, { align: "center" });
    document.moveDown(2);
    document.fontSize(12).text(`Certificate Code: ${certificate.code}`, { align: "center" });
    document.text(`Issued: ${certificate.issuedAt.toLocaleDateString()}`, { align: "center" });
    document.end();
    return document;
}

module.exports = {
    getEligibility,
    issueCertificate,
    generateCertificatePdf
};
