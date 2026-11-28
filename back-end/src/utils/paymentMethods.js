const SUPPORTED_METHODS = new Set(["COD", "SIMULATED"]);
const mockOn = () =>
    process.env.NODE_ENV !== "production" && process.env.ENABLE_MOCK_PAYMENT === "true";
const supported = (code) => SUPPORTED_METHODS.has(String(code || "").toUpperCase());
module.exports = { mockOn, supported };
