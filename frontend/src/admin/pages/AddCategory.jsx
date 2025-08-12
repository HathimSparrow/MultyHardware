import React, { useEffect, useState } from "react";
import axios from "axios";

// 🧠 Helper to flatten nested categories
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

const AddCategory = () => {
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState("");
  const [categories, setCategories] = useState([]);
  const [message, setMessage] = useState("");

  const fetchCategories = async () => {
    const res = await axios.get("/api/admin/categories");
    setCategories(flattenCategories(res.data));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("/api/admin/categories", {
        name,
        parent_id: parentId || null,
      });
      setMessage("✅ Category added successfully!");
      setName("");
      setParentId("");
      fetchCategories(); // reload list
    } catch (err) {
      setMessage("❌ Failed to add category.");
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return (
    <div className="max-w-xl mx-auto p-6 bg-white shadow rounded">
      <h2 className="text-xl font-bold mb-4">Add Category</h2>
      <form onSubmit={handleSubmit}>
        {/* Name */}
        <label className="block mb-2">
          Category Name
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full border p-2 rounded mt-1"
          />
        </label>

        {/* Parent category */}
        <label className="block mb-4">
          Parent Category (optional)
          <select
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className="w-full border p-2 rounded mt-1"
          >
            <option value="">None</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </label>

        {/* Message */}
        {message && <p className="mb-4">{message}</p>}

        {/* Submit */}
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Add Category
        </button>
      </form>
    </div>
  );
};

export default AddCategory;
