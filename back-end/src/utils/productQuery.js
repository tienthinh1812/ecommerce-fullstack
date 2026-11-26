const fail = (statusCode, message) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
};

const SORTS = Object.freeze({
    newest: "p.id DESC",
    price_asc: "p.price ASC, p.id ASC",
    price_desc: "p.price DESC, p.id ASC",
    name_asc: "p.name ASC, p.id ASC",
    name_desc: "p.name DESC, p.id ASC"
});
const ALLOWED = ["search", "category", "minPrice", "maxPrice",
    "inStock", "onSale", "sort", "page", "limit"];
const read = (query, key) => {
    const value = query[key];
    if (value === undefined) return undefined;
    if (typeof value !== "string") {
        fail(400, `${key} chỉ được xuất hiện một lần và phải là chuỗi`);
    }
    return value;
};

const positive = (value, fallback, max, key) => {
    if (value === undefined) return fallback;
    if (!/^[1-9]\d*$/.test(value) || Number(value) > max) {
        fail(400, `${key} phải là số nguyên từ 1 đến ${max}`);
    }
    return Number(value);
};
const price = (value, key) => {
    if (value === undefined) return undefined;
    if (!/^(0|[1-9]\d{0,9})(\.\d{1,2})?$/.test(value)) {
        fail(400, `${key} phải là số không âm, tối đa 10 số nguyên và 2 số lẻ`);
    }
    return value;
};
const cents = (value) => {
    const [whole, decimal = ""] = value.split(".");
    return BigInt(whole) * 100n + BigInt(decimal.padEnd(2, "0"));
};
const flag = (value, key) => {
    if (value === undefined) return undefined;
    if (!["0", "1"].includes(value)) fail(400, `${key} chỉ nhận 0 hoặc 1`);
    return value === "1";
};
const parseProductQuery = (query) => {
    if (Object.keys(query).some((key) => !ALLOWED.includes(key))) {
        fail(400, "Query có tham số không được hỗ trợ");
    }

    const values = Object.fromEntries(ALLOWED.map((key) => [key, read(query, key)]));

    const search = (values.search ?? "").trim();
    if ([...search].length > 100) fail(400, "search tối đa 100 ký tự");

    const sort = values.sort ?? "newest";
    if (!Object.hasOwn(SORTS, sort)) fail(400, "Kiểu sắp xếp không hợp lệ");

    const minPrice = price(values.minPrice, "minPrice");
    const maxPrice = price(values.maxPrice, "maxPrice");
    if (minPrice !== undefined && maxPrice !== undefined &&
        cents(minPrice) > cents(maxPrice)) {
        fail(400, "minPrice không được lớn hơn maxPrice");
    }

    let category;
    if (values.category !== undefined) {
        if (!/^[1-9]\d*$/.test(values.category) || Number(values.category) > 2147483647) {
            fail(400, "category phải là ID số nguyên dương");
        }
        category = Number(values.category);
    }

    const page = positive(values.page, 1, 1000000, "page");
    const limit = positive(values.limit, 12, 100, "limit");

    return {
        search, sort, minPrice, maxPrice, category, page, limit,
        offset: (page - 1) * limit,
        inStock: flag(values.inStock, "inStock"),
        onSale: flag(values.onSale, "onSale")
    };
};

module.exports = { SORTS, parseProductQuery };