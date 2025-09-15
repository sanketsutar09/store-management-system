const pool = require("../db");

// Get all stores with avg rating and current user's rating
exports.listStores = async (req, res) => {
  try {
    const userId = req.query.userId; // from frontend

    const [stores] = await pool.query(`
      SELECT s.id, s.name, s.address,
             u.email AS ownerEmail,
             IFNULL(AVG(r.rating), 0) AS avgRating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      LEFT JOIN users u ON s.owner_id = u.id
      GROUP BY s.id, u.email
    `);

    const [userRatings] = await pool.query(
      "SELECT store_id, rating FROM ratings WHERE user_id = ?",
      [userId]
    );

    const userRatingMap = {};
    userRatings.forEach((r) => {
      userRatingMap[r.store_id] = r.rating;
    });

    const storesWithUserRating = stores.map((store) => ({
      ...store,
      userRating: userRatingMap[store.id] || null,
    }));

    res.json(storesWithUserRating);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching stores", error: err.message });
  }
};

// Add a new store
exports.addStore = async (req, res) => {
  try {
    const { name, address, ownerId } = req.body;
    await pool.query(
      "INSERT INTO stores (name, address, owner_id) VALUES (?, ?, ?)",
      [name, address, ownerId]
    );
    res.json({ message: "Store added successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error adding store", error: err.message });
  }
};

// Submit or update rating
exports.submitRating = async (req, res) => {
  try {
    const { storeId, rating, userId } = req.body;

    const [rows] = await pool.query(
      "SELECT * FROM ratings WHERE user_id = ? AND store_id = ?",
      [userId, storeId]
    );

    if (rows.length > 0) {
      await pool.query(
        "UPDATE ratings SET rating = ? WHERE user_id = ? AND store_id = ?",
        [rating, userId, storeId]
      );
      return res.json({ message: "Rating updated successfully" });
    } else {
      await pool.query(
        "INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)",
        [userId, storeId, rating]
      );
      return res.json({ message: "Rating submitted successfully" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error submitting rating", error: err.message });
  }
};

// Update a store (only owner can update)
exports.updateStore = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, address, ownerId } = req.body;

    // Verify ownership
    const [store] = await pool.query(
      "SELECT * FROM stores WHERE id = ? AND owner_id = ?",
      [id, ownerId]
    );

    if (store.length === 0) {
      return res.status(403).json({ message: "Not authorized to update this store" });
    }

    await pool.query("UPDATE stores SET name = ?, address = ? WHERE id = ?", [
      name,
      address,
      id,
    ]);

    res.json({ message: "Store updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating store", error: err.message });
  }
};

exports.deleteStore = async (req, res) => {
  try {
    const { id } = req.params;
    const { ownerId, role } = req.query; // ✅ read from query params

    if (role === "admin") {
      await pool.query("DELETE FROM ratings WHERE store_id = ?", [id]);
      await pool.query("DELETE FROM stores WHERE id = ?", [id]);
      return res.json({ message: "Store deleted successfully by admin" });
    }

    const [store] = await pool.query(
      "SELECT * FROM stores WHERE id = ? AND owner_id = ?",
      [id, ownerId]
    );

    if (store.length === 0) {
      return res.status(403).json({ message: "Not authorized to delete this store" });
    }

    await pool.query("DELETE FROM ratings WHERE store_id = ?", [id]);
    await pool.query("DELETE FROM stores WHERE id = ?", [id]);

    res.json({ message: "Store deleted successfully by owner" });
  } catch (err) {
    console.error("Delete store error:", err);
    res.status(500).json({ message: "Error deleting store", error: err.message });
  }
};
