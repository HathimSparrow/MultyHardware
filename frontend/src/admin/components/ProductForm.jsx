import React, { useState, useEffect } from "react";
import axios from "axios";

function flattenCategories(categories, parentId = null, prefix = '') {
  let result = [];
  categories.forEach(cat => {
    if (cat.parent_id === parentId) {
      result.push({ ...cat, name: prefix + cat.name });
      result = result.concat(flattenCategories(categories, cat.id, prefix + '--'));
    }
  });
  return result;
}

const ProductForm = () => {
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState("");

  const [title, setTitle] = useState("");
  const [images, setImages] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);
  const [stock, setStock] = useState(0);
  const [inStock, setInStock] = useState(true);
  const [price, setPrice] = useState("");
  const [choices, setChoices] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Fetch categories from backend API
    axios.get("/api/admin/categories")
      .then(res => setCategories(res.data))
      .catch(err => console.error("Failed to load categories", err));
  }, []);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);
    const previews = files.map((file) => URL.createObjectURL(file));
    setPreviewImages(previews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("title", title);
    images.forEach((img) => formData.append("images[]", img));
    formData.append("stock", stock);
    formData.append("in_stock", inStock ? 1 : 0);
    formData.append("price", price);
    formData.append("category_id", categoryId); // send selected category id

    // Convert to JSON array string
    const choicesArray = choices
      .split(",")
      .map((c) => c.trim())
      .filter((c) => c);
    formData.append("choices", JSON.stringify(choicesArray));
    formData.append("description", description);

    try {
      await axios.post("/api/admin/products", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      alert("✅ Product added successfully!");

      // Reset form
      setTitle("");
      setImages([]);
      setPreviewImages([]);
      setStock(0);
      setInStock(true);
      setPrice("");
      setCategoryId("");
      setChoices("");
      setDescription("");
    } catch (err) {
      console.error(err);
      setError("❌ Failed to add product. Please check all fields.");
    } finally {
      setLoading(false);
    }
  };

  const flattenedCategories = flattenCategories(categories);

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl mx-auto p-6 bg-white shadow rounded"
    >
      <h2 className="text-xl font-bold mb-4">Add New Product</h2>

      {/* Title */}
      <label className="block mb-2">
        Product Title
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="w-full border p-2 rounded mt-1"
        />
      </label>

      {/* Category */}
      <label className="block mb-2">
        Category
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          required
          className="w-full border p-2 rounded mt-1"
        >
          <option value="">Select a category</option>
          {flattenedCategories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </label>

      {/* Images */}
      <label className="block mb-2">
        Product Images (multiple)
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={handleImageChange}
          className="w-full mt-1"
        />
      </label>
      <div className="flex gap-2 mb-4 flex-wrap">
        {previewImages.map((src, i) => (
          <img
            key={i}
            src={src}
            alt={`preview-${i}`}
            className="h-20 w-20 object-cover rounded"
          />
        ))}
      </div>

      {/* Stock */}
      <label className="block mb-2">
        Stock Level
        <input
          type="number"
          min="0"
          value={stock}
          onChange={(e) => setStock(parseInt(e.target.value))}
          required
          className="w-full border p-2 rounded mt-1"
        />
      </label>

      {/* In Stock */}
      <label className="flex items-center gap-2 mb-4">
        <input
          type="checkbox"
          checked={inStock}
          onChange={() => setInStock(!inStock)}
        />
        In Stock
      </label>

      {/* Price */}
      <label className="block mb-2">
        Price
        <input
          type="number"
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
          className="w-full border p-2 rounded mt-1"
        />
      </label>

      {/* Choices */}
      <label className="block mb-2">
        Available Choices (comma separated)
        <input
          type="text"
          value={choices}
          onChange={(e) => setChoices(e.target.value)}
          placeholder="e.g. Red, Blue, Large"
          className="w-full border p-2 rounded mt-1"
        />
      </label>

      {/* Description */}
      <label className="block mb-4">
        Description
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border p-2 rounded mt-1"
          rows={4}
        />
      </label>

      {/* Error */}
      {error && <p className="text-red-600 mb-4">{error}</p>}

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Saving..." : "Add Product"}
      </button>
    </form>
  );
};

export default ProductForm;
