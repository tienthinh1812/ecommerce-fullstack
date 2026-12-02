const productStatuses = ["active", "inactive", "out_of_stock"];
const categoryStatuses = ["active", "inactive", "pending"];

const read = (form) => {
    const data = new FormData(form);
    return (key) => String(data.get(key) ?? "").trim();
};

const text = (value, max, optional = false) => {
    if ((!optional && !value) || [...value].length > max) {
        throw new Error(`Nội dung cần ${optional ? "0" : "1"} đến ${max} ký tự.`);
    }
    return value || null;
};

const integer = (value, positive = false) => {
    if (!/^(0|[1-9]\d*)$/.test(value) || Number(value) > 2147483647 ||
        (positive && Number(value) === 0)) throw new Error("Số nguyên không hợp lệ.");
    return Number(value);
};

const url = (value) => {
    let parsed;
    try { parsed = new URL(value); }
    catch { throw new Error("Có dòng ảnh không phải URL hợp lệ."); }
    if (!["http:", "https:"].includes(parsed.protocol) || value.length > 500) {
        throw new Error("Ảnh cần URL http hoặc https, tối đa 500 ký tự.");
    }
    return value;
};

const slug = (value, max) => {
    text(value, max);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
        throw new Error("Slug dùng chữ thường không dấu, số và dấu gạch nối.");
    }
    return value;
};

const cents = (value) => {
    if (!/^(0|[1-9]\d{0,12})(\.\d{1,2})?$/.test(value)) {
        throw new Error("Giá là số không âm, tối đa 13 số nguyên và 2 số lẻ, dùng dấu chấm.");
    }
    const [whole, decimal = ""] = value.split(".");
    return BigInt(whole) * 100n + BigInt(decimal.padEnd(2, "0"));
};

const status = (value, allowed) => {
    if (!allowed.includes(value)) throw new Error("Trạng thái không hợp lệ.");
    return value;
};

const splitImages = (imagesText) =>
    imagesText.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);

const productBody = (form, imagesText, product, categories) => {
    const get = read(form);
    const sale = get("price");
    const original = get("original_price");
    cents(sale);
    if (original && cents(sale) > cents(original)) {
        throw new Error("Giá bán không được lớn hơn giá gốc.");
    }
    if (original) cents(original);

    const images = splitImages(imagesText);
    if (images.length > 10 || new Set(images).size !== images.length) {
        throw new Error("Tối đa 10 ảnh, không trùng URL.");
    }
    images.forEach(url);

    const category = integer(get("categories_id") || "0", true);
    if (!categories.some((item) => Number(item.id) === category)) {
        throw new Error("Hãy chọn danh mục.");
    }

    return {
        categories_id: category,
        sku: text(get("sku"), 50),
        name: text(get("name"), 200),
        slug: slug(get("slug"), 220),
        description: text(get("description"), 500, true),
        price: sale,
        original_price: original || null,
        material: text(get("material"), 100, true),
        stock_quantity: integer(get("stock_quantity")),
        status: status(get("status"), productStatuses),
        images,
        ...(product ? { expected_stock_quantity: Number(product.stock_quantity) } : {})
    };
};

const categoryBody = (form) => {
    const get = read(form);
    return {
        name: text(get("name"), 100),
        slug: slug(get("slug"), 150),
        status: status(get("status"), categoryStatuses)
    };
};

export { productBody, categoryBody, splitImages };
