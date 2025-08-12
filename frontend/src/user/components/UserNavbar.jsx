import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useUser, SignOutButton } from "@clerk/clerk-react";
import axios from "axios";

const UserNavbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [categories, setCategories] = useState([]);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState({}); // Track which main categories are expanded

  const { isSignedIn, user } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get("/api/categories");
        setCategories(res.data);
      } catch (err) {
        console.error("Failed to fetch categories", err);
      }
    };
    fetchCategories();
  }, []);

  const toggleMenu = () => setIsOpen((prev) => !prev);

  const toggleSearch = () => {
    setShowSearch((prev) => !prev);
    if (!showSearch) setIsOpen(false); // close menu if opening search
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchTerm.trim())}`);
      setSearchTerm("");
      setShowSearch(false);
      setIsOpen(false);
    }
  };

  const buildCategoryTree = (items, parentId = null) => {
    return items
      .filter((item) => item.parent_id === parentId)
      .map((parent) => ({
        ...parent,
        children: buildCategoryTree(items, parent.id),
      }));
  };

  const categoryTree = buildCategoryTree(categories);

  // Toggle expand/collapse of a main category in mobile menu
  const toggleCategoryExpand = (categoryId) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  return (
    <>
      <nav className="sticky top-0 bg-white shadow-md z-50 w-full">
        <div className="p-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-blue-600">
            Multy Hardware
          </Link>

          {/* Icons on right */}
          <div className="flex items-center space-x-4 md:hidden">
            {/* Search icon */}
            <button
              onClick={toggleSearch}
              aria-label="Toggle search"
              className="text-gray-700 focus:outline-none"
            >
              {!showSearch ? (
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
                  />
                </svg>
              ) : (
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              )}
            </button>

            {/* Hamburger menu */}
            {!showSearch && (
              <button
                onClick={toggleMenu}
                aria-label="Toggle menu"
                className="text-gray-700 focus:outline-none"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  {isOpen ? (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  ) : (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  )}
                </svg>
              </button>
            )}
          </div>

          {/* Desktop nav + search */}
          <div className="hidden md:flex md:items-center md:space-x-6 w-full max-w-5xl mx-auto">
            <form
              onSubmit={handleSearch}
              className="flex flex-grow max-w-md mx-auto"
            >
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-grow px-3 py-1 border rounded-l-full text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <button
                type="submit"
                className="px-4 py-1 bg-blue-600 text-white rounded-r-full text-sm hover:bg-blue-700"
              >
                Go
              </button>
            </form>

            <Link to="/" className="hover:underline">
              Home
            </Link>

            {/* Categories dropdown */}
            <div className="relative group">
              <button className="hover:underline">Categories</button>
              <div className="absolute top-full left-0 mt-2 w-48 bg-white border rounded shadow-lg opacity-0 group-hover:opacity-100 transform scale-95 group-hover:scale-100 transition duration-200 ease-in-out z-40">
                {categoryTree.map((cat) => (
                  <div key={cat.id} className="relative group/category">
                    <Link
                      to={`/products?category=${encodeURIComponent(cat.name)}`}
                      className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
                    >
                      {cat.name}
                    </Link>
                    {cat.children.length > 0 && (
                      <div className="absolute left-full top-0 mt-0 w-48 bg-white border rounded shadow-lg opacity-0 group-hover/category:opacity-100 transform scale-95 group-hover/category:scale-100 transition duration-200 ease-in-out">
                        {cat.children.map((child) => (
                          <Link
                            key={child.id}
                            to={`/products?category=${encodeURIComponent(
                              child.name
                            )}`}
                            className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
                          >
                            {child.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <Link to="/products" className="hover:underline">
              Products
            </Link>
            <Link to="/cart" className="hover:underline">
              Cart
            </Link>

            {!isSignedIn ? (
              <Link to="/login" className="hover:underline">
                Login
              </Link>
            ) : (
              <>
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full font-semibold shadow-sm select-none">
                  Hello, {user.firstName || user.username || "User"}
                </span>
                <button
                  onClick={() => setShowLogoutModal(true)}
                  className="text-red-600 hover:underline"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>

        {/* Mobile Search (animated slide down) */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ${
            showSearch ? "max-h-20 p-4" : "max-h-0"
          }`}
        >
          <form onSubmit={handleSearch} className="flex">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-grow px-3 py-2 border rounded-l-full text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              autoFocus={showSearch}
            />
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-r-full text-sm hover:bg-blue-700"
            >
              Go
            </button>
          </form>
        </div>

        {/* Mobile Menu */}
        {isOpen && !showSearch && (
          <div className="md:hidden px-4 pb-4 border-t border-gray-200">
            <Link
              to="/"
              onClick={() => setIsOpen(false)}
              className="block py-2 border-b hover:bg-gray-100"
            >
              Home
            </Link>
            <Link
              to="/products"
              onClick={() => setIsOpen(false)}
              className="block py-2 border-b hover:bg-gray-100"
            >
              Products
            </Link>
            <Link
              to="/cart"
              onClick={() => setIsOpen(false)}
              className="block py-2 border-b hover:bg-gray-100"
            >
              Cart
            </Link>

            {/* Categories expandable */}
            <div className="py-2 border-b">
              <button
                onClick={() => setCategoriesOpen((prev) => !prev)}
                className="w-full text-left font-medium flex justify-between items-center"
              >
                Categories
                <svg
                  className={`w-5 h-5 ml-2 transform transition-transform duration-300 ${
                    categoriesOpen ? "rotate-180" : "rotate-0"
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              <div
                className={`overflow-hidden transition-all duration-300 ${
                  categoriesOpen ? "max-h-screen mt-2" : "max-h-0"
                }`}
              >
                {categoryTree.map((cat) => (
                  <div key={cat.id} className="ml-2 mb-1">
                    <button
                      onClick={() => toggleCategoryExpand(cat.id)}
                      className="w-full text-left flex justify-between items-center px-2 py-1 hover:bg-gray-100 rounded"
                    >
                      <span>{cat.name}</span>
                      {cat.children.length > 0 && (
                        <svg
                          className={`w-4 h-4 transform transition-transform duration-300 ${
                            expandedCategories[cat.id]
                              ? "rotate-90"
                              : "rotate-0"
                          }`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      )}
                    </button>

                    {/* Show children if expanded */}
                    {expandedCategories[cat.id] &&
                      cat.children.map((child) => (
                        <Link
                          key={child.id}
                          to={`/products?category=${encodeURIComponent(
                            child.name
                          )}`}
                          onClick={() => setIsOpen(false)}
                          className="block ml-6 py-1 px-2 text-gray-700 hover:underline rounded"
                        >
                          {child.name}
                        </Link>
                      ))}
                  </div>
                ))}
              </div>
            </div>

            {!isSignedIn ? (
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="block py-2 hover:bg-gray-100"
              >
                Login
              </Link>
            ) : (
              <div className="py-2">
                <span className="block mb-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full font-semibold shadow-sm select-none">
                  Hello, {user.firstName || user.username || "User"}
                </span>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    setShowLogoutModal(true);
                  }}
                  className="text-left text-red-600 hover:underline"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        )}
      </nav>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-sm text-center">
            <h2 className="text-lg font-semibold mb-4">Confirm Logout</h2>
            <p className="mb-6 text-gray-700">
              Are you sure you want to log out?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
              <SignOutButton>
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  Logout
                </button>
              </SignOutButton>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default UserNavbar;
