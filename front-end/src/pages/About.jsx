import { Card } from 'primereact/card';
import { Button } from "primereact/button";
import { Divider } from "primereact/divider";
import aboutRoom from "../images/about-room.jpg";
import chairDark from "../images/chair-dark.png";
import Banner from '../components/common/Banner';


const About = () => {
    const features = [
        {
            title: "Miễn Phí Vận Chuyển",
            desc: "Mona Furniture mang đến dịch vụ giao hàng nhanh gọn và miễn phí cho các đơn hàng đủ điều kiện.",
            image: chairDark,
        },
        {
            title: "Chính Sách Đổi Trả Dễ Dàng",
            desc: "Đổi trả nhanh chóng, minh bạch giúp khách hàng yên tâm khi mua sắm.",
            image: chairDark,
        },
        {
            title: "Chính Sách Bảo Hành Uy Tín",
            desc: "Cam kết bảo hành sản phẩm đúng tiêu chuẩn và hỗ trợ tận tình.",
            image: chairDark,
        },
    ];
    return (
        <>
            <Banner title="Giới thiệu" />
            {/* About */}
            <div className="container mx-auto py-16 px-4">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                    <div className="relative">
                        <img
                            src={aboutRoom}
                            alt="About"
                            className="rounded-lg shadow-lg w-full"
                        />

                        <Card className="absolute top-6 left-6 w-24 text-center shadow-xl">
                            <h2 className="text-3xl font-bold">26+</h2>
                            <p className="text-sm text-gray-500">Năm kinh nghiệm</p>
                        </Card>
                    </div>
                    {/* Content */}
                    <div>
                        <span className="border border-black px-4 py-1 text-sm font-semibold">
                            Mona Furniture
                        </span>
                        <h2 className="text-4xl font-bold mt-5 leading-tight">
                            Thiết kế nội thất
                            <br />
                            phù hợp với mọi nhu cầu
                        </h2>
                        <p className="text-gray-600 mt-6 leading-7">
                            Lựa chọn sản phẩm theo nhu cầu và sở thích cá nhân. Với Mona
                            Furniture, bạn có thể tạo dựng không gian sống mỹ và tiện nghi
                            nhất.
                        </p>
                        <div className="space-y-4 mt-8">
                            <div className="flex items-center gap-3">
                                <i className="pi pi-check-circle text-green-500 text-xl"></i>
                                <span>Nội thất chất lượng</span>
                            </div>

                            <div className="flex items-center gap-3">
                                <i className="pi pi-check-circle text-green-500 text-xl"></i>
                                <span>Không gian sống lý tưởng</span>
                            </div>

                            <div className="flex items-center gap-3">
                                <i className="pi pi-check-circle text-green-500 text-xl"></i>
                                <span>Thiết kế hiện đại và sang trọng</span>
                            </div>

                            <div className="flex items-center gap-3">
                                <i className="pi pi-check-circle text-green-500 text-xl"></i>
                                <span>Giá thành hợp lý</span>
                            </div>
                        </div>
                    </div>

                    <Divider />
                </div>
                <div className="container">
                    {/* Company */}
                    <section className="container mx-auto py-14 px-4">
                        <span className="bg-black text-white px-4 py-1 text-sm rounded">
                            Nội Thất Hơn 10 Năm
                        </span>

                        <h2 className="text-4xl font-bold mt-5">
                            Sản Xuất Nội Thất Đẹp Mắt
                            <br />
                            Cho Doanh Nghiệp Của Bạn
                        </h2>

                        <div className="flex gap-3 mt-8">
                            <Button
                                label="About Us"
                                className="bg-black border-black text-white px-5 py-2 transition-all duration-300 hover:bg-gray-800 hover:border-gray-800 hover:-translate-y-1 hover:shadow-lg"
                            />
                            <Button
                                label="Objective"
                                className="border border-gray-300 text-black px-5 py-2  transition-all duration-300 hover:bg-black hover:text-white hover:border-black hover:-translate-y-1"
                            />

                            <Button
                                label="Excellent"
                                className=" border border-gray-300 text-black px-5 py-2 transition-all duration-300 hover:bg-black hover:text-white hover:border-black hover:-translate-y-1"
                            />
                        </div>

                        <p className="text-gray-600 mt-8 leading-8">
                            Với nhiều năm kinh nghiệm trong lĩnh vực nội thất, Mona Furniture luôn
                            mang đến những sản phẩm chất lượng cao cùng dịch vụ chuyên nghiệp.
                        </p>

                        <div className="grid md:grid-cols-2 gap-6 mt-10">
                            <ul className="space-y-3">
                                <li>✔ Nội thất cao cấp cho doanh nghiệp</li>
                                <li>✔ Nâng tầm không gian sống</li>
                            </ul>

                            <ul className="space-y-3">
                                <li>✔ Thiết kế hợp xu hướng</li>
                                <li>✔ Đảm bảo chất lượng</li>
                            </ul>
                        </div>
                    </section>
                </div>
                <div className="container">
                    {/* Services */}
                    <section className="bg-gray-50 py-20">
                        <div className="container mx-auto px-4">
                            <div className="grid md:grid-cols-3 gap-20">
                                {features.map((item, index) => (
                                    <Card
                                        key={index}
                                        className="h-full rounded-none border-none text-center shadow-sm hover:shadow-lg transition-all"
                                    >
                                        <img
                                            src={item.image}
                                            alt={item.title}
                                            className=" mx-auto h-40 object-contain"
                                        />

                                        <h3 className="text-xl font-semibold">{item.title}</h3>

                                        <p className="text-gray-500 mt-4 leading-7">
                                            {item.desc}
                                        </p>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    </section>
                </div>

            </div>
        </>
    );
}

export default About;