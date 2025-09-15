const express = require("express");
const router = express.Router();
const storeController = require("../controllers/storeController");

// List all stores with ratings
router.get("/", storeController.listStores);

// Add new store
router.post("/add", storeController.addStore);

// Submit/update rating
router.post("/rate", storeController.submitRating);

// Update store (only owner)
router.put("/:id", storeController.updateStore);

// Delete store (only owner)
router.delete("/:id", storeController.deleteStore);

module.exports = router;
