import React, { useContext, useEffect, useState } from "react";
import "./Header.css";
import { useSettings } from "../../context/SettingsContext";

const Header = () => {
  const { settings } = useSettings();
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const headerImage = settings?.headerImage;
    if (headerImage && typeof headerImage === "string" && headerImage.startsWith("data:")) {
      const img = new Image();
      img.onload = () => setImageError(false);
      img.onerror = () => setImageError(true);
      img.src = headerImage;
      return;
    }
    setImageError(false);
  }, [settings?.headerImage]);

  const headerTitle = settings?.headerTitle || "Order your favourite food here";
  const headerDescription =
    settings?.headerDescription ||
    "Choose from a diverse menu featuring a detectable array of dishes crafted with the finest ingredients and culinary expertise. Our mission is to satisfy your cravings and elevate your dining experience, one delicious meal at a time.";

  const bgImage =
    !imageError && settings?.headerImage && typeof settings.headerImage === "string" && settings.headerImage.startsWith("data:")
      ? settings.headerImage
      : "/header_img.jpg";

  return (
    <div 
      className="header"
      style={{
        background: `url('${bgImage}') no-repeat`,
        backgroundSize: 'cover',
        backgroundPosition: 'center center'
      }}
    >
      <div className="header-contents">
        <h2>{headerTitle}</h2>
        <p>{headerDescription}</p>
        <button>View Menu</button>
      </div>
    </div>
  );
};

export default Header;
