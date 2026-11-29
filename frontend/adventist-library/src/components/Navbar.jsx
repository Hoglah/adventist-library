import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="bg-emerald-900 text-white px-6 py-4 shadow">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-bold tracking-wide">
          Adventist Library
        </Link>

        <div className="flex items-center space-x-6 text-sm font-medium">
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
    </nav>
  );
}
