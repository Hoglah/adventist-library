import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/auth/signup", {
        full_name: fullName,
        email,
        password,
        role,
      });
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.detail || "Registration failed");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12 p-6 border rounded-lg shadow-sm">
      <h1 className="text-2xl font-bold mb-4">Create Account</h1>
      {error && <div className="p-3 mb-4 bg-red-100 text-red-800 rounded">{error}</div>}
      <form onSubmit={handleSignup} className="space-y-4">
        <input
          type="text"
          placeholder="Full Name"
          required
          className="w-full p-2.5 border rounded"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
        <input
          type="email"
          placeholder="Email Address"
          required
          className="w-full p-2.5 border rounded"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          required
          className="w-full p-2.5 border rounded"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <select
          className="w-full p-2.5 border rounded"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="user">Reader (Browse &amp; Download Books)</option>
          <option value="contributor">Contributor (Submit Books for Review)</option>
        </select>
        <button
          type="submit"
          className="w-full bg-emerald-800 text-white py-2.5 rounded hover:bg-emerald-900"
        >
          Create Account
        </button>
      </form>
      <p className="mt-4 text-sm text-gray-600">
        Already have an account?{" "}
        <Link to="/login" className="text-emerald-800 font-semibold">
          Login
        </Link>
      </p>
    </div>
  );
}
