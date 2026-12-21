
import { BrowserRouter, Route, Routes, } from 'react-router-dom';

import UserLayout from './components/Layout/UserLayout';
import Home from './pages/Home';
import { Toaster } from 'sonner';

import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Collection from './pages/Collection';
import ProductDetails from './components/Products/ProductDetails';
import Checkout from './pages/Checkout';
import { OrderConfirmation } from './pages/OrderConfirmation';
import OrderDetails from './pages/OrderDetails';
import MyOrders from './pages/MyOrders';

import AdminLayout from './components/Admin/AdminLayout';
import AdminHome from './pages/AdminHome';
import UserManagement from './components/Admin/UserManagement';
import ProductManagement from './components/Admin/ProductManagement';
import EditProduct from './components/Admin/EditProduct';
import OrderManagement from './components/Admin/OrderManagement';

import { Provider } from 'react-redux';
import store from '../redux/store';
import PublicRoute from './components/Common/PublicRoute';
import ProtectedRoute from './components/Common/ProtectedRoute';



function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <Toaster position="top-right" />

        <Routes>

          {/* User Layout */}
          <Route path="/" element={<UserLayout />}>

            {/* Public Routes */}
            <Route element={<PublicRoute />}>
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
            </Route>

            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="profile" element={<Profile />} />
              <Route path="checkout" element={<Checkout />} />
              <Route
                path="order-confirmation"
                element={<OrderConfirmation />}
              />
              <Route path="order/:id" element={<OrderDetails />} />
              <Route path="my-orders" element={<MyOrders section="section" />} />
            </Route>

            {/* General Routes */}
            <Route index element={<Home />} />
            <Route
              path="collections/:collection"
              element={<Collection />}
            />
            <Route
              path="product/:id"
              element={<ProductDetails />}
            />

          </Route>

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminHome />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="products" element={<ProductManagement />} />
            <Route
              path="products/:id/edit"
              element={<EditProduct />}
            />
            <Route path="orders" element={<OrderManagement />} />
          </Route>

        </Routes>
      </BrowserRouter>
    </Provider>
  );
}

export default App;
