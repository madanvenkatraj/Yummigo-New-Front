import React from "react";
import "./Footer.css";
import { assets } from "../../assets/assets";
import { useSettings } from "../../context/SettingsContext";

const Footer = () => {
  const { settings } = useSettings();

  // Get logo URL from settings or fallback to static asset
  const getLogoUrl = () => {
    if (settings.logoImage && typeof settings.logoImage === "string" && settings.logoImage.startsWith("data:")) {
      return settings.logoImage;
    }
    return assets.logo;
  };

  return (
    <div className="footer" id="footer">
      <div className="footer-content">
        <div className="footer-content-left">
          <img 
            src={getLogoUrl()} 
            alt={settings.companyName || "Logo"}
            onError={(e) => {
              e.target.src = assets.logo; // Fallback to static logo
            }}
          />
          <p>
            {settings.aboutDescription || "Lorem ipsum dolor sit, amet consectetur adipisicing elit. Cumque nostrum iure suscipit maiores non harum incidunt unde magnam molestias ipsum qui vel aut natus aspernatur ipsa dignissimos, numquam assumenda deserunt."}
          </p>
          <div className="footer-social-icons">
            {settings.facebookUrl && (
              <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer">
                <img src={assets.facebook_icon} alt="Facebook" />
              </a>
            )}
            {settings.twitterUrl && (
              <a href={settings.twitterUrl} target="_blank" rel="noopener noreferrer">
                <img src={assets.twitter_icon} alt="Twitter" />
              </a>
            )}
            {settings.linkedinUrl && (
              <a href={settings.linkedinUrl} target="_blank" rel="noopener noreferrer">
                <img src={assets.linkedin_icon} alt="LinkedIn" />
              </a>
            )}
            {/* Fallback to static icons if no URLs are set */}
            {!settings.facebookUrl && !settings.twitterUrl && !settings.linkedinUrl && (
              <>
                <img src={assets.facebook_icon} alt="" />
                <img src={assets.twitter_icon} alt="" />
                <img src={assets.linkedin_icon} alt="" />
              </>
            )}
          </div>
        </div>
        <div className="footer-content-center">
          <h2>Company</h2>
          <ul>
            <li>Home</li>
            <li>About us</li>
            <li>Delivery</li>
            <li>Privacy Policy</li>
          </ul>
        </div>
        <div className="footer-content-right">
          <h2>Get in touch</h2>
          <ul>
            <li>{settings.phoneNumber || "+91-96295 96721"}</li>
            <li>{settings.email || "contact@yummigo.com"}</li>
            {settings.address && <li>{settings.address}</li>}
          </ul>
        </div>
      </div>
      <hr />
      <p className="footer-copyright">
        {settings.copyrightText || "Copyright 2025 @ Yummigo.com - All Right Reserved."}
      </p>
    </div>
  );
};

export default Footer;
