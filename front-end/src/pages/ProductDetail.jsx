import { useState } from "react";
import { Button } from "primereact/button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFacebookF, faTwitter, faLinkedinIn, faPinterestP } from "@fortawesome/free-brands-svg-icons";
import bookSelf from "../images/bookself.jpg";
import bookSelf1 from "../images/bookself1.jpg";
import bookSelf2 from "../images/bookself2.jpg";
import bookSelf3 from "../images/bookself3.jpg";
import Banner from "../components/common/Banner";
const ProductDetail = () => {
    const images = [
        bookSelf,
        bookSelf1,
        bookSelf2,
        bookSelf3,

    ];
    const [activeImage, setActiveImage] = useState(images[0]);
    const prevImage = () => {
        const index = images.indexOf(activeImage);
        setActiveImage(images[(index - 1 + images.length) % images.length]);
    };

    const nextImage = () => {
        const index = images.indexOf(activeImage);
        setActiveImage(images[(index + 1) % images.length]);
    };
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState("description");
    return (
        <>
            <Banner title="Chi tiết sản phẩm" />
            <div className="max-w-7xl mx-auto px-6 py-10">

                {/* Top */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-14">

                    {/* LEFT */}
                    <div>

                        <div className="relative border bg-white">

                            <img
                                src={activeImage}
                                alt=""
                                className="w-full h-[500px] object-contain"
                            />
                            <Button
                                className="absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 
                                rounded-full 
                                border 
                                bg-white 
                                hover:bg-gray-100"
                                onClick={prevImage}
                            >
                                <i className="pi pi-angle-left"></i>
                            </Button>

                            <Button
                                className="absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 
                                rounded-full 
                                border 
                                bg-white 
                                hover:bg-gray-100"
                                onClick={nextImage}
                            >
                                <i className="pi pi-angle-right"></i>
                            </Button>

                        </div>

                        {/* Thumbnail */}

                        <div className="flex gap-3 mt-4">

                            {images.map((img, index) => (

                                <div
                                    key={index}
                                    onClick={() => setActiveImage(img)}
                                    className={`cursor-pointer border p-2 w-24 h-24 flex items-center justify-center
                                        ${activeImage === img
                                            ? "border-black"
                                            : "border-gray-200"
                                        }`}
                                >
                                    <img
                                        src={img}
                                        className="w-full h-full object-contain"
                                        alt=""
                                    />
                                </div>

                            ))}

                        </div>

                    </div>

                    {/* RIGHT */}

                    <div className="flex flex-col">

                        {/* Title */}
                        <h1 className="text-[52px] font-bold leading-tight text-black">
                            Bella 100" Library Bookcase Rack
                        </h1>

                        {/* Price */}
                        <div className="flex items-center gap-4 mt-6">

                            <span className="text-gray-400 text-3xl line-through">
                                1,500,000₫
                            </span>

                            <span className="text-3xl text-black">
                                1,450,000₫
                            </span>

                        </div>

                        {/* Description */}

                        <p className="mt-10 text-gray-500 leading-10 text-[26px]">
                            Bella 100" Library Bookcase Rack là mẫu tủ sách cao cấp với thiết kế cổ điển pha nét hiện đại, sở hữu nhiều ngăn kệ mở, tủ kính và ngăn kéo tiện dụng, giúp lưu trữ và trưng bày sách, đồ trang trí hoặc vật dụng cá nhân một cách gọn gàng.
                        </p>
                        <div className="mt-14">

                            <p className="text-[26px]">
                                <span className="font-semibold text-black">
                                    Mã:
                                </span>{" "}
                                blox-fr-02
                            </p>

                            <p className="text-[26px] mt-6">
                                <span className="font-semibold text-black">
                                    Danh mục:
                                </span>{" "}
                                Kệ & Tủ sách, Tủ đồ
                            </p>

                        </div>

                        {/* Share */}

                        <div className="flex items-center gap-8 mt-10">

                            <span className="text-[26px]">
                                Chia sẻ:
                            </span>

                            <FontAwesomeIcon icon={faFacebookF} className="text-xl cursor-pointer hover:text-red-600 transition" />

                            <FontAwesomeIcon icon={faTwitter} className="text-xl cursor-pointer hover:text-red-600 transition" />

                            <FontAwesomeIcon icon={faLinkedinIn} className="text-xl cursor-pointer hover:text-red-600 transition" />

                            <FontAwesomeIcon icon={faPinterestP} className="text-xl cursor-pointer hover:text-red-600 transition" />
                        </div>

                        {/* Quantity */}

                        <div className="flex items-center gap-8 mt-12">

                            <div className="flex items-center">

                                <Button
                                    className="w-14 h-14 text-3xl"
                                    onClick={() => quantity > 1 && setQuantity(quantity - 1)}
                                >
                                    -
                                </Button>

                                <div
                                    className="w-16 
                                    h-16 bg-gray-100 
                                    flex items-center 
                                    justify-center 
                                    text-xl"
                                >
                                    {quantity}
                                </div>

                                <Button
                                    className="w-14 h-14 text-3xl"
                                    onClick={() => setQuantity(quantity + 1)}
                                >
                                    +
                                </Button>

                            </div>

                            <Button
                                className="bg-black text-white
                                uppercase font-bold
                                px-14
                                h-16
                                hover:bg-gray-400
                                transition"
                            >
                                THÊM VÀO GIỎ HÀNG
                            </Button>

                        </div>

                    </div>

                </div>


                {/* Tabs */}
                <div className="mt-16">

                    <div className="flex gap-6 mb-12">

                        <Button
                            onClick={() => setActiveTab("description")}
                            className={`w-44 h-16 border transition
            ${activeTab === "description"
                                    ? "bg-black text-white"
                                    : "bg-white hover:bg-gray-100"
                                }`}
                        >
                            MÔ TẢ
                        </Button>

                        <Button
                            onClick={() => setActiveTab("info")}
                            className={`w-72 h-16 border transition
            ${activeTab === "info"
                                    ? "bg-black text-white"
                                    : "bg-white hover:bg-gray-100"
                                }`}
                        >
                            THÔNG TIN BỔ SUNG
                        </Button>

                        <Button
                            onClick={() => setActiveTab("review")}
                            className={`w-56 h-16 border transition
            ${activeTab === "review"
                                    ? "bg-black text-white"
                                    : "bg-white hover:bg-gray-100"
                                }`}
                        >
                            ĐÁNH GIÁ (0)
                        </Button>

                    </div>

                    {/* DESCRIPTION */}

                    {activeTab === "description" && (

                        <div>

                            <h1 className="text-6xl font-light mb-8">
                                Mô tả sản phẩm
                            </h1>

                            <p className="text-gray-500 leading-10 text-xl">
                                Bella 100" Library Bookcase Rack là mẫu tủ sách cao cấp với thiết kế cổ điển pha nét hiện đại, sở hữu nhiều ngăn kệ mở, tủ kính và ngăn kéo tiện dụng,
                                giúp lưu trữ và trưng bày sách, đồ trang trí hoặc vật dụng cá nhân một cách gọn gàng. Bề mặt hoàn thiện tông xám giả cổ cùng tay nắm kim loại mang đến vẻ đẹp sang trọng,
                                tinh tế, phù hợp cho phòng khách, phòng làm việc hoặc thư viện gia đình.
                            </p>

                        </div>

                    )}

                    {/* INFO */}

                    {activeTab === "info" && (

                        <div>

                            <h1 className="text-6xl font-light mb-10">
                                Thông tin bổ sung
                            </h1>

                            <table className="w-full border-y">

                                <tbody>

                                    <tr className="border-b">

                                        <td className="w-48 p-5 font-semibold">
                                            Màu sắc
                                        </td>

                                        <td className="p-5 text-gray-500">
                                            Xám
                                        </td>

                                    </tr>

                                </tbody>

                            </table>

                        </div>

                    )}

                    {/* REVIEW */}

                    {activeTab === "review" && (

                        <div className="space-y-6">

                            <h2 className="text-4xl">
                                Đánh giá
                            </h2>

                            <p className="text-gray-500">
                                Chưa có đánh giá nào.
                            </p>

                            <p>
                                Hãy là người đầu tiên nhận xét
                                <strong>
                                    {" "}
                                    "Bella 100'' Library Bookcase Rack"
                                </strong>
                            </p>

                            <p className="text-gray-500">
                                Email của bạn sẽ không được hiển thị công khai.
                                Các trường bắt buộc được đánh dấu *
                            </p>

                            <div>

                                <label>Tên *</label>

                                <input
                                    className="w-full h-14 border mt-2 px-4"
                                />

                            </div>

                            <div>

                                <label>Email *</label>

                                <input
                                    className="w-full h-14 border mt-2 px-4"
                                />

                            </div>

                            <div>

                                <label>Đánh giá của bạn *</label>

                                <div className="text-red-500 text-2xl mt-2">
                                    ☆ ☆ ☆ ☆ ☆
                                </div>

                            </div>

                            <div>

                                <label>Nhận xét của bạn *</label>

                                <textarea
                                    rows={5}
                                    className="w-full border mt-2 p-4"
                                />

                            </div>

                            <Button className="bg-black text-white px-10 py-4 hover:bg-neutral-800 transition">
                                GỬI ĐI
                            </Button>
                        </div>
                    )}

                </div>

            </div>
        </>
    );
}

export default ProductDetail;

