const express = require("express");
const { getDashboardStats, addUser, listUsers, deleteUser } = require("../controllers/adminController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/stats", getDashboardStats);
router.post("/add-user", addUser);
router.get("/users", listUsers);
router.delete("/users/:id",deleteUser);


module.exports = router;
