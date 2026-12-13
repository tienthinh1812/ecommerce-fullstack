import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./layouts/Layout";
import Home from "./pages/homepages/Home";
import About from "./pages/About";
import ProductDetail from "./pages/ProductDetail";
import ProductsPage from "./pages/ProductsPage";
import CartPage from "./pages/CartPage";
import News from "./pages/News";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import ManagerPage from "./pages/manager/ManagerPage";
import AdminPage from "./pages/AdminPage";
import ReviewsPage from "./pages/ReviewsPage";
import { GuestOnly, RequireAuth } from "./routes/AuthGuards";
import CheckoutPage from "./pages/CheckoutPage";
import OrdersPage from "./pages/OrdersPage";
import OrderDetailsPage from "./pages/OrderDetailsPage";
const App = () => {

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="news" element={<News />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="products/:id" element={<ProductDetail />} />

          <Route element={<GuestOnly />}>
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
          </Route>

          <Route element={<RequireAuth />}>
            <Route path="profile" element={<Profile />} />
          </Route>

          <Route element={<RequireAuth roles={["CUSTOMER"]} />}>
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="orders/:id" element={<OrderDetailsPage />} />
            <Route path="reviews" element={<ReviewsPage />} />
          </Route>

          <Route element={<RequireAuth roles={["MANAGER", "ADMIN"]} />}>
            <Route path="manager" element={<ManagerPage />} />
            <Route path="manager/products" element={<ManagerPage initial="products" />} />
            <Route path="manager/categories" element={<ManagerPage initial="categories" />} />
            <Route path="manager/orders" element={<ManagerPage initial="orders" />} />
            <Route path="manager/reviews" element={<ManagerPage initial="reviews" />} />
            <Route path="manager/*" element={<NotFound />} />
          </Route>

          <Route element={<RequireAuth roles={["ADMIN"]} />}>
            <Route path="admin" element={<AdminPage />} />
            <Route path="admin/users" element={<AdminPage initial="users" />} />
            <Route path="admin/*" element={<NotFound />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
};

export default App;
