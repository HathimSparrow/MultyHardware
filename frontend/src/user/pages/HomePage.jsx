// src/user/pages/HomePage.jsx
import BannerSlider from "../components/BannerSlider";
import FeaturedProducts from "../components/FeaturedProducts";
import CategoryCards from "../components/CategoryCards";
import React from "react";

const HomePage = () => {
  return (
    <div className="p-10">
      <BannerSlider/>
       <CategoryCards />
      <FeaturedProducts/>
    </div>
  );
};

export default HomePage;
