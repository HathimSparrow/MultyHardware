import React from "react";
import { NavLink } from "react-router-dom";

const Sidebar = () => {
  const linkClass = ({ isActive }) =>
    `block px-4 py-2 rounded hover:bg-gray-700 ${
      isActive ? "bg-gray-800 text-white" : "text-gray-300"
    }`;

  return (
    <aside className="w-64 h-screen sticky top-0 bg-gray-900 text-white p-4">
      <h2 className="text-2xl font-bold mb-6">Admin Panel</h2>
      <nav className="flex flex-col gap-2">
        <NavLink to="/admin/dashboard" className={linkClass}>Dashboard</NavLink>
        <NavLink to="/admin/orders" className={linkClass}>Orders</NavLink>
        <NavLink to="/admin/add-product" className={linkClass}>Add Product</NavLink>
        <NavLink to="/admin/active-products" className={linkClass}>Active Products</NavLink>
        <NavLink to="/admin/add-category" className={linkClass}>Add Category</NavLink>
        <NavLink to="/admin/add-banner" className={linkClass}>Add Banner</NavLink>
        <NavLink to="/logout" className={linkClass}>Logout</NavLink>
      </nav>
    </aside>
  );
};

export default Sidebar;
