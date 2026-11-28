const {fail} = require("../utils/catalogHelpers")

const object = (body, allowed, required) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    fail(400, "Body phải là một JSON object");
  }
  if (Object.keys(body).some((key) => !allowed.includes(key))) {
    fail(400, "Body có trường không được phép cập nhật");
  }
  if (required.some((key) => !Object.hasOwn(body, key))) {
    fail(400, "Thiếu trường bắt buộc");
  }
};
const text = (value, max, field, optional = false) => {
  if (optional && (value === undefined || value === null)) return null;
  if (typeof value !== "string") fail(400, `${field} phải là chuỗi`);
  const result = value.trim();
  if ((!optional && !result) || [...result].length > max) {
    fail(400, `${field} rỗng hoặc vượt quá ${max} ký tự`);
  }
  return result || null;
};
const phone = (v) => typeof v === "string" && /^\+?[0-9]{10,15}$/.test(v.trim());
const integer = (value, field) => {
  if (!Number.isInteger(value) || value < 0 || value > 2147483647) {
    fail(400, `${field} phải là số nguyên không âm hợp lệ`);
  }
  return value;
};

const bodyAddress = (body) => {
    const field = ["recipient_name", "phone", "province", "district", "ward", "street_address", "is_default"]
    object(body, field, ["recipient_name", "phone", "province", "district", "ward", "street_address", "is_default"]);
    if(!phone(body.phone)) fail(400, "Số điện thoại không hợp lệ")
    return {
        recipient_name: text(body.recipient_name, 50, "recipient name"),
        phone: body.phone,
        province: text(body.province, 50, "province"),
        district: text(body.district, 50, "district"),
        ward: text(body.ward, 50, "ward"),
        street_address: text(body.street_address, 100, "street_address"),
        is_default: (() => {
            const value = integer(body.is_default, "is_default");
            if (value !== 0 && value !== 1) fail(400, "is_default chỉ nhận 0 hoặc 1");
            return value;
        })()
    }
}

module.exports = {bodyAddress}