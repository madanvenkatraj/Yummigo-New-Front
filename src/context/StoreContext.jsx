import { createContext, useState, useEffect } from "react";
import { toast } from "react-toastify";
import { food_list as staticFoodList } from "../assets/assets"; // Fallback static data

export const StoreContext = createContext(null);

const StoreContextProvider = (props) => {
  const staticById = new Map(staticFoodList.map((p) => [String(p._id), p]));

  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem("yummigo_cart");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [token, setToken] = useState(() => {
    // Initialize token from localStorage
    return localStorage.getItem("token") || "";
  });
  const [searchQuery, setSearchQuery] = useState("");

  const normalizeFoodList = (list) => {
    const input = Array.isArray(list) ? list : [];
    return input.map((item) => {
      const id = String(item?._id ?? item?.id ?? "");
      const base = staticById.get(id);
      const price = base?.price ?? item?.price;
      return {
        ...item,
        _id: id || String(item?._id ?? ""),
        // Always use prices from assets.js when available
        price,
        // Default stock/availability if missing
        stockStatus: item?.stockStatus || "Available",
        available: item?.available !== false,
      };
    });
  };

  // Frontend-only menu source of truth: assets.js
  const [food_list, setFoodList] = useState(() => normalizeFoodList(staticFoodList));

  // Update localStorage when token changes
  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("token");
    }
  }, [token]);

  // Ensure old persisted menus never override assets.js prices
  useEffect(() => {
    localStorage.removeItem("yummigo_food_list");
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("yummigo_cart", JSON.stringify(cartItems));
    } catch {
      // ignore
    }
  }, [cartItems]);

  const refreshFromStorage = () => {
    // no-op (menu comes from assets.js)
    setFoodList(normalizeFoodList(staticFoodList));
  };

  const addToCart = (itemId) => {
    const key = String(itemId);
    // Check if item is out of stock or unavailable
    const itemInfo = food_list.find((product) => String(product._id) === key);
    if (!itemInfo) {
      toast.error("Item not found!");
      return;
    }

    // In frontend-only mode, treat missing fields as available by default
    const stockStatus = itemInfo.stockStatus || "Available";
    const isAvailable = itemInfo.available !== false;

    if (stockStatus === "Out of Stock") {
      toast.error("This item is out of stock!");
      return;
    }

    if (!isAvailable) {
      toast.error("This item is currently unavailable!");
      return;
    }

    if (!cartItems[key]) {
      setCartItems((prev) => ({ ...prev, [key]: 1 }));
    } else {
      setCartItems((prev) => ({ ...prev, [key]: (prev[key] || 0) + 1 }));
    }

    if (token) {
      toast.success("Item added to cart");
    }
  };

  const removeFromCart = (itemId) => {
    const key = String(itemId);
    setCartItems((prev) => ({ ...prev, [key]: (prev[key] || 0) - 1 }));

    if (token) {
      toast.success("Item removed from cart");
    }
  };

  const getTotalCartAmount = () => {
    let totalAmount = 0;
    for (const item in cartItems) {
      if (cartItems[item] > 0) {
        let itemInfo = food_list.find((product) => String(product._id) === String(item));
        if (!itemInfo) continue;
        totalAmount += itemInfo.price * cartItems[item];
      }
    }
    return totalAmount;
  };

  const contextValue = {
    food_list,
    cartItems,
    setCartItems,
    addToCart,
    removeFromCart,
    getTotalCartAmount,
    token,
    setToken,
    searchQuery,
    setSearchQuery,
    refreshFromStorage,
  };

  return (
    <StoreContext.Provider value={contextValue}>
      {props.children}
    </StoreContext.Provider>
  );
};

export default StoreContextProvider;
