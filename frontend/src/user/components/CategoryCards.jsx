// src/user/components/CategoryCards.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const CategoryCard = ({ categoryName, sampleImage }) => {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/products?category=${encodeURIComponent(categoryName)}`)}
      className="cursor-pointer border rounded-lg overflow-hidden shadow hover:shadow-lg transition-shadow duration-300"
      style={{ width: "180px" }}
    >
      <div className="h-40 overflow-hidden">
        {sampleImage ? (
          <img
            src={sampleImage.startsWith("http") ? sampleImage : `http://localhost:8000/storage/${sampleImage}`}
            alt={categoryName}
            className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-500">
            No Image
          </div>
        )}
      </div>
      <div className="p-3 text-center font-semibold text-gray-700">
        {categoryName}
      </div>
    </div>
  );
};

const CategoryCards = () => {
  const [categoriesWithSamples, setCategoriesWithSamples] = useState([]);

  useEffect(() => {
    const fetchCategoriesWithSample = async () => {
      try {
        const res = await axios.get("/api/admin/products");
        const products = res.data.filter(p => p.active);

        const catMap = {};
        products.forEach(product => {
          const catName = product.category?.name || "Uncategorized";
          if (!catMap[catName]) {
            catMap[catName] = product.images?.[0] || null;
          }
        });

        const data = Object.entries(catMap).map(([categoryName, sampleImage]) => ({
          categoryName,
          sampleImage,
        }));

        setCategoriesWithSamples(data);
      } catch (err) {
        console.error("Failed to fetch products or categories", err);
      }
    };

    fetchCategoriesWithSample();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8 ">
      <h2 className="text-2xl font-semibold mb-6">Shop by Category</h2>
      <div className="flex flex-wrap gap-6">
        {categoriesWithSamples.map(({ categoryName, sampleImage }) => (
          <CategoryCard
            key={categoryName}
            categoryName={categoryName}
            sampleImage={sampleImage}
          />
        ))}
      </div>
    </div>
  );
};

export default CategoryCards;
