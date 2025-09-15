const pool = require("../db");

// Ratings for owner's store
exports.getRatings = async (req, res) => {
  try {
    const ownerId = req.params.id;

    const [store] = await pool.query("SELECT id FROM stores WHERE owner_id = ?", [ownerId]);
    if (!store.length) return res.json([]);

    const storeId = store[0].id;

    const [ratings] = await pool.query(`
      SELECT r.user_id AS userId, u.name AS userName, r.rating
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      WHERE r.store_id = ?
    `, [storeId]);

    res.json(ratings);
  } catch (err) {
    res.status(500).json({ message: "Error fetching ratings", error: err.message });
  }
};

// Store average rating
exports.getStoreStats = async (req, res) => {
  try {
    const ownerId = req.params.id;
    const [store] = await pool.query("SELECT id FROM stores WHERE owner_id = ?", [ownerId]);
    if (!store.length) return res.json({ avgRating: 0 });

    const storeId = store[0].id;

    const [[avg]] = await pool.query(
      "SELECT IFNULL(AVG(rating),0) AS avgRating FROM ratings WHERE store_id = ?",
      [storeId]
    );

    res.json({ avgRating: avg.avgRating });
  } catch (err) {
    res.status(500).json({ message: "Error fetching store stats", error: err.message });
  }
};
