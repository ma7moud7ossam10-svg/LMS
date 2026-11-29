const express = require("express");
const router = express.Router();
const certificateController = require("../controllers/certificateController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/verify/:code", certificateController.verifyCertificate);
router.post("/issue/:courseId", authMiddleware, certificateController.issueCertificate);
router.get("/me", authMiddleware, certificateController.getMyCertificates);
router.get("/:id/download", authMiddleware, certificateController.downloadCertificate);
router.get("/:id", authMiddleware, certificateController.getCertificate);

module.exports = router;
