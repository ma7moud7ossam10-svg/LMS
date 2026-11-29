const test = require("node:test");
const assert = require("node:assert/strict");
const User = require("../../src/models/User");
const crypto = require("crypto");

test("user password comparison accepts the correct password", () => {
    const salt = "00112233445566778899aabbccddeeff";
    const hash = crypto.pbkdf2Sync(
        "password123",
        salt,
        100000,
        64,
        "sha512"
    ).toString("hex");

    const user = new User({
        name: "Auth Test",
        email: "auth-test@example.com",
        password: `${salt}:${hash}`,
        role: "student"
    });

    assert.equal(user.comparePassword("password123"), true);
    assert.equal(user.comparePassword("wrong-password"), false);
});
