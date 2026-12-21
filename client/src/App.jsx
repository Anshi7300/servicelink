import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import About from "./pages/About.jsx";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Services from "./pages/Services.jsx";
import ManageCategories from "./pages/admin/ManageCategories.jsx";
import MyServices from "./pages/provider/MyServices.jsx";
import Providers from "./pages/Providers.jsx";
import ProviderProfile from "./pages/ProviderProfile.jsx";
import ProfileManagement from "./pages/provider/ProfileManagement.jsx";
import Availability from "./pages/provider/Availability.jsx";
import VerifyProviders from "./pages/admin/VerifyProviders.jsx";
import ManageUsers from "./pages/admin/ManageUsers.jsx";
import BookingForm from "./pages/BookingForm.jsx";
import Bookings from "./pages/Bookings.jsx";
import BookingDetails from "./pages/BookingDetails.jsx";
import Reviews from "./pages/Reviews.jsx";
import Complaints from "./pages/Complaints.jsx";
import ManageComplaints from "./pages/admin/ManageComplaints.jsx";
import Profile from "./pages/Profile.jsx";
import Compare from "./pages/Compare.jsx";
import Earnings from "./pages/provider/Earnings.jsx";
import ManageBookings from "./pages/admin/ManageBookings.jsx";
import ManageServices from "./pages/admin/ManageServices.jsx";
import Reports from "./pages/admin/Reports.jsx";
import Notifications from "./pages/Notifications.jsx";
function ScrollToHash() {
  const { hash, pathname } = useLocation();
  useEffect(() => {
    if (hash) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" }), 50);
    else window.scrollTo(0, 0);
  }, [hash, pathname]);
  return null;
}
export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <ScrollToHash />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/services" element={<Services />} />
          <Route path="/admin/categories" element={<ProtectedRoute roles={["ADMIN"]}><ManageCategories /></ProtectedRoute>} />
          <Route path="/provider/services" element={<ProtectedRoute roles={["SERVICE_PROVIDER"]}><MyServices /></ProtectedRoute>} />
          <Route path="/providers" element={<Providers />} />
          <Route path="/providers/:id" element={<ProviderProfile />} />
          <Route path="/provider/profile" element={<ProtectedRoute roles={["SERVICE_PROVIDER"]}><ProfileManagement /></ProtectedRoute>} />
          <Route path="/provider/availability" element={<ProtectedRoute roles={["SERVICE_PROVIDER"]}><Availability /></ProtectedRoute>} />
          <Route path="/admin/providers" element={<ProtectedRoute roles={["ADMIN"]}><VerifyProviders /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={["ADMIN"]}><ManageUsers /></ProtectedRoute>} />
          <Route path="/book/:serviceId" element={<ProtectedRoute roles={["CUSTOMER"]}><BookingForm /></ProtectedRoute>} />
          <Route path="/bookings" element={<ProtectedRoute roles={["CUSTOMER", "SERVICE_PROVIDER"]}><Bookings /></ProtectedRoute>} />
          <Route path="/bookings/:id" element={<ProtectedRoute roles={["CUSTOMER", "SERVICE_PROVIDER"]}><BookingDetails /></ProtectedRoute>} />
          <Route path="/reviews" element={<ProtectedRoute roles={["CUSTOMER", "SERVICE_PROVIDER"]}><Reviews /></ProtectedRoute>} />
          <Route path="/complaints" element={<ProtectedRoute roles={["CUSTOMER"]}><Complaints /></ProtectedRoute>} />
          <Route path="/admin/complaints" element={<ProtectedRoute roles={["ADMIN"]}><ManageComplaints /></ProtectedRoute>} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/provider/earnings" element={<ProtectedRoute roles={["SERVICE_PROVIDER"]}><Earnings /></ProtectedRoute>} />
          <Route path="/admin/bookings" element={<ProtectedRoute roles={["ADMIN"]}><ManageBookings /></ProtectedRoute>} />
          <Route path="/admin/services" element={<ProtectedRoute roles={["ADMIN"]}><ManageServices /></ProtectedRoute>} />
          <Route path="/admin/reports" element={<ProtectedRoute roles={["ADMIN"]}><Reports /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
