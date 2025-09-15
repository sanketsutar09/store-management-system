const pool = require("../db");

// Update password
exports.updatePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword, userId } = req.body;
    const [[user]] = await pool.query("SELECT * FROM users WHERE id = ?", [userId]);

    if (!user) return res.status(400).json({ message: "User not found" });
    if (user.password !== oldPassword) return res.status(400).json({ message: "Old password incorrect" });

    await pool.query("UPDATE users SET password = ? WHERE id = ?", [newPassword, userId]);
    res.json({ message: "Password updated successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error updating password", error: err.message });
  }
};

// controllers/userController.js
exports.getUserProfile = async (req, res) => {
  try {
    const { id } = req.params;

    // Get user info
    const [userRows] = await pool.query(
      "SELECT id, name, email, address FROM users WHERE id = ?",
      [id]
    );
    if (userRows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    const user = userRows[0];

    // Get stores uploaded by this user
    const [storeRows] = await pool.query(
      "SELECT id, name, address FROM stores WHERE owner_id = ?",
      [id]
    );

    // Get ratings for each store with who rated
    for (let store of storeRows) {
      const [ratings] = await pool.query(
        `SELECT r.rating, u.name AS ratedByName, u.email AS ratedByEmail
         FROM ratings r
         JOIN users u ON r.user_id = u.id
         WHERE r.store_id = ?`,
        [store.id]
      );
      store.ratings = ratings; // attach ratings to each store
    }

    res.json({ ...user, stores: storeRows });
  } catch (err) {
    console.error("Get user profile error:", err);
    res.status(500).json({ message: "Error fetching user profile", error: err.message });
  }
};

// Get full user profile by email
exports.getUserProfileByEmail = async (req, res) => {
  try {
    const { email } = req.params;

    // Get user info
    const [userRows] = await pool.query(
      "SELECT id, name, email, address, role FROM users WHERE email = ?",
      [email]
    );
    if (userRows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    const user = userRows[0];

    // Get stores uploaded by this user
    const [storeRows] = await pool.query(
      "SELECT id, name, address FROM stores WHERE owner_id = ?",
      [user.id]
    );

    // Get ratings for each store
    for (let store of storeRows) {
      const [ratings] = await pool.query(
        `SELECT r.rating, u.name AS ratedByName, u.email AS ratedByEmail
         FROM ratings r
         JOIN users u ON r.user_id = u.id
         WHERE r.store_id = ?`,
        [store.id]
      );
      store.ratings = ratings;
    }

    res.json({ ...user, stores: storeRows });
  } catch (err) {
    console.error("Get user profile by email error:", err);
    res.status(500).json({ message: "Error fetching user profile", error: err.message });
  }
};


// Get single user by email
exports.getUserByEmail = async (req, res) => {
  try {
    const { email } = req.params;
    const [rows] = await pool.query(
      "SELECT id, name, email, address, role FROM users WHERE email = ?",
      [email]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: "Error fetching user", error: err.message });
  }
};



