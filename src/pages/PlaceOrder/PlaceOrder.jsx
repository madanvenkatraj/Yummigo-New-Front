import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./PlaceOrder.css";
import { StoreContext } from "../../context/StoreContext";
import { toast } from "react-toastify";

const PlaceOrder = () => {
  const navigate = useNavigate();
  const { getTotalCartAmount, token } = useContext(StoreContext);

  const [data, setData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "",
    phone: "",
  });

  const onChangeHandler = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const placeOrder = (e) => {
    e.preventDefault();

    if (!token) {
      toast.error("Please login first");
      navigate("/cart");
      return;
    }

    if (getTotalCartAmount() === 0) {
      toast.error("Please add items to cart");
      navigate("/cart");
      return;
    }

    // ✅ Redirect to PaymentPage with address
    navigate("/payment", { state: { address: data } });
  };

  return (
    <form className="place-order" onSubmit={placeOrder}>
      <div className="place-order-left">
        <p className="title">Delivery Information</p>
        <div className="multi-fields">
          <input name="firstName" value={data.firstName} onChange={onChangeHandler} required placeholder="First name" />
          <input name="lastName" value={data.lastName} onChange={onChangeHandler} required placeholder="Last name" />
        </div>
        <input name="email" value={data.email} onChange={onChangeHandler} required placeholder="Email Address" />
        <input name="street" value={data.street} onChange={onChangeHandler} required placeholder="Street" />
        <div className="multi-fields">
          <input name="city" value={data.city} onChange={onChangeHandler} required placeholder="City" />
          <input name="state" value={data.state} onChange={onChangeHandler} required placeholder="State" />
        </div>
        <div className="multi-fields">
          <input name="zipcode" value={data.zipcode} onChange={onChangeHandler} required placeholder="Zip Code" />
          <input name="country" value={data.country} onChange={onChangeHandler} required placeholder="Country" />
        </div>
        <input name="phone" value={data.phone} onChange={onChangeHandler} required placeholder="Phone" />
      </div>

      <div className="place-order-right">
        <div className="cart-total">
          <h2>Cart Totals</h2>
          <div className="cart-total-details">
            <p>Subtotal</p>
            <p>₹{getTotalCartAmount()}</p>
          </div>
          <div className="cart-total-details">
            <p>Delivery Fee</p>
            <p>₹{getTotalCartAmount() === 0 ? 0 : 40}</p>
          </div>
          <div className="cart-total-details">
            <b>Total</b>
            <b>₹{getTotalCartAmount() === 0 ? 0 : getTotalCartAmount() + 40}</b>
          </div>
          <button type="submit">PROCEED TO PAYMENT</button>
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;
