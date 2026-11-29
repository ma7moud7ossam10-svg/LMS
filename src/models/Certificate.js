const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Certificate student is required"]
        },
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: [true, "Certificate course is required"]
        },
        code: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },
        issuedAt: {
            type: Date,
            default: Date.now
        }
    },
    { timestamps: true }
);

certificateSchema.index({ student: 1, course: 1 }, { unique: true });

certificateSchema.set("toJSON", {
    transform: (_document, returnedObject) => {
        delete returnedObject.__v;
        return returnedObject;
    }
});

module.exports = mongoose.model("Certificate", certificateSchema);
