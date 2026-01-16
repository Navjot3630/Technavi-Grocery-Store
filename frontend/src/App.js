import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Catalog from "./pages/Catalog";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import Cashier from "./pages/Cashier";
import Delivery from "./pages/Delivery";
import Receipt from "./pages/Receipt";
import { useState, useEffect } from "react";
import api from "./api/api";

function AppRoutes() {
  const { user } = useAuth();
  const [cart, setCart] = useState([]);
  const [cartLoading, setCartLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
    const fetchCart = async () => {
      try {
          const res = await api.get(`/cart/${user.id}`);
        setCart(res.data.items || []);
      } catch (err) {
          console.error("Failed to fetch cart:", err);
          setCart([]);
        } finally {
          setCartLoading(false);
      }
    };
    fetchCart();
    } else {
      setCart([]);
      setCartLoading(false);
    }
  }, [user]);

  return (
    <BrowserRouter>
      <div className="app-wrapper">
        <Navbar cart={cart} />
        <div className="container">
          <Routes>
            <Route path="/" element={<Catalog cart={cart} setCart={setCart} />} />
            <Route 
              path="/cart" 
              element={user ? <Cart cart={cart} setCart={setCart} /> : <Navigate to="/login" />} 
            />
            <Route 
              path="/checkout" 
              element={user ? <Checkout cart={cart} setCart={setCart} /> : <Navigate to="/login" />} 
            />
            <Route 
              path="/orders" 
              element={user ? <Orders /> : <Navigate to="/login" />} 
            />
            <Route 
              path="/receipt/:id" 
              element={user ? <Receipt /> : <Navigate to="/login" />} 
            />
            <Route 
              path="/admin" 
              element={user?.role === "admin" ? <Admin /> : <Navigate to="/" />} 
            />
            <Route 
              path="/cashier" 
              element={user?.role === "cashier" || user?.role === "admin" ? <Cashier /> : <Navigate to="/" />} 
            />
            <Route 
              path="/delivery" 
              element={user?.role === "delivery_person" ? <Delivery /> : <Navigate to="/" />} 
            />
            <Route path="/login" element={<Login />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
