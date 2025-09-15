const express = require("express");
const router = express.Router();
const { getRatings, getStoreStats } = require("../controllers/ownerController");

router.get("/:id/ratings", getRatings);
router.get("/:id/store", getStoreStats);

module.exports = router;
