import React, { useState, useEffect } from "react";
import "./ExploreMenu.css";
import { menu_list } from "../../assets/assets";

const ExploreMenu = ({category, setCategory}) => {
  const [categories, setCategories] = useState(() => {
    try {
      const saved = localStorage.getItem("yummigo_categories");
      return saved ? JSON.parse(saved) : menu_list;
    } catch {
      return menu_list;
    }
  });

  useEffect(() => {
    // Keep categories in sync with admin changes (localStorage-based)
    const handler = () => {
      try {
        const saved = localStorage.getItem("yummigo_categories");
        if (saved) setCategories(JSON.parse(saved));
      } catch {
        // ignore
      }
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  return (
    <div className="explore-menu" id="explore-menu">
      <h1>Explore our menu</h1>
      <p className="explore-menu-text">
        Choose from a diverse menu featuring a detectable array of dishes. Our
        mission is to satisfy your cravings and elevate your dining experience,
        one delicious meal at a time.
      </p>
      <div className="explore-menu-list">
        {categories.map((item, index) => {
          const categoryName = item.name || item.menu_name;
          const categoryImage = item.image || item.menu_image;
          
          return (
            <div 
              onClick={() => setCategory(prev => prev === categoryName ? "All" : categoryName)} 
              key={index} 
              className="explore-menu-list-item"
            >
              <img 
                className={category === categoryName ? "active" : ""} 
                src={categoryImage} 
                alt={categoryName}
                onError={(e) => {
                  e.target.src = item.menu_image || item.image || "";
                }}
              />
              <p>{categoryName}</p>
            </div>
          );
        })}
      </div>
      <hr/>
    </div>
  );
};

export default ExploreMenu;
