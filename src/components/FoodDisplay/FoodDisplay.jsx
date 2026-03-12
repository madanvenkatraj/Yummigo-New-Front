import React, { useContext } from "react";
import "./FoodDisplay.css";
import { StoreContext } from "../../context/StoreContext";
import FoodItem from "../FoodItem/FoodItem";

const FoodDisplay = ({ category = "All" }) => {
  const { food_list, loadingFood } = useContext(StoreContext);

  return (
    <div className="food-display" id="food-display">
      <h2>Top dishes near you</h2>
      <div className="food-display-list">
        {loadingFood && <p>🔄 Loading food items from server...</p>}
        {!loadingFood && food_list.length === 0 && <p>No food items available</p>}
        {food_list.map((item, index) => {
          if (
            category.toLowerCase() === "all" ||
            category.toLowerCase() === item.category.toLowerCase()
          ) {
            return (
              <FoodItem
                key={index}
                id={String(item._id)}
                name={item.name}
                description={item.description}
                price={item.price}
                image={item.image}
                stockStatus={item.stockStatus}
                available={item.available}
              />
            );
          }
          return null;
        })}
      </div>
    </div>
  );
};

export default FoodDisplay;
