import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setMenuOpen(false);
    navigate("/login");
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="bg-emerald-900 text-white px-4 sm:px-6 py-3.5 shadow">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <Link
          to="/"
          onClick={closeMenu}
          className="text-lg sm:text-xl font-bold tracking-wide"
        >
          Adventist Library
        </Link>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle Menu"
          className="md:hidden p-2 rounded hover:bg-emerald-800 focus:outline-none"
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center space-x-6 text-sm font-medium">
          <Link to="/" className="hover:text-emerald-200">
            Browse Books
          </Link>

          {(user?.role === "contributor" || user?.role === "admin") && (
            <Link to="/upload" className="hover:text-emerald-200">
              Contribute Book
            </Link>
          )}

          {user?.role === "admin" && (
            <Link to="/admin" className="hover:text-amber-300 text-amber-200">
              Admin Dashboard
            </Link>
          )}

          {user ? (
            <div className="flex items-center space-x-4">
              <span className="text-emerald-200">
                {user.full_name} ({user.role})
              </span>
              <button
                onClick={handleLogout}
                className="bg-red-600 px-3 py-1 rounded hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="space-x-3">
              <Link to="/login" className="hover:text-emerald-200">
                Login
              </Link>
              <Link
                to="/register"
                className="bg-emerald-700 px-3 py-1.5 rounded hover:bg-emerald-600"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="md:hidden mt-3 pt-3 border-t border-emerald-800 flex flex-col space-y-3 text-sm font-medium">
          <Link to="/" onClick={closeMenu} className="hover:text-emerald-200">
            Browse Books
          </Link>

          {(user?.role === "contributor" || user?.role === "admin") && (
            <Link
              to="/upload"
              onClick={closeMenu}
              className="hover:text-emerald-200"
            >
              Contribute Book
            </Link>
          )}

          {user?.role === "admin" && (
            <Link
              to="/admin"
              onClick={closeMenu}
              className="text-amber-200 hover:text-amber-300"
            >
              Admin Dashboard
            </Link>
          )}

          {user ? (
            <div className="pt-2 border-t border-emerald-800 flex items-center justify-between">
              <span className="text-emerald-200 text-xs">
                {user.full_name} ({user.role})
              </span>
              <button
                onClick={handleLogout}
                className="bg-red-600 px-3 py-1.5 rounded hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex gap-3 pt-2">
              <Link
                to="/login"
                onClick={closeMenu}
                className="flex-1 text-center border border-emerald-600 py-2 rounded hover:bg-emerald-800"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={closeMenu}
                className="flex-1 text-center bg-emerald-700 py-2 rounded hover:bg-emerald-600"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
