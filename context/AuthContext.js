"use client";
import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check if token and user exist in local storage on load
    const storedToken = localStorage.getItem("ai_platform_token");
    const storedUser = localStorage.getItem("ai_platform_user");
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password, role = "student") => {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      localStorage.setItem("ai_platform_token", data.token);
      localStorage.setItem("ai_platform_user", JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);

      if (data.user.role === "admin" || data.user.role === "teacher") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
      return { success: true };
    } catch (error) {
      console.error("Login error:", error);
      return { success: false, message: error.message };
    }
  };

  const register = async (name, email, password) => {
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      // Automatically login the registered student
      localStorage.setItem("ai_platform_token", data.token);
      localStorage.setItem("ai_platform_user", JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);

      router.push("/dashboard");
      return { success: true };
    } catch (error) {
      console.error("Registration error:", error);
      return { success: false, message: error.message };
    }
  };

  const loginUser = (tokenVal, userVal) => {
    localStorage.setItem("ai_platform_token", tokenVal);
    localStorage.setItem("ai_platform_user", JSON.stringify(userVal));
    setToken(tokenVal);
    setUser(userVal);
  };

  const logout = () => {
    localStorage.removeItem("ai_platform_token");
    localStorage.removeItem("ai_platform_user");
    setToken(null);
    setUser(null);
    router.push("/");
  };

  // Utility to refresh user profile data
  const refreshProfile = async () => {
    if (!token) return;
    try {
      const response = await fetch("/api/auth/profile", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        localStorage.setItem("ai_platform_user", JSON.stringify(data.user));
        setUser(data.user);
      }
    } catch (error) {
      console.error("Refresh profile error:", error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        refreshProfile,
        setUser,
        loginUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
