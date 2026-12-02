import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Store Layout
import Layout from "../components/Layout";

// Admin Layout
import AdminLayout from "../layouts/AdminLayout";

// Store Pages
import Home from "../pages/Home";
import Shop from "../pages/Shop";
import ProductDetails from "../pages/ProductDetails";
import Cart from "../pages/Cart";
import Checkout from "../pages/Checkout";
import Wishlist from "../pages/Wishlist";
import Account from "../pages/Account";
import Orders from "../pages/Orders";
// import OrderDetails from "../pages/OrderDetails";
import TrackOrder from "../pages/TrackOrder";
import BulkOrder from "../pages/BulkOrder";
import Quotation from "../pages/Quotation";
import CustomPackagingRequest from "../pages/CustomPackagingRequest";
import Login from "../pages/Login";
import Register from "../pages/Register";
import NotFound from "../pages/NotFound";

import CustomPackagingTracking from "../pages/CustomPackagingTracking";
import ProductReview from "../pages/ProductReview";
import MyReviews from "../pages/MyReviews";
import Category from "../pages/Category";


// Admin Pages
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminProducts from "../pages/admin/AdminProducts";
import AdminOrders from "../pages/admin/AdminOrders";
import AdminQuotations from "../pages/admin/AdminQuotations";
import AddProduct from "../pages/admin/AddProduct";
import AdminCategories from "../pages/admin/AdminCategories";
import AddCategory from "../pages/admin/AddCategory";
import AdminBrands from "../pages/admin/AdminBrands";
import AddBrand from "../pages/admin/AddBrand";
import BulkPricing from "../pages/admin/BulkPricing";
// import AdminOrders from "../pages/admin/AdminOrders";
import Customers from "../pages/admin/Customers";
import Quotations from "../pages/admin/AdminQuotations";
import AdminCustomPackaging from "../pages/admin/AdminCustomPackaging";
import AdminReviews from "../pages/admin/AdminReviews";
import Inventory from "../pages/admin/Inventory";
import Shipping from "../pages/admin/Shipping";
import GSTManagement from "../pages/admin/GSTManagement";
import Reports from "../pages/admin/Reports";
import AdminSettings from "../pages/admin/AdminSettings";

//Customer
import CustomerAccountLayout from "../layouts/CustomerAccountLayout";
import CustomerDashboard from "../pages/customer/CustomerDashboard";
import MyOrders from "../pages/customer/MyOrders";
import OrderDetails from "../pages/customer/OrderDetails";
import MyProfile from "../pages/customer/MyProfile";
import MyAddresses from "../pages/customer/MyAddresses";
import Notifications from "../pages/customer/Notifications";
import Support from "../pages/customer/Support";
import MyQuotations from "../pages/customer/MyQuotations";
import MyCustomPackaging from "../pages/customer/MyCustomPackaging";
import MyWishlist from "../pages/customer/MyWishlist";
import AdminSupportTickets from "../pages/admin/AdminSupportTickets";


const AppRoutes = () => {
  return (
    <Routes>
      {/* ================= AUTH ROUTES ================= */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* ================= STORE ROUTES ================= */}
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />

        <Route path="shop" element={<Shop />} />
        <Route path="product/:slug" element={<ProductDetails />} />

        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="wishlist" element={<Wishlist />} />

        <Route path="account" element={<Account />} />
        <Route path="orders" element={<Orders />} />
        <Route path="orders/:id" element={<OrderDetails />} />
        <Route path="track-order" element={<TrackOrder />} />

        <Route path="bulk-order" element={<BulkOrder />} />
        <Route path="quotation" element={<Quotation />} />
        {/* <Route path="custom-packaging" element={<CustomPackaging />} /> */}
        <Route
          path="custom-packaging-request"
          element={<CustomPackagingRequest />}
        />
        <Route
          path="custom-packaging-tracking"
          element={<CustomPackagingTracking />}
        />
        <Route path="product-review" element={<ProductReview />} />
        <Route path="my-reviews" element={<MyReviews />} />
        <Route path="category/:categoryId" element={<Category />} />
        
      </Route>

      {/* ================= ADMIN ROUTES ================= */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />

        <Route path="products/add" element={<AddProduct />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="quotations" element={<AdminQuotations />} />

        <Route path="categories" element={<AdminCategories />} />
        <Route path="categories/add" element={<AddCategory />} />
        <Route path="brands/add" element={<AddBrand />} />
        <Route path="brands" element={<AdminBrands />} />
        <Route path="bulk-pricing" element={<BulkPricing />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="customers" element={<Customers />} />
        <Route path="quotations" element={<AdminQuotations />} />
        <Route path="custom-packaging" element={<AdminCustomPackaging />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="shipping" element={<Shipping />} />
        <Route path="gst" element={<GSTManagement />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="support-tickets" element={<AdminSupportTickets />} />
      </Route>

      {/* Customer */}

      <Route path="/account" element={<CustomerAccountLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />

        <Route path="dashboard" element={<CustomerDashboard />} />

        <Route path="orders" element={<MyOrders />} />
        <Route path="orders/:orderId" element={<OrderDetails />} />
        <Route path="profile" element={<MyProfile />} />
        <Route path="addresses" element={<MyAddresses />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="support" element={<Support />} />
        <Route path="quotations" element={<MyQuotations />} />
        <Route path="custom-packaging" element={<MyCustomPackaging />} />
        <Route path="wishlist" element={<MyWishlist />} />
      </Route>

      {/* ================= 404 ROUTE ================= */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
