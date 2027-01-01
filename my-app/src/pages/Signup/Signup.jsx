import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Signup.css";
import OtpVerify from "../../component/OtpVerify/OtpVerify";

const API = "http://localhost:5000/api/auth";

const Signup = () => {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirm_password: "",
    phone: "",
    gender: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
    pincode: "",
    role: "",
    staffCode: "",
    department: "",
    position: "",
  });

  const [otpSent, setOtpSent] = useState(false);
  const [emailForOtp, setEmailForOtp] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const errorText = (err, fallback) =>
    err.response?.data?.msg || err.response?.data?.error || fallback;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.phone.length !== 10) {
      toast.error("Phone number must be 10 digits");
      return;
    }
    if (form.pincode.length !== 6) {
      toast.error("Pincode must be 6 digits");
      return;
    }
    if (form.password !== form.confirm_password) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      const res = await axios.post(`${API}/register`, form);
      toast.success(res.data.msg || "OTP sent to your email");
      setEmailForOtp(form.email);
      setOtpSent(true);
    } catch (err) {
      toast.error(errorText(err, "Something went wrong"));
    }
  };

  const handleVerify = async (otp) => {
    try {
      const res = await axios.post(`${API}/verify-otp`, { email: emailForOtp, otp });
      localStorage.setItem("token", res.data.token);
      window.location.assign("/"); // reload so you land on Home logged in
    } catch (err) {
      toast.error(errorText(err, "OTP verification failed"));
    }
  };

  const handleResend = async () => {
    try {
      await axios.post(`${API}/resend-otp`, { email: emailForOtp });
      toast.success("OTP resent successfully!");
    } catch (err) {
      toast.error(errorText(err, "Failed to resend OTP"));
    }
  };

  // a normal text-style input with its label
  const field = (name, label, type = "text", required = true) => (
    <>
      <label className={required ? "required-field" : ""} htmlFor={name}>{label}</label>
      <input
        id={name}
        type={type}
        name={name}
        placeholder={label}
        value={form[name]}
        onChange={handleChange}
        required={required}
      />
    </>
  );

  // a dropdown with its label; options are [value, text] pairs
  const dropdown = (name, label, options) => (
    <>
      <label className="required-field" htmlFor={name}>{label}</label>
      <select id={name} name={name} value={form[name]} onChange={handleChange} required>
        <option value="">--Select {label}--</option>
        {options.map(([value, text]) => (
          <option key={value} value={value}>{text}</option>
        ))}
      </select>
    </>
  );

  return (
    <div className="signup-container">
      <div className="signup-form-box">
        <ToastContainer position="top-center" autoClose={3000} />

        {!otpSent ? (
          <>
            <h2 className="signup-title">Signup</h2>
            <form onSubmit={handleSubmit} className="signup-form">
              {field("username", "Username")}
              {field("email", "Email", "email")}
              {field("password", "Password", "password")}
              {field("confirm_password", "Confirm Password", "password")}

              {dropdown("role", "Role", [
                ["citizen", "Citizen"],
                ["staff", "Staff"],
              ])}

              {form.role === "staff" && (
                <>
                  {field("staffCode", "Staff Signup Code", "password")}
                  {dropdown("department", "Department", [
                    ["electricity", "Electricity"],
                    ["water", "Water"],
                    ["road", "Road"],
                  ])}
                  {dropdown("position", "Position", [
                    ["field staff", "Field Staff"],
                    ["junior engineer", "Junior Engineer"],
                    ["assistant engineer", "Assistant Engineer"],
                    ["supervisor", "Supervisor"],
                  ])}
                </>
              )}

              {field("phone", "Phone No.")}
              {dropdown("gender", "Gender", [
                ["Male", "Male"],
                ["Female", "Female"],
                ["Other", "Other"],
              ])}
              {field("address1", "Address Line 1")}
              {field("address2", "Address Line 2 (Optional)", "text", false)}
              {field("city", "City")}
              {field("state", "State")}
              {field("pincode", "Pincode")}

              <button type="submit" className="signup-button">Signup</button>

              <p className="switch">
                Already registered? <Link to="/login">Login here</Link>
              </p>
            </form>
          </>
        ) : (
          <OtpVerify
            email={emailForOtp}
            onVerify={handleVerify}
            onResend={handleResend}
            onBack={() => setOtpSent(false)}
          />
        )}
      </div>
    </div>
  );
};

export default Signup;