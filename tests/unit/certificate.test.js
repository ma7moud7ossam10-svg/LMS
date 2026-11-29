const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Certificate = require("../../src/models/Certificate");

test("certificate model requires student, course, and code", async () => {
    const certificate = new Certificate({});
    const error = await certificate.validate().catch((validationError) => validationError);

    assert.ok(error.errors.student);
    assert.ok(error.errors.course);
    assert.ok(error.errors.code);
});

test("certificate model stores a unique code and ObjectIds", () => {
    const student = new mongoose.Types.ObjectId();
    const course = new mongoose.Types.ObjectId();
    const certificate = new Certificate({
        student,
        course,
        code: "LMS-TESTCODE123"
    });

    assert.equal(certificate.student.toString(), student.toString());
    assert.equal(certificate.course.toString(), course.toString());
    assert.equal(certificate.code, "LMS-TESTCODE123");
    assert.ok(certificate.issuedAt instanceof Date);
});
