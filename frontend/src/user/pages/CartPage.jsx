import React, { useEffect, useState } from "react";
import axios from "axios";
import { useUser } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";

const CartPage = () => {
  const { user } = useUser();
  const [cartItems, setCartItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [itemToRemove, setItemToRemove] = useState(null);
  const [modalMessage, setModalMessage] = useState(null);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCart = async () => {
      if (!user) return;
      try {
        const res = await axios.get(`http://localhost:8000/api/cart/${user.id}`);
        setCartItems(res.data);
      } catch (err) {
        console.error("Failed to load cart", err);
      }
    };
    fetchCart();
  }, [user]);

  const toggleSelect = (id) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const calculateTotal = () => {
    return cartItems
      .filter((item) => selectedItems.includes(item.id))
      .reduce((sum, item) => sum + item.quantity * item.product.price, 0);
  };

  const handleCheckout = () => {
    const selectedData = cartItems.filter((item) => selectedItems.includes(item.id));
    navigate("/checkout", { state: { items: selectedData } });
  };

  const confirmRemove = (id) => {
    setItemToRemove(id);
    setShowConfirmModal(true);
  };

  const handleRemove = async () => {
    try {
      await axios.delete(`http://localhost:8000/api/cart/${itemToRemove}`);
      setCartItems((prev) => prev.filter((item) => item.id !== itemToRemove));
      setSelectedItems((prev) => prev.filter((itemId) => itemId !== itemToRemove));
      setModalMessage("Item removed from cart.");
      setShowMessageModal(true);
    } catch (err) {
      console.error("Failed to remove item from cart", err);
      setModalMessage("Failed to remove item from cart. Please try again.");
      setShowMessageModal(true);
    }
    setShowConfirmModal(false);
    setItemToRemove(null);
  };

  if (!user) return <div className="p-4">Please log in to view your cart.</div>;

  return (
    <>
      <div className="p-4 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Your Cart</h1>
        {cartItems.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          <>
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 border p-4 rounded shadow"
                >
                  <input
                    type="checkbox"
                    checked={selectedItems.includes(item.id)}
                    onChange={() => toggleSelect(item.id)}
                  />
                  
                  {/* Image preview container */}
                  <div
                    style={{
                      width: 80,
                      height: 80,
                      flexShrink: 0,
                      borderRadius: 8,
                      overflow: "hidden",
                      backgroundColor: "#f0f0f0",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <img
                      src={
                        item.product.image?.startsWith("http")
                          ? item.product.image
                          : `http://localhost:8000/storage/${item.product.image}`
                      }
                      alt={item.product.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  </div>

                  <div className="flex-1">
                    <h2 className="font-semibold">{item.product.title}</h2>
                    <p>Quantity: {item.quantity}</p>
                    <p>Price: Rs {item.product.price}</p>
                  </div>
                  <div className="flex flex-col items-end space-y-2">
                    <p className="font-bold">Rs {item.quantity * item.product.price}</p>
                    <button
                      onClick={() => confirmRemove(item.id)}
                      className="text-red-600 hover:underline text-sm"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {selectedItems.length > 0 && (
              <div className="text-right mt-6">
                <p className="font-bold text-lg mb-2">Total: Rs {calculateTotal()}</p>
                <button
                  onClick={handleCheckout}
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                  Checkout
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Confirm Remove Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full shadow-lg text-center">
            <h2 className="text-lg font-semibold mb-4">Confirm Removal</h2>
            <p className="mb-6">
              Are you sure you want to remove this item from your cart?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handleRemove}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Message Modal */}
      {showMessageModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full shadow-lg text-center">
            <p className="mb-4">{modalMessage}</p>
            <button
              onClick={() => setShowMessageModal(false)}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default CartPage;
