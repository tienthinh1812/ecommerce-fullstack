const sharp = require("sharp");
const { storeImage } = require("../utils/imageStorage");
const { fail } = require("../utils/catalogHelpers");

const upload = async (file) => {
    if (!file) fail(400, "Cần gửi một tệp ở field image");
    const base = process.env.UPLOAD_PUBLIC_BASE_URL;
    let parsed;
    try { parsed = new URL(base); }
    catch { throw new Error("UPLOAD_PUBLIC_BASE_URL chưa hợp lệ"); }
    if (!["http:", "https:"].includes(parsed.protocol) ||
        parsed.search || parsed.hash || parsed.username || parsed.password) {
        throw new Error("UPLOAD_PUBLIC_BASE_URL phải là URL công khai hợp lệ");
    }

    let output;
    try {
        const image = sharp(file.buffer, { limitInputPixels: 16777216 });
        const meta = await image.metadata();
        if (!["jpeg", "png", "webp"].includes(meta.format) || (meta.pages ?? 1) > 1) {
            fail(400, "Chỉ nhận ảnh JPEG PNG WebP tĩnh");
        }
        output = await image.rotate().resize({
            width: 1600, height: 1600,
            fit: "inside", withoutEnlargement: true
        }).webp({ quality: 85 }).toBuffer();
    } catch (error) {
        if (error.statusCode === 400) throw error;
        fail(400, "Ảnh hỏng hoặc vượt giới hạn 16 triệu pixel");
    }
    const name = await storeImage(output);
    return { url: `${base.replace(/\/$/, "")}/uploads/products/${name}` };
};
module.exports = { upload };