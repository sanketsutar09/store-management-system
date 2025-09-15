import React, { useState, useEffect } from "react";
import API from "../api";

function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    address: "",
    password: "",
    role: "user",
  });

  // filters
  const [userSearch, setUserSearch] = useState("");
  const [userRole, setUserRole] = useState("all");
  const [storeSearch, setStoreSearch] = useState("");

  const [showAddUser, setShowAddUser] = useState(false);

  useEffect(() => {
    fetchStats();
    fetchUsers();
    fetchStores();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await API.get("/admin/stats");
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await API.get("/admin/users");
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStores = async () => {
    try {
      const res = await API.get("/stores");
      setStores(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // inside AdminDashboard

const [errors, setErrors] = useState({}); // for form validation

const validateForm = () => {
  const newErrors = {};
  if (!newUser.name.trim()) newErrors.name = "Name is required";
  if (!newUser.email.trim()) newErrors.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newUser.email))
    newErrors.email = "Invalid email format";
  if (!newUser.address.trim()) newErrors.address = "Address is required";
  if (!newUser.password.trim()) newErrors.password = "Password is required";
  else if (newUser.password.length < 6)
    newErrors.password = "Password must be at least 6 characters";
  return newErrors;
};

const handleAddUser = async () => {
  const formErrors = validateForm();
  if (Object.keys(formErrors).length > 0) {
    setErrors(formErrors);
    return; // stop submission
  }

  try {
    await API.post("/admin/add-user", newUser);
    fetchUsers();
    setNewUser({
      name: "",
      email: "",
      address: "",
      password: "",
      role: "user",
    });
    setErrors({});
    setShowAddUser(false);
  } catch (err) {
    console.error(err);
  }
};


  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await API.delete(`/admin/users/${id}`);
      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteStore = async (id) => {
    if (!window.confirm("Are you sure you want to delete this store?")) return;
    try {
      await API.delete(`/stores/${id}`, { params: { role: "admin" } });
      fetchStores();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    sessionStorage.clear();
    window.location.href = "/login";
  };

  // filtering users
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.address.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = userRole === "all" || u.role.toLowerCase() === userRole;
    return matchesSearch && matchesRole;
  });

  // filtering stores
  const filteredStores = stores.filter(
    (s) =>
      s.name.toLowerCase().includes(storeSearch.toLowerCase()) ||
      (s.ownerEmail?.toLowerCase().includes(storeSearch.toLowerCase())) ||
      s.address.toLowerCase().includes(storeSearch.toLowerCase())
  );

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <h2 className="text-3xl font-bold mb-6 flex justify-between items-center">
        Admin Dashboard
        <button
          onClick={handleLogout}
          className="bg-gradient-to-r from-red-500 to-red-700 text-white text-lg px-6 py-2 rounded-full shadow-lg 
             hover:from-red-600 hover:to-red-800 hover:scale-105 transition-all duration-300 
             flex items-center gap-2"
        >
          🔒 Logout
        </button>
      </h2>

      {/* Stats Section */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
        <div className="p-6 bg-blue-200 border rounded-xl shadow text-center hover:scale-105 transition">
          <h3 className="text-lg font-semibold">Total Users</h3>
          <p className="text-3xl font-bold">{stats.totalUsers}</p>
        </div>
        <div className="p-6 bg-green-200 border rounded-xl shadow text-center hover:scale-105 transition">
          <h3 className="text-lg font-semibold">Total Stores</h3>
          <p className="text-3xl font-bold">{stats.totalStores}</p>
        </div>
        <div className="p-6 bg-yellow-200 border rounded-xl shadow text-center hover:scale-105 transition">
          <h3 className="text-lg font-semibold">Total Ratings</h3>
          <p className="text-3xl font-bold">{stats.totalRatings}</p>
        </div>
      </div>

      {/* Add User Button */}
      <div className="flex justify-end mb-6">
        <button
          onClick={() => setShowAddUser(true)}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg shadow hover:bg-blue-700 transition"
        >
          + Add User
        </button>
      </div>

      {/* User Management */}
      <div className="border p-6 rounded-xl shadow mb-6 bg-white">
        <h3 className="font-bold mb-4 text-xl">Users</h3>

        {/* Filters for users */}
        <div className="flex flex-col sm:flex-row gap-4 mb-4">
          <input
            placeholder="Search by name, email, address..."
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            className="p-3 border rounded-lg flex-1"
          />
          <select
            value={userRole}
            onChange={(e) => setUserRole(e.target.value)}
            className="p-3 border rounded-lg"
          >
            <option value="all">All Roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
            <option value="owner">Owner</option>
          </select>
        </div>

        <table className="w-full border-collapse border rounded-lg overflow-hidden">
          <thead className="bg-gray-200">
            <tr>
              <th className="border p-3">Name</th>
              <th className="border p-3">Email</th>
              <th className="border p-3">Address</th>
              <th className="border p-3">Role</th>
              <th className="border p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u) => (
              <tr key={u.id} className="text-center hover:bg-gray-50">
                <td className="border p-3">{u.name}</td>
                <td className="border p-3">{u.email}</td>
                <td className="border p-3">{u.address}</td>
                <td className="border p-3 capitalize">{u.role}</td>
                <td className="border p-3">
                  <button
                    onClick={() => handleDeleteUser(u.id)}
                    className="bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700 transition"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan="5" className="text-gray-500 p-4">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Store Management */}
      <div className="border p-6 rounded-xl shadow bg-white">
        <h3 className="font-bold mb-4 text-xl">Stores</h3>

        {/* Filters for stores */}
        <input
          placeholder="Search by name, owner email, address..."
          value={storeSearch}
          onChange={(e) => setStoreSearch(e.target.value)}
          className="p-3 border rounded-lg mb-4 w-full"
        />

        <table className="w-full border-collapse border rounded-lg overflow-hidden">
          <thead className="bg-gray-200">
            <tr>
              <th className="border p-3">Name</th>
              <th className="border p-3">Address</th>
              <th className="border p-3">Owner Email</th>
              <th className="border p-3">Average Rating</th>
              <th className="border p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStores.map((s) => (
              <tr key={s.id} className="text-center hover:bg-gray-50">
                <td className="border p-3">{s.name}</td>
                <td className="border p-3">{s.address}</td>
                <td className="border p-3">{s.ownerEmail || "N/A"}</td>
                <td className="border p-3">
                  {Number(s.avgRating || 0).toFixed(1)}
                </td>
                <td className="border p-3">
                  <button
                    onClick={() => handleDeleteStore(s.id)}
                    className="bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700 transition"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {filteredStores.length === 0 && (
              <tr>
                <td colSpan="5" className="text-gray-500 p-4">
                  No stores found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add User Popup */}
      {/* Add User Popup */}
{showAddUser && (
  <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
    <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md relative">
      <button
        onClick={() => setShowAddUser(false)}
        className="absolute top-3 right-3 text-gray-600 hover:text-black"
      >
        ✖
      </button>
      <h3 className="text-xl font-bold mb-4">Add New User</h3>
      <div className="grid gap-3">
        {/* Name */}
        <div>
          <input
            placeholder="Name"
            value={newUser.name}
            onChange={(e) =>
              setNewUser({ ...newUser, name: e.target.value })
            }
            className="p-2 border rounded-lg w-full"
          />
          {errors.name && (
            <p className="text-red-500 text-sm mt-1">{errors.name}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <input
            placeholder="Email"
            value={newUser.email}
            onChange={(e) =>
              setNewUser({ ...newUser, email: e.target.value })
            }
            className="p-2 border rounded-lg w-full"
          />
          {errors.email && (
            <p className="text-red-500 text-sm mt-1">{errors.email}</p>
          )}
        </div>

        {/* Address */}
        <div>
          <input
            placeholder="Address"
            value={newUser.address}
            onChange={(e) =>
              setNewUser({ ...newUser, address: e.target.value })
            }
            className="p-2 border rounded-lg w-full"
          />
          {errors.address && (
            <p className="text-red-500 text-sm mt-1">{errors.address}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <input
            placeholder="Password"
            type="password"
            value={newUser.password}
            onChange={(e) =>
              setNewUser({ ...newUser, password: e.target.value })
            }
            className="p-2 border rounded-lg w-full"
          />
          {errors.password && (
            <p className="text-red-500 text-sm mt-1">{errors.password}</p>
          )}
        </div>

        {/* Role */}
        <select
          value={newUser.role}
          onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
          className="p-2 border rounded-lg w-full"
        >
          <option value="user">User</option>
          <option value="admin">Admin</option>
          <option value="owner">Owner</option>
        </select>

        {/* Submit */}
        <button
          onClick={handleAddUser}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Add User
        </button>
      </div>
    </div>
  </div>
)}

    </div>
  );
}

export default AdminDashboard;
