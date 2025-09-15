const express = require("express");
const { signup, login } = require("../controllers/authController");
const { signup, login, createAdmin } = require("../controllers/authController");
const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/create-admin", protect, adminOnly, createAdmin);
module.exports = router;
