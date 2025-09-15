import React, { useState, useEffect } from "react";
import API from "../api";

function UserDashboard() {
  const userId = sessionStorage.getItem("userId");
  const userEmail = sessionStorage.getItem("email");

  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState("");
  const [profileVisible, setProfileVisible] = useState(false);
  const [user, setUser] = useState({});
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [newStore, setNewStore] = useState({ name: "", address: "" });
  const [storeMessage, setStoreMessage] = useState("");
  const [editingStore, setEditingStore] = useState(null);
  const [uploadStoreVisible, setUploadStoreVisible] = useState(false);

  useEffect(() => {
    fetchStores();
    fetchUserProfile();
  }, []);

  const fetchStores = async () => {
    try {
      const res = await API.get("/stores", { params: { userId } });
      setStores(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUserProfile = async () => {
    try {
      const res = await API.get(`/users/profile/${userEmail}`);
      setUser(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRating = async (storeId, rating) => {
    try {
      await API.post("/stores/rate", { storeId, rating, userId });
      fetchStores();
    } catch (err) {
      console.error(err);
    }
  };

  const handlePasswordUpdate = async () => {
    try {
      await API.put("/users/password", { oldPassword, newPassword, userId });
      setPasswordMessage("✅ Password updated successfully");
      setOldPassword("");
      setNewPassword("");
    } catch (err) {
      setPasswordMessage(err.response?.data?.message || "❌ Error updating password");
    }
  };

  const handleAddStore = async (e) => {
    e.preventDefault();
    try {
      await API.post("/stores/add", { ...newStore, ownerId: userId, ownerEmail: userEmail });
      setNewStore({ name: "", address: "" });
      setStoreMessage("✅ Store added successfully!");
      fetchStores();
      setTimeout(() => setStoreMessage(""), 3000);
      setUploadStoreVisible(false); // close modal
    } catch (err) {
      setStoreMessage(err.response?.data?.message || "❌ Error adding store");
    }
  };

  const handleLogout = () => {
    sessionStorage.clear();
    window.location.href = "/login";
  };

  const filteredStores = stores.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.address.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 p-6">
      {/* Header */}
      <header className="flex justify-between items-center mb-10">
        <h2 className="text-4xl font-extrabold text-gray-800 tracking-tight">
          🚀 User Dashboard
        </h2>
        <div className="flex gap-3">
          <button
            onClick={() => setUploadStoreVisible(true)}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow-md transition"
          >
            ➕ Upload Store
          </button>
          <button
            onClick={() => setProfileVisible(true)}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-800 text-white rounded-lg shadow-md transition"
          >
            👤 My Profile
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-md transition"
          >
            🚪 Logout
          </button>
        </div>
      </header>

      {/* Search */}
      <div className="mb-8">
        <input
          type="text"
          placeholder="🔍 Search stores by name or address..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-blue-400"
        />
      </div>

      {/* Store Cards */}
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {filteredStores.map((store) => (
          <StoreCard key={store.id} store={store} handleRating={handleRating} />
        ))}
      </div>

      {/* Profile Modal */}
      {profileVisible && (
        <Modal onClose={() => setProfileVisible(false)} title="My Profile">
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Address:</strong> {user.address}</p>

          {/* My Stores */}
          <div className="mt-6">
            <h4 className="text-lg font-semibold mb-2">🏪 My Stores</h4>
            {(!user.stores || user.stores.length === 0) && (
              <p className="text-gray-500">No stores uploaded yet.</p>
            )}
            {user.stores?.map((s) => (
              <div key={s.id} className="border p-3 mb-3 rounded-lg shadow-sm bg-gray-50">
                <p className="font-medium">{s.name} - {s.address}</p>
                <div className="mt-2">
                  <p className="text-sm font-semibold">Ratings:</p>
                  {s.ratings.length === 0 ? (
                    <p className="text-gray-500 text-sm">No ratings yet.</p>
                  ) : (
                    s.ratings.map((r, idx) => (
                      <p key={idx} className="text-sm text-gray-700">
                        ⭐ {r.rating} by {r.ratedByName} ({r.ratedByEmail})
                      </p>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Change Password */}
          <div className="mt-6">
            <h4 className="text-lg font-semibold mb-2">🔑 Change Password</h4>
            <div className="flex flex-col gap-2">
              <input
                type="password"
                placeholder="Old Password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="p-2 border rounded"
              />
              <input
                type="password"
                placeholder="New Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="p-2 border rounded"
              />
              <button
                onClick={handlePasswordUpdate}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded shadow transition"
              >
                Update Password
              </button>
              {passwordMessage && <p className="text-sm text-green-600">{passwordMessage}</p>}
            </div>
          </div>
        </Modal>
      )}

      {/* Upload Store Modal */}
      {uploadStoreVisible && (
        <Modal onClose={() => setUploadStoreVisible(false)} title="➕ Upload New Store">
          <form onSubmit={handleAddStore} className="grid gap-4">
            <input
              type="text"
              placeholder="Store Name"
              value={newStore.name}
              onChange={(e) => setNewStore({ ...newStore, name: e.target.value })}
              className="p-3 border rounded-lg focus:ring focus:ring-green-300"
              required
            />
            <input
              type="text"
              placeholder="Address"
              value={newStore.address}
              onChange={(e) => setNewStore({ ...newStore, address: e.target.value })}
              className="p-3 border rounded-lg focus:ring focus:ring-green-300"
              required
            />
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg shadow transition"
            >
              Upload Store
            </button>
            {storeMessage && <p className="text-green-600">{storeMessage}</p>}
          </form>
        </Modal>
      )}
    </div>
  );
}

/* StoreCard - rating popup stays professional */
function StoreCard({ store, handleRating }) {
  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [selectedRating, setSelectedRating] = useState("");

  const submitRating = () => {
    if (selectedRating >= 1 && selectedRating <= 5) {
      handleRating(store.id, selectedRating);
      setRatingModalOpen(false);
      setSelectedRating("");
    } else {
      alert("Please select a rating between 1 and 5");
    }
  };

  return (
    <div className="bg-white p-5 rounded-2xl shadow-md hover:shadow-xl transition transform hover:-translate-y-1">
      <h3 className="text-lg font-bold text-gray-800">{store.name}</h3>
      <p className="text-gray-600">{store.address}</p>
      <p className="mt-2 text-sm text-gray-500">
        ⭐ Avg Rating: {Number(store.avgRating || 0).toFixed(1)}
      </p>
      <p className="text-sm text-gray-500">📝 Your Rating: {store.userRating || "Not rated"}</p>

      <button
        onClick={() => setRatingModalOpen(true)}
        className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow transition"
      >
        ⭐ Give Rating
      </button>

      {ratingModalOpen && (
        <Modal onClose={() => setRatingModalOpen(false)} title={`Rate ${store.name}`}>
          <div className="flex flex-col gap-4 items-center">
            <p className="font-medium text-gray-700">Select your rating:</p>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((r) => (
                <label key={r} className="cursor-pointer text-3xl">
                  <input
                    type="radio"
                    value={r}
                    checked={selectedRating === r}
                    onChange={() => setSelectedRating(r)}
                    className="hidden"
                  />
                  <span className={`${selectedRating >= r ? "text-yellow-500" : "text-gray-300"}`}>
                    ★
                  </span>
                </label>
              ))}
            </div>
            <button
              onClick={submitRating}
              className="bg-green-600 hover:bg-green-700 text-white py-2 px-6 rounded-lg shadow transition"
            >
              Submit
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
/* Reusable Modal - Professional Style */
function Modal({ children, onClose, title }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* overlay */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      {/* modal content */}
      <div className="relative bg-white rounded-3xl shadow-2xl w-[90%] max-w-md p-6 animate-scaleIn">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-red-500 text-2xl font-bold"
        >
          ×
        </button>

        {/* Title */}
        {title && (
          <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">
            {title}
          </h3>
        )}

        {/* Children */}
        {children}
      </div>

      {/* Animation styles */}
      <style jsx>{`
        .animate-scaleIn {
          animation: scaleIn 0.25s ease-out forwards;
        }
        @keyframes scaleIn {
          0% {
            transform: scale(0.8);
            opacity: 0;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
export default UserDashboard;
