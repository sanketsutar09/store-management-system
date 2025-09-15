import React, { useState, useEffect } from "react";
import API from "../api";

function OwnerDashboard() {
  const userId = sessionStorage.getItem("userId");
  const [ratings, setRatings] = useState([]);
  const [storeStats, setStoreStats] = useState({});
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  useEffect(() => {
    fetchRatings();
    fetchStoreStats();
  }, []);

  const fetchRatings = async () => {
    try {
      const res = await API.get(`/owner/${userId}/ratings`);
      setRatings(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStoreStats = async () => {
    try {
      const res = await API.get(`/owner/${userId}/store`);
      setStoreStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePasswordUpdate = async () => {
    try {
      await API.put("/users/password", { oldPassword, newPassword, userId });
      setPasswordMessage("Password updated successfully");
    } catch (err) {
      setPasswordMessage(err.response?.data?.message || "Error updating password");
    }
  };

  const handleLogout = () => {
    sessionStorage.clear();
    window.location.href = "/login";
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl mb-4">Store Owner Dashboard</h2>

      <button
        onClick={handleLogout}
        className="bg-red-600 text-white px-3 py-1 mb-4"
      >
        Logout
      </button>

      {/* Password Update */}
      <div className="mb-4 p-4 border">
        <h3 className="font-bold mb-2">Update Password</h3>
        <input
          type="password"
          placeholder="Old Password"
          value={oldPassword}
          onChange={(e) => setOldPassword(e.target.value)}
          className="p-2 border mr-2"
        />
        <input
          type="password"
          placeholder="New Password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="p-2 border mr-2"
        />
        <button onClick={handlePasswordUpdate} className="bg-blue-600 text-white px-2 py-1">
          Update
        </button>
        {passwordMessage && <p>{passwordMessage}</p>}
      </div>

      {/* Store Stats */}
      <div className="border p-4 mb-4">
        <h3 className="font-bold">Average Store Rating: {storeStats.avgRating?.toFixed(1) || 0}</h3>
      </div>

      {/* User Ratings */}
      <div>
        <h3 className="font-bold mb-2">User Ratings for Your Store:</h3>
        {ratings.map((r) => (
          <div key={r.userId} className="border p-2 mb-2">
            <p>{r.userName} - {r.rating} stars</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default OwnerDashboard;
