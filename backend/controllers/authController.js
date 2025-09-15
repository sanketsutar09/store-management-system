const pool = require("../db");

// Signup
exports.signup = async (req, res) => {
  try {
    const { name, email, address, password, role } = req.body;
    const allowedRoles = ["user", "owner"];
    const userRole = allowedRoles.includes(role) ? role : "user";

    await pool.query(
      "INSERT INTO users (name, email, address, password, role) VALUES (?, ?, ?, ?, ?)",
      [name, email, address, password, userRole]
    );
    res.json({ message: "User registered successfully!" });
  } catch (err) {
    res.status(500).json({ message: "Signup failed", error: err.message });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);

    if (rows.length === 0) return res.status(400).json({ message: "User not found" });

    const user = rows[0];
    if (password !== user.password) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    res.json({
      message: "Login successful",
      id: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
    });
  } catch (err) {
    res.status(500).json({ message: "Login failed", error: err.message });
  }
};

// Create Admin (only existing admin can do this)
exports.createAdmin = async (req, res) => {
  try {
    const { name, email, address, password } = req.body;

    // Check if logged-in user is admin (middleware will handle this too)
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden: Admins only" });
    }

    // Insert new admin
    await pool.query(
      "INSERT INTO users (name, email, address, password, role) VALUES (?, ?, ?, ?, ?)",
      [name, email, address, password, "admin"]
    );

    res.json({ message: "✅ Admin created successfully!" });
  } catch (err) {
    res.status(500).json({ message: "Admin creation failed", error: err.message });
  }
};

