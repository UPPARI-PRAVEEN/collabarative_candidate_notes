import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import io from "socket.io-client";
import axios from "axios";
import { useAuth } from "../state/AuthContext";
import { toast } from "react-hot-toast";

const CandidateNotes = () => {
  const { id } = useParams();
  const { user, token } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [users, setUsers] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { message } = location.state || {};

  useEffect(() => {
    if (!token) return;

    socketRef.current = io("http://localhost:5000", { auth: { token } });
    const socket = socketRef.current;
    socket.emit("joinRoom", { candidateId: id });

    socket.on("newMessage", (msg) => {
      setMessages((prev) => [...prev, msg]);
      if (msg.text.includes(`@${user}`)) {
        toast.success(`You were mentioned in a note by ${msg.sender}`);
      }
    });

    fetchMessages();
    fetchUsers();

    return () => {
      socket.emit("leaveRoom", { candidateId: id });
      socket.disconnect();
    };
  }, [id, token]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/notes/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessages(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSend = () => {
    if (!input.trim()) return;
    const taggedUsers = extractTaggedUsers(input);

    socketRef.current.emit("sendMessage", {
      candidateId: id,
      text: input,
      sender: user,
      taggedUsers,
    });

    setInput("");
    setShowSuggestions(false);
  };

  const extractTaggedUsers = (text) => {
    const regex = /@(\w+)/g;
    let match;
    const tagged = [];
    while ((match = regex.exec(text)) !== null) tagged.push(match[1]);
    return tagged;
  };
//Here the function for @Mention to find user
  const handleInputChange = (e) => {
    const value = e.target.value;
    setInput(value);

    const match = value.match(/@(\w*)$/);
    if (match) {
      const query = match[1].toLowerCase();
      const filtered = users.filter((u) =>
        u.name.toLowerCase().startsWith(query)
      );
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else setShowSuggestions(false);
  };

  const selectSuggestion = (username) => {
    const newText = input.replace(/@\w*$/, `@${username} `);
    setInput(newText);
    setShowSuggestions(false);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Candidate Notes</h1>
        <button
          onClick={() => navigate("/dashboard")}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold"
        >
          X
        </button>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, index) => {
          const isHighlighted = (msg.message || msg?.text) === message;
          return (
            <div
              key={index}
              className={`p-3 max-w-lg rounded-xl break-words
                ${msg.sender === user ? "bg-blue-100 self-end ml-auto" : "bg-white border"}
                ${isHighlighted ? "ring-2 ring-yellow-400 animate-pulse" : ""}
              `}
            >
              <strong className="block text-gray-700">{msg.sender}</strong>
              <p className="text-gray-800">{msg.message || msg?.text}</p>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t">
        <div className="relative">
          <input
            type="text"
            placeholder="Write a note... use @ to tag"
            value={input}
            onChange={handleInputChange}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          {showSuggestions && (
            <ul className="absolute bottom-14 left-0 bg-white shadow-lg rounded-lg w-60 z-50 max-h-40 overflow-y-auto">
              {suggestions.map((s) => (
                <li
                  key={s._id}
                  className="p-2 hover:bg-gray-100 cursor-pointer"
                  onClick={() => selectSuggestion(s.name)}
                >
                  @{s.name}
                </li>
              ))}
            </ul>
          )}
        </div>
       <button onClick={handleSend} className="mt-3 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700" > Send </button>
      </div>
    </div>
  );
};

export default CandidateNotes;
