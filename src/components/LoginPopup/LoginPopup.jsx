import React, { useContext, useState } from "react";
import "./LoginPopup.css";
import { assets } from "../../assets/assets";
import { StoreContext } from "../../context/StoreContext";
import { toast } from "react-toastify";
import GoogleAuth from "../GoogleAuth/GoogleAuth";

const USERS_KEY = "yummigo_users";

const readUsers = () => {
  try {
    const v = localStorage.getItem(USERS_KEY);
    return v ? JSON.parse(v) : [];
  } catch {
    return [];
  }
};

const writeUsers = (users) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

const LoginPopup = ({ setShowLogin }) => {
  const { setToken } = useContext(StoreContext);
  const [currentState, setCurrentState] = useState("Login");
  const [data, setData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value;
    setData((data) => ({ ...data, [name]: value }));
  };

  const onLogin = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const email = (data.email || "").trim().toLowerCase();
      const password = data.password || "";
      const name = (data.name || "").trim();

      if (!email) {
        toast.error("Email is required");
        return;
      }
      if (!password || password.length < 4) {
        toast.error("Password must be at least 4 characters");
        return;
      }

      const users = readUsers();
      const existing = users.find((u) => u.email === email);

      if (currentState === "Sign Up") {
        if (!name) {
          toast.error("Name is required");
          return;
        }
        if (existing) {
          toast.error("Account already exists. Please login.");
          return;
        }
        const nextUsers = [...users, { email, password, name, createdAt: new Date().toISOString() }];
        writeUsers(nextUsers);
        const token = `token_${email}`;
        setToken(token);
        localStorage.setItem("token", token);
        toast.success("Account created successfully");
        setShowLogin(false);
        return;
      }

      // Login
      if (!existing || existing.password !== password) {
        toast.error("Invalid email or password");
        return;
      }
      const token = `token_${email}`;
      setToken(token);
      localStorage.setItem("token", token);
      toast.success("Login Successfully");
      setShowLogin(false);
    } catch (err) {
      toast.error("Login failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className="login-popup">
      <form onSubmit={onLogin} className="login-popup-container">
        <div className="login-popup-title">
          <h2>{currentState}</h2>
          <img
            onClick={() => setShowLogin(false)}
            src={assets.cross_icon}
            alt=""
          />
        </div>
        <div className="login-popup-inputs">
          {currentState === "Login" ? (
            <></>
          ) : (
            <input
              name="name"
              onChange={onChangeHandler}
              value={data.name}
              type="text"
              placeholder="Your name"
              required
            />
          )}
          <input
            name="email"
            onChange={onChangeHandler}
            value={data.email}
            type="email"
            placeholder="Your email"
            required
          />
          <input
            name="password"
            onChange={onChangeHandler}
            value={data.password}
            type="password"
            placeholder="Your password"
            required
          />
        </div>
        <button type="submit" disabled={submitting}>
          {submitting ? (currentState === "Sign Up" ? "Creating..." : "Logging in...") : (currentState === "Sign Up" ? "Create Account" : "Login")}
        </button>
        <div className="login-popup-condition">
          <input type="checkbox" required />
          <p>By continuing, i agree to the terms of use & privacy policy.</p>
        </div>
        <div style={{ margin: '8px 0', textAlign: 'center', color: '#888' }}>────────── OR ──────────</div>
        <GoogleAuth
          mode={currentState === "Sign Up" ? "signup" : "login"}
          onSuccess={(data) => {
          if (data && data.success) {
            const googleEmail = "google.demo@yummigo.local";
            const users = readUsers();
            if (!users.find((u) => u.email === googleEmail)) {
              writeUsers([...users, { email: googleEmail, password: "__google__", name: "Google User", createdAt: new Date().toISOString() }]);
            }
            const token = `token_${googleEmail}`;
            setToken(token);
            localStorage.setItem("token", token);
            toast.success(currentState === "Sign Up" ? "Signed up with Google" : "Logged in with Google");
            setShowLogin(false);
          } else {
            toast.error(data?.message || "Google login failed");
          }
        }}
        />
        {currentState === "Login" ? (
          
          <p>
            Create a new account?{" "}
            <span onClick={() => setCurrentState("Sign Up")}>Click here</span>
          </p>
        ) : (
          <p>
            Already have an account?{" "}
            <span onClick={() => setCurrentState("Login")}>Login here</span>
          </p>
        )}
      </form>
    </div>
  );
};

export default LoginPopup;
