const pool = require("../db");

// Dashboard stats
exports.getDashboardStats = async (req, res) => {
  try {
    const [[users]] = await pool.query("SELECT COUNT(*) as totalUsers FROM users");
    const [[stores]] = await pool.query("SELECT COUNT(*) as totalStores FROM stores");
    const [[ratings]] = await pool.query("SELECT COUNT(*) as totalRatings FROM ratings");

    res.json({
      totalUsers: users.totalUsers,
      totalStores: stores.totalStores,
      totalRatings: ratings.totalRatings
    });
  } catch (err) {
    res.status(500).json({ message: "Error fetching stats", error: err.message });
  }
};

// List users
exports.listUsers = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT id, name, email, address, role FROM users");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Error fetching users", error: err.message });
  }
};

// Add user
exports.addUser = async (req, res) => {
  try {
    const { name, email, address, password, role } = req.body;
    await pool.query(
      "INSERT INTO users (name, email, address, password, role) VALUES (?, ?, ?, ?, ?)",
      [name, email, address, password, role]
    );
    res.json({ message: "User added successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error adding user", error: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM users WHERE id = ?", [id]);
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting user", error: err.message });
  }
};
