import React, { useEffect, useState } from "react";
import { useAuth } from "../state/AuthContext";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  UserPlus,
  LogOut,
  Bell,
  Users,
  ClipboardList,
} from "lucide-react"; // for icons

const Dashboard = () => {
  const { user, token } = useAuth();
  const [candidates, setCandidates] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      fetchCandidates();
      fetchNotifications();
    }
  }, [token]);

  const fetchCandidates = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/candidates", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCandidates(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/notifications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const addCandidate = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        "http://localhost:5000/api/candidates",
        { name, email },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCandidates([...candidates, res.data]);
      setName("");
      setEmail("");
    } catch (err) {
      console.error(err);
    }
  };

  const openCandidateNotes = (id) => {
    navigate(`/candidates/${id}`, {
      state: { candidateId: id },
    });
  };

  const logout = () => {
    localStorage.removeItem("cnmvp_token");
    localStorage.removeItem("cnmvp_user");
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-lg flex flex-col justify-between">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-10">
            Welcome Dashboard
          </h2>

          <nav className="space-y-4">
            <button
              onClick={logout}
              className="flex items-center gap-2 w-full text-left px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition"
            >
              <LogOut size={18} /> Logout
            </button>
          </nav>
        </div>

        <div className="p-4 border-t text-gray-600 text-sm">
          Logged in as <span className="font-medium">{user}</span>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        {/* Topbar */}
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <div className="flex items-center gap-4">
            <button className="relative bg-white p-2 rounded-full shadow hover:bg-gray-100">
              <Bell className="w-5 h-5 text-gray-600" />
              {notifications.length > 0 && (
                <span className="absolute top-1 right-1 bg-red-500 text-white text-xs rounded-full px-1">
                  {notifications.length}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Stats Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-2xl shadow flex items-center gap-4">
            <Users className="w-10 h-10 text-blue-600" />
            <div>
              <p className="text-gray-500">Total Candidates</p>
              <h3 className="text-2xl font-bold">{candidates.length}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow flex items-center gap-4">
            <ClipboardList className="w-10 h-10 text-green-600" />
            <div>
              <p className="text-gray-500">Notifications</p>
              <h3 className="text-2xl font-bold">{notifications.length}</h3>
            </div>
          </div>
        </section>

        {/* Candidates */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-blue-600" />
            Manage Candidates
          </h2>

          <form
            onSubmit={addCandidate}
            className="flex flex-col md:flex-row gap-4 mb-6"
          >
            <input
              type="text"
              placeholder="Candidate Name"
              className="p-3 border rounded-lg flex-1 focus:ring-2 focus:ring-blue-500 outline-none"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <input
              type="email"
              placeholder="Candidate Email"
              className="p-3 border rounded-lg flex-1 focus:ring-2 focus:ring-blue-500 outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 rounded-lg hover:bg-blue-700 transition"
            >
              Add
            </button>
          </form>

          <div className="bg-white rounded-2xl shadow divide-y">
            {candidates.length === 0 ? (
              <p className="text-gray-500 p-6">No candidates yet</p>
            ) : (
              candidates.map((candidate) => (
                <div
                  key={candidate._id}
                  className="flex justify-between items-center p-4 hover:bg-gray-50 cursor-pointer"
                  onClick={() => openCandidateNotes(candidate._id)}
                >
                  <span className="font-medium">
                    {candidate.name} ({candidate.email})
                  </span>
                  <span className="text-blue-600 font-medium">View Notes →</span>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Notifications */}
        <section>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Bell className="w-5 h-5 text-yellow-500" /> Notifications
          </h2>
          <div className="bg-white rounded-2xl shadow divide-y">
            {notifications.length === 0 ? (
              <p className="text-gray-500 p-6">No notifications yet</p>
            ) : (
              notifications.map((note) => (
                <div
                  key={note._id}
                  className="p-4 hover:bg-gray-50 cursor-pointer"
                  onClick={() =>
                    navigate(`/candidates/${note.candidateId}`, {
                      state: {
                        candidateId: note.candidateId,
                        message: note.message,
                      },
                    })
                  }
                >
                  <strong>{note.candidateName}</strong>:{" "}
                  <span className="text-gray-600">{note.message}</span>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
