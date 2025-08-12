import React from "react";
import ProductForm from "../components/ProductForm";

const AddProduct = () => {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-6">Add New Product</h1>
      <ProductForm />
    </div>
  );
};

export default AddProduct;
