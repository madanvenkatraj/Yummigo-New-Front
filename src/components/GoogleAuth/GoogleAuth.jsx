import React from 'react';

const GoogleAuth = ({ onSuccess, mode = 'login' }) => {
  const label = mode === "signup" ? "Sign up with Google (demo)" : "Sign in with Google (demo)";

  return (
    <div style={{ display: 'flex', gap: '12px', flexDirection: 'column', alignItems: 'center' }}>
      <button
        type="button"
        onClick={() => {
          if (onSuccess) onSuccess({ success: true, token: "token_demo_user" });
        }}
        style={{
          padding: "10px 14px",
          borderRadius: 8,
          border: "1px solid #ddd",
          background: "white",
          cursor: "pointer",
          width: "100%",
          maxWidth: 320,
        }}
      >
        {label}
      </button>
    </div>
  );
};

export default GoogleAuth;


