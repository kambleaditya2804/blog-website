import { Box, Button, TextField, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { authActions } from "../store";
import { useNavigate, useLocation } from "react-router-dom";
import config from "../config";

const Login = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { isSignupButtonPressed } = location.state || {};

  const [inputs, setInputs] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [isSignup, setIsSignup] = useState(
    isSignupButtonPressed || false
  );

  const handleChange = (e) => {
    setInputs((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  useEffect(() => {
    setIsSignup(isSignupButtonPressed || false);
  }, [isSignupButtonPressed]);

  // 🔐 AUTH REQUEST (SAFE)
  const sendRequest = async (type) => {
    try {
      const res = await axios.post(
        `${config.BASE_URL}/api/users/${type}`,
        {
          name: inputs.name,
          email: inputs.email,
          password: inputs.password,
        }
      );

      const data = res?.data;

      if (!data || !data.user) {
        throw new Error(data?.message || "Authentication failed");
      }

      return data;
    } catch (err) {
      throw new Error(
        err.response?.data?.message || "Server error"
      );
    }
  };

  // 🟢 SUBMIT HANDLER (FIXED)
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!inputs.email || !inputs.password) {
      alert("Email and password are required");
      return;
    }

    try {
      const data = isSignup
        ? await sendRequest("signup")
        : await sendRequest("login");

      if (!data?.user?._id) {
        throw new Error("User ID missing in response");
      }

      localStorage.setItem("userId", data.user._id);
      dispatch(authActions.login());
      navigate("/blogs");

    } catch (error) {
      console.error(error.message);
      alert(error.message);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <Box
          maxWidth={400}
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          boxShadow="10px 10px 20px #ccc"
          padding={3}
          margin="auto"
          marginTop={5}
          borderRadius={5}
        >
          <Typography variant="h4" padding={3} textAlign="center">
            {isSignup ? "Signup" : "Login"}
          </Typography>

          {isSignup && (
            <TextField
              name="name"
              onChange={handleChange}
              value={inputs.name}
              placeholder="Name"
              margin="normal"
              fullWidth
            />
          )}

          <TextField
            name="email"
            onChange={handleChange}
            value={inputs.email}
            type="email"
            placeholder="Email"
            margin="normal"
            fullWidth
            required
          />

          <TextField
            name="password"
            onChange={handleChange}
            value={inputs.password}
            type="password"
            placeholder="Password"
            margin="normal"
            fullWidth
            required
          />

          <Button
            type="submit"
            variant="contained"
            sx={{ borderRadius: 3, marginTop: 3 }}
            color="warning"
            fullWidth
          >
            {isSignup ? "Signup" : "Login"}
          </Button>

          <Button
            onClick={() => setIsSignup(!isSignup)}
            sx={{ borderRadius: 3, marginTop: 2 }}
            fullWidth
          >
            Change to {isSignup ? "Login" : "Signup"}
          </Button>
        </Box>
      </form>
    </div>
  );
};

export default Login;
