const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const addressRoutes = require("./routes/addressRoutes");

const productRoutes = require("./routes/productRoutes");
const managementRoutes = require("./routes/managementRoutes");
const cartRoutes = require("./routes/cartRoutes");
const categoriesRoutes = require("./routes/categoryRoutes");
const orderWorkflowRoutes = require("./routes/orderWorkflowRoutes");
const purchaseActionRoutes = require("./routes/purchaseActionRoutes");

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/address", addressRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api/products", productRoutes);
app.use("/api/management", managementRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/management", orderWorkflowRoutes);
app.use("/api", purchaseActionRoutes);

app.get("/", (req, res) => {
  res.json({ message: "E-commerce API is running" });
});
module.exports = app;
