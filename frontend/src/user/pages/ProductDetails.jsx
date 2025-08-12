import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useUser } from "@clerk/clerk-react";

const ProductDetails = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const navigate = useNavigate();
  const { user } = useUser();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await axios.get(`/api/products/${id}`);
        setProduct(res.data);
        setSelectedChoice(null);
        setQuantity(1);
      } catch (err) {
        console.error("Failed to fetch product:", err);
      }
    };

    const fetchAllProducts = async () => {
      try {
        const res = await axios.get("/api/products");
        setAllProducts(res.data);
      } catch (err) {
        console.error("Failed to fetch all products:", err);
      }
    };

    fetchProduct();
    fetchAllProducts();
  }, [id]);

  // ✅ Parse choices as array and ignore empty arrays
  const choicesArray = useMemo(() => {
    if (!product || !product.choices) return [];

    if (typeof product.choices === "string") {
      try {
        const parsed = JSON.parse(product.choices);
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : [];
      } catch {
        return [];
      }
    }

    return Array.isArray(product.choices) && product.choices.length > 0
      ? product.choices
      : [];
  }, [product]);

  const handleBuyNow = () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (!product) return;

    const selectedItem = {
      id: Date.now(),
      product: {
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.images?.[0] || null,
        choice: selectedChoice,
      },
      quantity,
    };

    navigate("/checkout", { state: { items: [selectedItem] } });
  };

  if (!product) return <p>Loading product details...</p>;

  const imageUrl =
    product.images?.[0]?.startsWith("http")
      ? product.images[0]
      : `http://localhost:8000/storage/${product.images?.[0]}`;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Product View */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Product Image */}
        <div className="w-full aspect-square overflow-hidden border rounded">
          <img
            src={imageUrl}
            alt={product.title}
            className="w-full h-full object-cover"
            onError={(e) => (e.target.style.display = "none")}
          />
        </div>

        {/* Product Info */}
        <div>
          <h1 className="text-2xl font-bold mb-2">{product.title}</h1>
          <p className="text-lg text-red-600 font-semibold mb-4">
            Rs. {product.price}
          </p>
          <p className="mb-4">{product.description}</p>

          <p className="mb-2">
            <strong>Stock:</strong>{" "}
            {product.in_stock ? `${product.stock} available` : "Out of stock"}
          </p>

          {/* ✅ Choice Selector */}
          {choicesArray.length > 0 && (
            <div className="mb-4">
              <p className="mb-1 font-semibold">Choose an option:</p>
              <div className="flex gap-2 flex-wrap">
                {choicesArray.map((choice) => (
                  <button
                    key={choice}
                    onClick={() => setSelectedChoice(choice)}
                    className={`px-3 py-1 rounded-full border ${
                      selectedChoice === choice
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-gray-700 border-gray-300"
                    }`}
                  >
                    {choice}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity Selector */}
          <div className="mb-4">
            <label className="font-semibold mr-2" htmlFor="quantity">
              Quantity:
            </label>
            <input
              id="quantity"
              type="number"
              min={1}
              max={product.stock}
              value={quantity}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (val > 0 && val <= product.stock) setQuantity(val);
              }}
              className="w-20 border rounded px-2 py-1"
            />
          </div>

          <button
            onClick={handleBuyNow}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded mt-4"
          >
            Buy Now
          </button>
        </div>
      </div>

      {/* Description */}
      <div className="mt-12">
        <h2 className="text-xl font-bold mb-2">Product Description</h2>
        <p>{product.description}</p>
      </div>

      {/* Related Products */}
      <div className="mt-12">
        <h2 className="text-xl font-bold mb-4">Related / Featured Products</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {allProducts
            .filter((p) => p.id !== product.id && p.active)
            .slice(0, 4)
            .map((item) => {
              const imgUrl =
                item.images?.[0]?.startsWith("http")
                  ? item.images[0]
                  : `http://localhost:8000/storage/${item.images?.[0]}`;

              return (
                <div
                  key={item.id}
                  className="border rounded shadow hover:shadow-md transition p-2 cursor-pointer"
                  onClick={() => navigate(`/product/${item.id}`)}
                >
                  <img
                    src={imgUrl}
                    alt={item.title}
                    className="w-full h-40 object-cover rounded mb-2"
                    onError={(e) => (e.target.style.display = "none")}
                  />
                  <h3 className="text-sm font-semibold">{item.title}</h3>
                  <p className="text-red-600 text-sm">Rs. {item.price}</p>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
