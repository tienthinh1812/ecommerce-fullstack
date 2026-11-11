
const pool = require("../config/database");
const categories = require("../models/categoryModel");
const products = require("../models/productModel");
const withTransaction = require("../utils/withTransaction");
const { categoryBody, productBody } = require("../utils/catalogValidation");

// Danh mục nội thất
const categorySeeds = [
    ["B5 Phòng khách", "b5-phong-khach", "ACTIVE"],
    ["B5 Phòng ngủ", "b5-phong-ngu", "ACTIVE"],
    ["B5 Phòng bếp", "b5-phong-bep", "ACTIVE"],
    ["B5 Phòng làm việc", "b5-phong-lam-viec", "ACTIVE"],
    ["B5 Danh mục ẩn", "b5-danh-muc-an", "INACTIVE"]
];

// sku, name, category slug, original, sale, stock, status
const samples = [
    // Phòng khách
    ["B5-LIVING-01", "B5 Sofa hiện đại", "b5-phong-khach",
        "12000000.00", "10500000.00", 5, "ACTIVE"],
    ["B5-LIVING-02", "B5 Bàn trà gỗ", "b5-phong-khach",
        "3500000.00", "3000000.00", 8, "ACTIVE"],
    ["B5-LIVING-03", "B5 Kệ tivi", "b5-phong-khach",
        "5000000.00", "4500000.00", 4, "ACTIVE"],
    ["B5-LIVING-04", "B5 Tủ trang trí", "b5-phong-khach",
        "6500000.00", "6000000.00", 3, "ACTIVE"],
    // Phòng ngủ
    ["B5-BEDROOM-01", "B5 Giường ngủ gỗ", "b5-phong-ngu",
        "10000000.00", "9000000.00", 5, "ACTIVE"],
    ["B5-BEDROOM-02", "B5 Tủ quần áo", "b5-phong-ngu",
        "8500000.00", "7500000.00", 3, "ACTIVE"],
    ["B5-BEDROOM-03", "B5 Tab đầu giường", "b5-phong-ngu",
        "1800000.00", "1500000.00", 7, "ACTIVE"],
    ["B5-BEDROOM-04", "B5 Bàn trang điểm", "b5-phong-ngu",
        "4500000.00", "4000000.00", 4, "ACTIVE"],
    // Phòng bếp
    ["B5-KITCHEN-01", "B5 Bàn ăn gỗ", "b5-phong-bep",
        "7000000.00", "6500000.00", 6, "ACTIVE"],
    ["B5-KITCHEN-02", "B5 Ghế ăn", "b5-phong-bep",
        "1200000.00", "1000000.00", 20, "ACTIVE"],
    ["B5-KITCHEN-03", "B5 Tủ bếp", "b5-phong-bep",
        "15000000.00", "13500000.00", 2, "ACTIVE"],
    ["B5-KITCHEN-04", "B5 Kệ đựng gia vị", "b5-phong-bep",
        "800000.00", "800000.00", 10, "ACTIVE"],

    // Phòng làm việc
    ["B5-OFFICE-01", "B5 Bàn làm việc", "b5-phong-lam-viec",
        "4000000.00", "3500000.00", 8, "ACTIVE"],
    ["B5-OFFICE-02", "B5 Ghế văn phòng", "b5-phong-lam-viec",
        "2500000.00", "2200000.00", 0, "ACTIVE"],
    ["B5-OFFICE-03", "B5 Kệ sách", "b5-phong-lam-viec",
        "3000000.00", "2700000.00", 5, "INACTIVE"],
    ["B5-OFFICE-04", "B5 Tủ hồ sơ", "b5-phong-lam-viec",
        "5000000.00", "4500000.00", 2, "DISCONTINUED"],
    // Sản phẩm thuộc danh mục ẩn
    ["B5-HIDDENCAT-01", "B5 Bàn gỗ trang trí",
        "b5-danh-muc-an", "2000000.00", "1800000.00", 1, "ACTIVE"]
];
const seedSearch = async () => {
    try {
        if (process.env.NODE_ENV === "production") {
            throw new Error("Không chạy seeder demo trên production");
        }
        const counts = await withTransaction(async (db) => {
            const categoryIds = new Map();
            const created = {
                categories: 0,
                products: 0
            };
            // 1. Tạo danh mục nếu chưa tồn tại
            for (const [index, [name, slug, status]] of categorySeeds.entries()) {
                const [rows] = await db.execute(
                    "SELECT id FROM categories WHERE slug = ?",
                    [slug]
                );
                let id = rows[0]?.id;
                if (!id) {
                    id = await categories.insert(
                        categoryBody({
                            name,
                            slug,
                            status,
                            display_order: index
                        }),
                        db
                    );
                    created.categories += 1;
                }
                categoryIds.set(slug, id);
            }
            // 2. Tạo sản phẩm nếu SKU chưa tồn tại
            for (const [index, sample] of samples.entries()) {
                const [
                    sku,
                    name,
                    category,
                    original,
                    sale,
                    stock,
                    status
                ] = sample;

                const [rows] = await db.execute(
                    "SELECT id FROM products WHERE sku = ?",
                    [sku]
                );
                // Bỏ qua sản phẩm đã tồn tại
                if (rows.length) continue;

                const data = productBody({
                    categories_id: categoryIds.get(category),
                    sku,
                    name,
                    slug: sku.toLowerCase(),
                    original_price: original,
                    price: sale,
                    stock_quantity: stock,
                    status,
                    images: [
                        "https://placehold.co/800x600/png"
                    ]
                });
                const id = await products.insert(data, db);
                await products.replaceImages(
                    id,
                    data.images,
                    db
                );
                // Gán created_at cố định để kiểm tra sắp xếp newest
                const day = String(index + 1).padStart(2, "0");
                await db.execute(
                    "UPDATE products SET created_at = ? WHERE id = ?",
                    [`2026-01-${day} 10:00:00`, id]
                );

                created.products += 1;
            }
            return created;
        });
        console.log("Seed bộ lọc nội thất thành công:", counts);
    } catch (error) {
        console.error("Seed thất bại:", error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
};
seedSearch();
