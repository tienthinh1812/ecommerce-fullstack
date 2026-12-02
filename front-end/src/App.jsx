import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./layouts/Layout";
import Home from "./pages/homepages/Home";
import About from "./pages/About";
import ProductDetail from "./pages/ProductDetail";
import CartPage from "./pages/CartPage";
import News from "./pages/News";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Placeholder from "./pages/Placeholder";
import ManagerLayout from "./layouts/ManagerLayout";
import ManagerDashboard from "./pages/manager/ManagerDashboard";
import ManagerProductsPage from "./pages/manager/ManagerProductsPage";
import ManagerProductEditor from "./pages/manager/ManagerProductEditor";
import ManagerCategoriesPage from "./pages/manager/ManagerCategoriesPage";
import { GuestOnly, RequireAuth } from "./routes/AuthGuards";
const App = () => {

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="news" element={<News />} />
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
            <Route path="checkout" element={<Placeholder title="Đặt hàng"
              description="Thông tin giao hàng sẽ được hiển thị tại đây." />} />
            <Route path="orders" element={<Placeholder title="Đơn hàng"
              description="Lịch sử mua hàng sẽ được hiển thị tại đây." />} />
          </Route>

          <Route element={<RequireAuth roles={["MANAGER", "ADMIN"]} />}>
            <Route path="manager" element={<ManagerLayout />}>
              <Route index element={<ManagerDashboard />} />
              <Route path="products" element={<ManagerProductsPage />} />
              <Route path="products/new" element={<ManagerProductEditor />} />
              <Route path="products/:id/edit" element={<ManagerProductEditor />} />
              <Route path="categories" element={<ManagerCategoriesPage />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>

          <Route element={<RequireAuth roles={["ADMIN"]} />}>
            <Route path="admin/*" element={<Placeholder title="Quản trị"
              description="Nội dung quản trị đang được cập nhật." />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
