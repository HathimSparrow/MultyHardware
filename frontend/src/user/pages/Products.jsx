import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaHeart, FaShoppingCart } from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";

const Products = () => {
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();
  const { user } = useUser();
  const location = useLocation();
  

  const queryParams = new URLSearchParams(location.search);
  const selectedCategory = queryParams.get("category");
  const searchQuery = queryParams.get("search");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get("/api/admin/products");
        let activeProducts = res.data.filter((p) => p.active);

        console.log("Selected Category:", selectedCategory);
        console.log("Products fetched:", activeProducts.length);

        // Debug log for categories in fetched products
        activeProducts.forEach((p) => {
          console.log(
            `Product ID: ${p.id}, Title: ${p.title}, Category:`,
            p.category,
            "Full Category Path:",
            p.full_category_path
          );
        });

// Category filter
if (selectedCategory) {
  console.log("Selected Category:", selectedCategory);

  // Step 1: Get all unique category objects from products
  const allCategories = activeProducts
    .map((p) => p.category)
    .filter((c) => c && c.name && c.id);

  console.log("All categories from products:", allCategories);

  // Step 2: Find the selected category object (by name)
  const selectedCategoryObj = allCategories.find(
    (cat) => cat.name.toLowerCase() === selectedCategory.toLowerCase()
  );

  if (selectedCategory) {
  console.log("Selected Category:", selectedCategory);

  const allCategories = activeProducts
    .map((p) => p.category)
    .filter((c) => c && c.name && c.id);

  console.log("All categories from products:", allCategories);

  // Find all parent categories (name matches selectedCategory)
  const matchingParentCategories = allCategories.filter(
    (cat) => cat.name.toLowerCase().includes(selectedCategory.toLowerCase())
  );

  const matchingParentIds = matchingParentCategories.map((cat) => cat.id);

  // Find all category names that match selectedCategory or are children of it
  const matchingCategoryNames = allCategories
    .filter(
      (cat) =>
        cat.name.toLowerCase().includes(selectedCategory.toLowerCase()) ||
        matchingParentIds.includes(cat.parent_id)
    )
    .map((cat) => cat.name.toLowerCase());

  console.log("Matching category names:", matchingCategoryNames);

  // Filter products based on category name match
  activeProducts = activeProducts.filter((p) => {
    const catName = p.category?.name?.toLowerCase();
    const match = matchingCategoryNames.includes(catName);

    console.log(
      `Filtering Product ID: ${p.id}, Category: ${catName}, Match: ${match}`
    );

    return match;
  });
}

}




        // Keyword search filter
        if (searchQuery) {
          activeProducts = activeProducts.filter(
            (p) =>
              p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
              p.description?.toLowerCase().includes(searchQuery.toLowerCase())
          );
        }

        setProducts(activeProducts);
      } catch (err) {
        console.error("Failed to load products", err);
      }
    };

    fetchProducts();
  }, [selectedCategory, searchQuery]);

  const addToCart = async (productId) => {
    if (!user) {
      alert("Please log in to add items to cart.");
      return;
    }

    try {
      const payload = {
        clerk_id: user.id,
        product_id: productId,
        quantity: 1,
      };

      const res = await axios.post("/api/cart", payload);
      if (res.status === 200) {
        alert("Item added to cart!");
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
      alert("Failed to add item to cart.");
    }
  };

  if (products.length === 0) return <p>No products found.</p>;

  return (
    <div className="container mx-auto px-4 py-8">
      <h2 className="text-xl font-semibold mb-4">All Products</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-6">
        {products.map((product) => (
          <div
            key={product.id}
            className="border rounded-lg overflow-hidden shadow group cursor-pointer"
          >
            <div
              className="relative w-full aspect-square overflow-hidden"
              onClick={() => navigate(`/product/${product.id}`)}
            >
              <img
                src={
                  product.images?.[0]?.startsWith("http")
                    ? product.images[0]
                    : `http://localhost:8000/storage/${product.images?.[0]}`
                }
                alt={product.title}
                className="w-full h-full object-cover transform transition-transform duration-300 group-hover:scale-105"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
              <div className="absolute inset-0 bg-black bg-opacity-30 opacity-0 group-hover:opacity-100 transition duration-300 flex items-center justify-center gap-4">
                <button
                  className="bg-white rounded-full p-2 hover:bg-gray-200"
                  onClick={(e) => {
                    e.stopPropagation();
                    addToCart(product.id);
                  }}
                  aria-label={`Add ${product.title} to cart`}
                >
                  <FaShoppingCart className="text-gray-700" />
                </button>
                <button
                  className="bg-white rounded-full p-2 hover:bg-red-100"
                  onClick={(e) => {
                    e.stopPropagation();
                    console.log("Add to wishlist:", product.id);
                  }}
                  aria-label={`Add ${product.title} to wishlist`}
                >
                  <FaHeart className="text-red-500" />
                </button>
              </div>
            </div>
            <div className="p-3">
              <h3 className="text-md font-semibold text-gray-800">
                {product.title}
              </h3>
              <p className="text-red-600 font-bold mt-1">
                Rs. {product.price}
              </p>
              <button
                className="mt-2 w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/product/${product.id}`);
                }}
              >
                Buy Now
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Products;
