import React, { useEffect, useState } from 'react';

export default function ActiveProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch('http://localhost:8000/api/products');
        const data = await res.json();
        setProducts(data);
      } catch (err) {
        console.error('Error fetching products:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  const deleteProduct = async (id) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this product?');
    if (!confirmDelete) return;

    try {
      const res = await fetch(`http://localhost:8000/api/admin/products/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        throw new Error('Failed to delete product');
      }

      setProducts((prev) => prev.filter((p) => p.id !== id));
      alert('Product deleted successfully');
    } catch (error) {
      console.error('Delete error:', error);
      alert('Error deleting product');
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    try {
      const res = await fetch(`http://localhost:8000/api/admin/products/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ active: !currentStatus }),
      });

      if (!res.ok) {
        throw new Error('Failed to update status');
      }

      setProducts((prev) =>
        prev.map((product) =>
          product.id === id ? { ...product, active: !currentStatus } : product
        )
      );
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Failed to update status');
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div style={{ padding: '20px' }}>
      <h2>Active Products</h2>
      {products.length === 0 && <p>No products available</p>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
        {products.map((product) => (
          <div
            key={product.id}
            style={{
              border: '1px solid #ccc',
              borderRadius: '10px',
              padding: '15px',
              boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
            }}
          >
            <img
              src={product.images?.[0] || ''}
              alt={product.title}
              onError={(e) => (e.target.style.display = 'none')}
              style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: '5px' }}
            />
            <h3>{product.title}</h3>
            <p><strong>Category:</strong> {product.category?.name || 'N/A'}</p>
            <p><strong>Price:</strong> ${product.price}</p>
            <p><strong>Stock:</strong> {product.stock}</p>
            <p><strong>Status:</strong> {product.active ? 'Active' : 'Inactive'}</p>
            <div style={{ marginTop: '10px', display: 'flex', gap: '10px' }}>
              <button
                onClick={() => toggleStatus(product.id, product.active)}
                style={{
                  backgroundColor: product.active ? '#f39c12' : '#2ecc71',
                  color: '#fff',
                  border: 'none',
                  padding: '6px 12px',
                  borderRadius: '5px',
                  cursor: 'pointer',
                }}
              >
                {product.active ? 'Deactivate' : 'Activate'}
              </button>
              <button
                onClick={() => deleteProduct(product.id)}
                style={{
                  backgroundColor: '#e74c3c',
                  color: '#fff',
                  border: 'none',
                  padding: '6px 12px',
                  borderRadius: '5px',
                  cursor: 'pointer',
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
