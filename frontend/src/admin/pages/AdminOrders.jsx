import React, { useEffect, useState } from "react";
import axios from "axios";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/orders");
      setOrders(res.data);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    }
  };

  const updateStatus = async (orderId, status) => {
    try {
      await axios.put(`http://localhost:8000/api/orders/${orderId}/status`, {
        status,
      });
      fetchOrders();
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">All Orders</h2>
      <table className="w-full border">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2">Order ID</th>
            <th className="p-2">Customer</th>
            <th className="p-2">Amount</th>
            <th className="p-2">Status</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-b">
              <td className="p-2">{order.order_id}</td>
              <td className="p-2">{order.user?.name || order.user?.email}</td>
              <td className="p-2">Rs. {order.amount}</td>
              <td className="p-2">{order.status}</td>
              <td className="p-2 flex gap-2">
                <button
                  className="bg-blue-500 text-white px-2 py-1 rounded"
                  onClick={() => setSelectedOrder(order)}
                >
                  View
                </button>
                <select
                  className="border px-2 py-1"
                  value={order.status}
                  onChange={(e) => updateStatus(order.id, e.target.value)}
                >
                  <option value="processing">Processing</option>
                  <option value="dispatched">Dispatched</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Popup for order details */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg shadow-lg w-1/2">
            <h3 className="text-lg font-bold mb-4">
              Order Details: {selectedOrder.order_id}
            </h3>
            <p>
              <strong>Customer:</strong> {selectedOrder.user?.name}
            </p>
            <p>
              <strong>Address:</strong> {selectedOrder.address}
            </p>
            <p>
              <strong>Phone:</strong> {selectedOrder.phone}
            </p>
            <p className="mt-2">
              <strong>Items:</strong>
            </p>
            <ul className="list-disc pl-5">
              {selectedOrder.items.map((item) => (
                <li key={item.id}>
                  {item.product?.title} - {item.quantity} pcs
                </li>
              ))}
            </ul>
            <p className="mt-4 font-bold">Total: Rs. {selectedOrder.amount}</p>

            <div className="mt-4 flex justify-end">
              <button
                className="bg-red-500 text-white px-3 py-1 rounded"
                onClick={() => setSelectedOrder(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
