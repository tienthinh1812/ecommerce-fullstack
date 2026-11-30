const priceText = (value) => {
    const number = Number(value);
    if (!Number.isFinite(number)) return "—";
    return `${Math.round(number).toLocaleString("vi-VN")}₫`;
};
export { priceText };
export default priceText;