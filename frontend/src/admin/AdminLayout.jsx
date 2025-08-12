import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./components/Sidebar";

const AdminLayout = () => {
  return (
    <div className="flex w-screen h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 p-6 bg-gray-100">
        <div className="grow p-6 bg-gray-100 overflow-y-auto"></div>
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
