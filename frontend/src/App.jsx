import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

// Auth pages
import Index from './pages/Index';
import AdminLogin from './pages/AdminLogin';
import VendorLogin from './pages/VendorLogin';
import UserLogin from './pages/UserLogin';
import VendorSignup from './pages/VendorSignup';
import UserSignup from './pages/UserSignup';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import ManageVendors from './pages/admin/ManageVendors';
import ManageUsers from './pages/admin/ManageUsers';
import Memberships from './pages/admin/Memberships';
import AdminReports from './pages/admin/Reports';
import AdminTransactions from './pages/admin/Transactions';

// Vendor pages
import VendorDashboard from './pages/vendor/Dashboard';
import AddProduct from './pages/vendor/AddProduct';
import MyProducts from './pages/vendor/MyProducts';
import VendorRequests from './pages/vendor/Requests';
import ProductStatus from './pages/vendor/ProductStatus';
import VendorTransactions from './pages/vendor/Transactions';

// User pages
import UserDashboard from './pages/user/Dashboard';
import UserVendors from './pages/user/Vendors';
import UserProducts from './pages/user/Products';
import Cart from './pages/user/Cart';
import Checkout from './pages/user/Checkout';
import OrderSuccess from './pages/user/OrderSuccess';
import OrderStatus from './pages/user/OrderStatus';
import GuestList from './pages/user/GuestList';

// Charts
import Charts from './pages/Charts';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <main className="main-content">
          <Routes>
            {/* Public */}
            <Route path="/" element={<Index />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/vendor/login" element={<VendorLogin />} />
            <Route path="/vendor/signup" element={<VendorSignup />} />
            <Route path="/user/login" element={<UserLogin />} />
            <Route path="/user/signup" element={<UserSignup />} />

            {/* Admin */}
            <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/vendors" element={<ProtectedRoute role="admin"><ManageVendors /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute role="admin"><ManageUsers /></ProtectedRoute>} />
            <Route path="/admin/memberships" element={<ProtectedRoute role="admin"><Memberships /></ProtectedRoute>} />
            <Route path="/admin/reports" element={<ProtectedRoute role="admin"><AdminReports /></ProtectedRoute>} />
            <Route path="/admin/transactions" element={<ProtectedRoute role="admin"><AdminTransactions /></ProtectedRoute>} />

            {/* Vendor */}
            <Route path="/vendor/dashboard" element={<ProtectedRoute role="vendor"><VendorDashboard /></ProtectedRoute>} />
            <Route path="/vendor/add-product" element={<ProtectedRoute role="vendor"><AddProduct /></ProtectedRoute>} />
            <Route path="/vendor/products" element={<ProtectedRoute role="vendor"><MyProducts /></ProtectedRoute>} />
            <Route path="/vendor/requests" element={<ProtectedRoute role="vendor"><VendorRequests /></ProtectedRoute>} />
            <Route path="/vendor/product-status" element={<ProtectedRoute role="vendor"><ProductStatus /></ProtectedRoute>} />
            <Route path="/vendor/transactions" element={<ProtectedRoute role="vendor"><VendorTransactions /></ProtectedRoute>} />

            {/* User */}
            <Route path="/user/dashboard" element={<ProtectedRoute role="user"><UserDashboard /></ProtectedRoute>} />
            <Route path="/user/vendors" element={<ProtectedRoute role="user"><UserVendors /></ProtectedRoute>} />
            <Route path="/user/vendors/:vendorId/products" element={<ProtectedRoute role="user"><UserProducts /></ProtectedRoute>} />
            <Route path="/user/cart" element={<ProtectedRoute role="user"><Cart /></ProtectedRoute>} />
            <Route path="/user/checkout" element={<ProtectedRoute role="user"><Checkout /></ProtectedRoute>} />
            <Route path="/user/order-success" element={<ProtectedRoute role="user"><OrderSuccess /></ProtectedRoute>} />
            <Route path="/user/orders" element={<ProtectedRoute role="user"><OrderStatus /></ProtectedRoute>} />
            <Route path="/user/guests" element={<ProtectedRoute role="user"><GuestList /></ProtectedRoute>} />

            {/* Charts */}
            <Route path="/charts" element={<ProtectedRoute><Charts /></ProtectedRoute>} />
          </Routes>
        </main>
      </Router>
    </AuthProvider>
  );
}

export default App;
