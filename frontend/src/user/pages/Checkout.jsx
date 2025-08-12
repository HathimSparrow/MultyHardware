import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";

const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Items come from cart page via navigation state
  // Each item should have: product (with id, title, price, image), quantity, choice (optional)
  const itemsFromState = location.state?.items || [];

  const [items, setItems] = useState(itemsFromState);

  // User details
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  // Calculate total price
  const totalAmount = items.reduce(
    (sum, item) => sum + item.quantity * item.product.price,
    0
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (items.length === 0) {
      setError("No items to checkout.");
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      // Prepare order data to backend, including choice
      await axios.post("http://localhost:8000/api/checkout", {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim(),
        phone_number: phone.trim(),
        country: country.trim(),
        city: city.trim(),
        address: address.trim(),
        payment_method: paymentMethod,
        total_amount: totalAmount,
        items: items.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
          choice: item.choice ?? null,  // <-- pass choice here
        })),
      });

      setMessage("Order placed successfully!");
      // Optional: clear form or navigate
      // navigate('/orders');
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.error || "Failed to place order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0)
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <p>No items selected for checkout.</p>
        <button onClick={() => navigate("/cart")}>Go to Cart</button>
      </div>
    );

  return (
    <div
      style={{
        maxWidth: 900,
        margin: "2rem auto",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h2>Checkout</h2>

      {message && (
        <div
          role="alert"
          style={{
            backgroundColor: "#d4edda",
            color: "#155724",
            padding: "0.75rem",
            borderRadius: 4,
            marginBottom: "1rem",
          }}
        >
          {message}
        </div>
      )}

      {error && (
        <div
          role="alert"
          style={{
            backgroundColor: "#f8d7da",
            color: "#721c24",
            padding: "0.75rem",
            borderRadius: 4,
            marginBottom: "1rem",
          }}
        >
          {error}
        </div>
      )}

      {/* List selected products */}
      <div
        style={{
          marginBottom: "1.5rem",
          border: "1px solid #ddd",
          borderRadius: 8,
          padding: "1rem",
          backgroundColor: "#f9f9f9",
        }}
      >
        <h3>Selected Items</h3>
        {items.map(({ product, quantity, choice }) => (
          <div
            key={product.id}
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: "1rem",
              gap: "1rem",
              flexWrap: "wrap",
            }}
          >
            <img
              src={product.image}
              alt={product.title}
              width={80}
              height={80}
              style={{ objectFit: "cover", borderRadius: 4 }}
            />
            <div style={{ flex: 1, minWidth: "200px" }}>
              <p style={{ margin: 0, fontWeight: "bold" }}>{product.title}</p>
              {choice && (
                <p style={{ margin: 0, fontStyle: "italic", color: "#555" }}>
                  Choice: {choice}
                </p>
              )}
              <p style={{ margin: 0 }}>
                Quantity: {quantity} x Rs. {product.price}
              </p>
            </div>
            <div style={{ fontWeight: "bold" }}>
              Rs. {quantity * product.price}
            </div>
          </div>
        ))}
        <p style={{ textAlign: "right", fontWeight: "bold", fontSize: "1.2rem" }}>
          Total: Rs. {totalAmount}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
          backgroundColor: "#f9f9f9",
          padding: "1.5rem",
          borderRadius: 8,
          boxShadow: "0 0 10px rgba(0,0,0,0.1)",
        }}
      >
        {/* ... user detail inputs and payment method unchanged ... */}
        <input
          type="text"
          placeholder="First Name"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          required
          disabled={loading}
        />
        <input
          type="text"
          placeholder="Last Name"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          required
          disabled={loading}
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loading}
        />
        <input
          type="tel"
          placeholder="Phone Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
          disabled={loading}
        />
        <input
          type="text"
          placeholder="Country"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          required
          disabled={loading}
        />
        <input
          type="text"
          placeholder="City"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          required
          disabled={loading}
        />
        <textarea
          placeholder="Delivery Address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          required
          disabled={loading}
          rows={3}
          style={{ resize: "vertical" }}
        />
        <select
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
          required
          disabled={loading}
          style={{ padding: "0.5rem" }}
        >
          <option value="Cash on Delivery">Cash on Delivery</option>
          <option value="Bank Payment">Bank Payment</option>
          <option value="Card Payment" disabled>
            Card Payment (Coming Soon)
          </option>
        </select>
        <button
          type="submit"
          disabled={loading}
          style={{
            marginTop: "1rem",
            padding: "0.75rem",
            backgroundColor: loading ? "#ccc" : "#007bff",
            color: "#fff",
            border: "none",
            borderRadius: 4,
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Placing order..." : "Place Order"}
        </button>
      </form>
    </div>
  );
};

export default Checkout;
