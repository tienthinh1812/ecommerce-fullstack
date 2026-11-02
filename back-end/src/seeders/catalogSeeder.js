const pool = require("../config/database");
const categories = require("../models/categoryModel");
const products = require("../models/productModel");
const withTransaction = require("../utils/withTransaction");
const { categoryBody, productBody } = require("../utils/catalogValidation");
const categorySeeds = [
    { name: "Bàn ghế", slug: "ban-ghe", status: "active" },
    { name: "Giường ngủ", slug: "giuong-ngu", status: "active" },
    { name: "Tủ quần áo", slug: "tu-quan-ao", status: "active" },
    { name: "Sofa", slug: "sofa", status: "active" },
    { name: "Bàn ăn", slug: "ban-an", status: "active" },
];
const productSeeds = [
    {
        category: "ban-ghe",
        name: "Bàn làm việc gỗ tự nhiên",
        slug: "ban-lam-viec-go-tu-nhien",
        description: "Bàn làm việc bằng gỗ tự nhiên, thiết kế hiện đại.",
        price: 2500000,
        original: 3000000,
        material: "Gỗ tự nhiên",
        stock: 20,
        status: "active",
    },
    {
        category: "giuong-ngu",
        name: "Giường ngủ gỗ sồi",
        slug: "giuong-ngu-go-soi",
        description: "Giường ngủ gỗ sồi chắc chắn, phù hợp phòng ngủ hiện đại.",
        price: 6500000,
        original: 7500000,
        material: "Gỗ sồi",
        stock: 10,
        status: "active",
    },
    {
        category: "tu-quan-ao",
        name: "Tủ quần áo 3 cánh",
        slug: "tu-quan-ao-3-canh",
        description: "Tủ quần áo 3 cánh với không gian lưu trữ rộng rãi.",
        price: 4200000,
        original: 4800000,
        material: "Gỗ công nghiệp MDF",
        stock: 8,
        status: "active",
    },
    {
        category: "sofa",
        name: "Sofa phòng khách hiện đại",
        slug: "sofa-phong-khach-hien-dai",
        description: "Sofa phòng khách thiết kế hiện đại, mang lại cảm giác thoải mái.",
        price: 8500000,
        original: 9500000,
        material: "Vải và gỗ",
        stock: 5,
        status: "active",
    },
    {
        category: "ban-an",
        name: "Bộ bàn ăn 6 ghế",
        slug: "bo-ban-an-6-ghe",
        description: "Bộ bàn ăn dành cho gia đình, gồm một bàn và sáu ghế.",
        price: 5500000,
        original: 6200000,
        material: "Gỗ cao su",
        stock: 0,
        status: "out_of_stock",
    },
];
const seedCatalog = async () => {
    try {
        if (process.env.NODE_ENV === "production") {
            throw new Error("Không seed dữ liệu demo trên production");
        }
        const counts = await withTransaction(async (db) => {
            let categoryCount = 0;
            let productCount = 0;
            const categoryIds = new Map();
            // 1. Seed danh mục
            for (const item of categorySeeds) {
                const [rows] = await db.execute(
                    "SELECT id FROM categories WHERE slug = ?",
                    [item.slug]
                );
                let id = rows[0]?.id;

                if (!id) {
                    const [result] = await db.execute(
                        `INSERT INTO categories (name, slug)
                         VALUES (?, ?)`,
                        [item.name, item.slug]
                    );

                    id = result.insertId;
                    categoryCount++;
                }
                categoryIds.set(item.slug, id);
            }
            // 2. Seed sản phẩm
            for (const item of productSeeds) {
                // Tìm sản phẩm đã tồn tại theo slug
                const [rows] = await db.execute(
                    "SELECT id FROM products WHERE slug = ?",
                    [item.slug]
                );

                // Không tạo lại sản phẩm đã tồn tại
                if (rows.length > 0) {
                    continue;
                }
                // Tìm ID danh mục tương ứng
                const categoryId = categoryIds.get(item.category);
                if (!categoryId) {
                    throw new Error(
                        `Không tìm thấy danh mục: ${item.category}`
                    );
                }
                // Thêm sản phẩm theo đúng cấu trúc bảng products
                const [result] = await db.execute(
                    `INSERT INTO products (
                        categories_id,
                        name,
                        slug,
                        description,
                        price,
                        original_price,
                        material,
                        stock_quantity,
                        status
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        categoryId,
                        item.name,
                        item.slug,
                        item.description ?? null,
                        item.price,
                        item.original ?? null,
                        item.material ?? null,
                        item.stock,
                        item.status,
                    ]
                );

                const productId = result.insertId;

                // Thêm ảnh mẫu cho sản phẩm
                await db.execute(
                    `INSERT INTO product_images (
                        product_id,
                        image_url,
                        is_primary,
                        sort_order
                    ) VALUES (?, ?, ?, ?)`,
                    [
                        productId,
                        "https://placehold.co/800x600/png",
                        true,
                        0,
                    ]
                );

                productCount++;
            }

            return {
                categoryCount,
                productCount,
            };
        });

        console.log("Seed danh mục và sản phẩm thành công:", counts);
    } catch (error) {
        console.error("Seed thất bại:", error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
};

seedCatalog();
