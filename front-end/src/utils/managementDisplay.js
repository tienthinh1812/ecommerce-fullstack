const productNames = {
    active: "Đang bán", inactive: "Đã ẩn", out_of_stock: "Hết hàng"
};
const categoryNames = {
    active: "Hiển thị", inactive: "Đã ẩn", pending: "Chờ duyệt"
};

const key = (value) => String(value ?? "").toLowerCase();
const productStatusLabel = (value) => productNames[key(value)] ?? value;
const categoryStatusLabel = (value) => categoryNames[key(value)] ?? value;
const validId = (value) => /^[1-9]\d*$/.test(String(value)) && Number(value) <= 2147483647;

export { productStatusLabel, categoryStatusLabel, validId, key as statusKey };
