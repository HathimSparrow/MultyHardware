import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from "react-router-dom";
import AdminLayout from "./admin/AdminLayout";
import Dashboard from "./admin/pages/Dashboard";
import AdminOrders from "./admin/pages/AdminOrders";
import AddProduct from "./admin/pages/AddProduct";
import AddCategory from "./admin/pages/AddCategory";
import AddBanner from "./admin/pages/AddBanner";
import ActiveProducts from "./admin/pages/ActiveProducts";

import HomePage from "./user/pages/HomePage";
import UserNavbar from "./user/components/UserNavbar";
import Login from "./user/pages/Login";
import Register from "./user/pages/Register";
import ProductDetails from "./user/pages/ProductDetails";
import Checkout from "./user/pages/Checkout";
import CartPage from "./user/pages/CartPage";
import Products from "./user/pages/Products";



import { ClerkProvider, RedirectToSignIn, SignedIn, SignedOut, useUser } from "@clerk/clerk-react";

// Show UserNavbar only on non-admin routes
function LayoutWrapper({ children }) {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");
  return (
    <>
      {!isAdminRoute && <UserNavbar />}
      {children}
    </>
  );
}

// Protected Route using Clerk
function PrivateRoute({ element }) {
  const { isSignedIn } = useUser();

  if (!isSignedIn) {
    return <RedirectToSignIn />;
  }

  return element;
}

function App() {
  return (
    <ClerkProvider publishableKey='pk_test_bGVuaWVudC1lZnQtNjYuY2xlcmsuYWNjb3VudHMuZGV2JA'>
      <Router>
        <LayoutWrapper>
          <Routes>
            {/* Public User Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login/*" element={<Login />} />
            <Route path="/register/*" element={<Register />} />
            <Route path="/product/:id" element={<ProductDetails />} />

            {/* Protected Route - Checkout */}
            <Route
              path="/product/:id/checkout"
              element={
                <SignedIn>
                  <Checkout />
                </SignedIn>
              }
            />
            <Route
              path="/checkout"
              element={
                <SignedIn>
                  <Checkout />
                </SignedIn>
              }
            />

            <Route
              path="/product/:id/checkout"
              element={
                <SignedOut>
                  <RedirectToSignIn />
                </SignedOut>
              }
            />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/products" element={<Products />} />
            <Route path="/category/:id" element={<Products />} />

            {/* Admin Routes */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="active-products" element={<ActiveProducts />} />
              <Route path="add-product" element={<AddProduct />} />
              <Route path="add-category" element={<AddCategory />} />
              <Route path="add-banner" element={<AddBanner />} />
            </Route>

            <Route path="/logout" element={<div>Logging out...</div>} />
          </Routes>
        </LayoutWrapper>
      </Router>
    </ClerkProvider>
  );
}

export default App;
