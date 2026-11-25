const METHODS = [
    { code: "COD", name: "Thanh toán khi nhận hàng" },
    { code: "SIMULATED", name: "Thanh toán mô phỏng" },
];

const mockOn = () =>
    process.env.NODE_ENV !== "production" && process.env.ENABLE_MOCK_PAYMENT === "true";

const active = () => METHODS.filter((m) => m.code !== "SIMULATED" || mockOn());

module.exports = { active };