import React, { useEffect, useState } from 'react';
import axios from 'axios';

const BannerSlider = () => {
  const [banners, setBanners] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const res = await axios.get('/api/banners');
        setBanners(res.data);
      } catch (err) {
        console.error('Failed to load banners:', err);
      }
    };
    fetchBanners();
  }, []);

  useEffect(() => {
    if (banners.length === 0) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [banners]);

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  if (banners.length === 0) return <p>Loading banners...</p>;

  return (
    <div className="relative w-full overflow-hidden rounded-lg shadow-md">
      <div
        className="flex transition-transform duration-700 ease-in-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {banners.map((banner, index) => (
          <img
            key={index}
            src={`http://localhost:8000/storage/${banner.image_path}`}
            alt={`Banner ${index}`}
            className="min-w-full object-cover 
                       h-[180px] sm:h-[250px] md:h-[400px] lg:h-[480px] xl:h-[600px] 2xl:h-[720px]"
          />
        ))}
      </div>

      {/* Stylish Dots */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-3 z-10">
        {banners.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-all duration-300 hover:scale-125
              ${
                currentIndex === index
                  ? 'bg-white shadow-lg ring-2 ring-white scale-125'
                  : 'bg-white/50 hover:bg-white'
              }`}
          />
        ))}
      </div>
    </div>
  );
};

export default BannerSlider;
