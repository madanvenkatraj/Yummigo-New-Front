import React, { createContext, useContext, useState, useEffect } from 'react';

const SettingsContext = createContext();

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

export const SettingsProvider = ({ children }) => {
  const defaultSettings = {
    logoImage: 'logo.png',
    companyName: 'Yummigo',
    phoneNumber: '+91-96295 96721',
    email: 'contact@yummigo.com',
    address: '123 Food Street, Cuisine City',
    facebookUrl: 'https://facebook.com/yummigo',
    twitterUrl: 'https://twitter.com/yummigo',
    linkedinUrl: 'https://linkedin.com/company/yummigo',
    aboutDescription: 'Choose from a diverse menu featuring a detectable array of dishes crafted with the finest ingredients and culinary expertise.',
    copyrightText: 'Copyright 2025 @ Yummigo.com - All Right Reserved.',
    headerImage: 'header_img.jpg',
    headerTitle: 'Order your favourite food here',
    headerDescription:
      'Choose from a diverse menu featuring a detectable array of dishes crafted with the finest ingredients and culinary expertise. Our mission is to satisfy your cravings and elevate your dining experience, one delicious meal at a time.',
  };

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("yummigo_settings");
      return saved ? JSON.parse(saved) : defaultSettings;
    } catch {
      return defaultSettings;
    }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshSettings = () => {
    try {
      const saved = localStorage.getItem("yummigo_settings");
      if (saved) {
        setSettings(JSON.parse(saved));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshSettings();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("yummigo_settings", JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  const value = {
    settings,
    setSettings,
    loading,
    error,
    refreshSettings
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};
