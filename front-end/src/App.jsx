import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./layouts/Layout";
import Home from "./pages/homepages/Home";
import About from "./pages/About";
import ProductDetail from "./pages/ProductDetail";
import News from "./pages/News";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Placeholder from "./pages/Placeholder";
import { GuestOnly, RequireAuth } from "./routes/AuthGuards";
import Products from "./pages/Products";
const App = () => {

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="products" element={<Products />} />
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
            <Route path="cart" element={<Placeholder title="Giỏ hàng"
              description="Các sản phẩm đã chọn sẽ được hiển thị tại đây." />} />
            <Route path="checkout" element={<Placeholder title="Đặt hàng"
              description="Thông tin giao hàng sẽ được hiển thị tại đây." />} />
            <Route path="orders" element={<Placeholder title="Đơn hàng"
              description="Lịch sử mua hàng sẽ được hiển thị tại đây." />} />
          </Route>

          <Route element={<RequireAuth roles={["MANAGER", "ADMIN"]} />}>
            <Route path="manager/*" element={<Placeholder title="Quản lý"
              description="Nội dung quản lý đang được cập nhật." />} />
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
