const path = require("path");
const { mkdir, writeFile } = require("fs/promises");
const { randomUUID } = require("crypto");
const { buffer } = require("stream/consumers");

const imageDirectory = path.resolve(__dirname, "../../uploads/products");

const storeImage = async (buffer) => {
    const name = `${randomUUID()}.webp`;
    await mkdir(imageDirectory, { recursive: true });
    await writeFile(path.join(imageDirectory, name), buffer, { flag: "wx" });
    return name;
};
module.exports = {
    imageDirectory,
    storeImage
};