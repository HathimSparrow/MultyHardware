import React, { useState, useEffect } from "react";
import axios from "axios";

const AddBanner = () => {
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState("");
  const [banners, setBanners] = useState([]);
  const [modalImage, setModalImage] = useState(null);

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      const res = await axios.get("/api/banners");
      setBanners(res.data);
    } catch (err) {
      setMessage("Failed to load banners");
    }
  };

  const handleFileChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!image) {
      setMessage("Please select an image first.");
      return;
    }

    const formData = new FormData();
    formData.append("image", image);

    try {
      const res = await axios.post("/api/banners", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setMessage(res.data.message);
      setImage(null);
      fetchBanners();
    } catch (err) {
      setMessage("Upload failed: " + (err.response?.data?.message || err.message));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this banner?")) return;

    try {
      await axios.delete(`/api/banners/${id}`);
      setMessage("Banner deleted successfully.");
      fetchBanners();
    } catch (err) {
      setMessage("Failed to delete banner: " + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Upload New Banner</h2>
      <div className="flex items-center gap-4 mb-6">
        <input type="file" accept="image/*" onChange={handleFileChange} className="border rounded p-1" />
        <button
          onClick={handleUpload}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded shadow"
        >
          Upload
        </button>
      </div>

      {message && <p className="text-sm mb-4 text-green-600">{message}</p>}

      <h3 className="text-xl font-semibold mb-3">Uploaded Banners</h3>
      {banners.length === 0 ? (
        <p className="text-gray-500">No banners uploaded yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {banners.map((banner) => (
            <div
              key={banner.id}
              className="relative border rounded overflow-hidden shadow hover:shadow-lg transition cursor-pointer"
            >
              <img
                src={`http://localhost:8000/storage/${banner.image_path}`}
                alt="Banner"
                className="w-full h-40 object-cover"
                onClick={() => setModalImage(banner.image_path)}
              />
              <button
                onClick={() => handleDelete(banner.id)}
                className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white text-xs px-2 py-1 rounded"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Full-size image modal */}
      {modalImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50"
          onClick={() => setModalImage(null)}
          style={{ cursor: "zoom-out" }}
        >
          <img
            src={`http://localhost:8000/storage/${modalImage}`}
            alt="Full Banner"
            className="max-w-full max-h-[90vh] rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            onClick={() => setModalImage(null)}
            className="absolute top-4 right-4 text-white text-4xl font-bold"
            aria-label="Close"
          >
            &times;
          </button>
        </div>
      )}
    </div>
  );
};

export default AddBanner;
