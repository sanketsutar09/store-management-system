const express = require("express");
const { updatePassword, getUserByEmail, getUserProfileByEmail } = require("../controllers/userController");

const router = express.Router();

router.put("/password", updatePassword);
router.get("/:email", getUserByEmail);
router.get("/profile/:email", getUserProfileByEmail); 

module.exports = router;
