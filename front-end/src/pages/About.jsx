import { Link } from "react-router-dom";
import { TabView, TabPanel } from "primereact/tabview";
import Banner from "../components/common/Banner";
import aboutRoom from "../images/about-room.jpg";
import livingDark from "../images/2069.jpg";
import livingLight from "../images/blog.jpg";

const highlights = [
    "Nội thất chất lượng",
    "Không gian sống lý tưởng",
    "Thiết kế hiện đại và sang trọng",
    "Giá thành hợp lý"
];

const commitments = [
    {
        title: "Miễn phí vận chuyển",
        desc: "Mona Furniture giao hàng nhanh gọn và miễn phí cho các đơn hàng đủ điều kiện."
    },
    {
        title: "Đổi trả dễ dàng",
        desc: "Quy trình đổi trả nhanh chóng, minh bạch để bạn yên tâm khi mua sắm."
    },
    {
        title: "Bảo hành uy tín",
        desc: "Cam kết bảo hành sản phẩm đúng tiêu chuẩn và hỗ trợ tận tình sau bán hàng."
    }
];

const tabCopy = [
    {
        header: "Về chúng tôi",
        text: "Với nhiều năm kinh nghiệm trong lĩnh vực nội thất, Mona Furniture luôn mang đến những sản phẩm chất lượng cao cùng dịch vụ chuyên nghiệp, từ khâu tư vấn đến lúc sản phẩm được đặt vào đúng chỗ trong ngôi nhà của bạn.",
        points: ["Nội thất cao cấp cho gia đình và doanh nghiệp", "Nâng tầm không gian sống"]
    },
    {
        header: "Mục tiêu",
        text: "Chúng tôi muốn mỗi không gian, dù là phòng khách, phòng ăn hay văn phòng, đều tiện nghi và hợp với phong cách của người sử dụng, không phải chạy theo trào lưu nhất thời.",
        points: ["Thiết kế hợp xu hướng", "Giá thành hợp lý cho nhiều nhu cầu"]
    },
    {
        header: "Chất lượng",
        text: "Sản phẩm được chọn lọc kỹ về chất liệu và hoàn thiện, đi kèm chính sách bảo hành rõ ràng để bạn dùng lâu dài và yên tâm.",
        points: ["Đảm bảo chất lượng", "Bảo hành đúng tiêu chuẩn"]
    }
];

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500";
const headerClass = "[&.p-highlight_a]:border-black [&.p-highlight_a]:font-semibold [&.p-highlight_a]:text-black";
const headerLink = `block pb-3 -mb-px border-b-2 border-transparent text-gray-500 hover:text-black no-underline cursor-pointer ${focus}`;

const About = () => (
    <>
        <Banner title="Giới thiệu" />

        {/* Giới thiệu chung */}
        <section className="container py-16 lg:py-24">
            <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-12 lg:gap-20 items-center">
                <div>
                    <p className="text-red-500 font-medium">Mona Furniture</p>
                    <h2 className="mt-4 text-4xl lg:text-5xl font-bold leading-tight tracking-tight">
                        Thiết kế nội thất phù hợp với mọi nhu cầu
                    </h2>
                    <p className="mt-6 text-lg text-gray-600 leading-8 max-w-xl">
                        Lựa chọn sản phẩm theo nhu cầu và sở thích cá nhân. Với Mona Furniture,
                        bạn có thể tạo dựng không gian sống đẹp và tiện nghi nhất.
                    </p>

                    <ul className="mt-10 grid sm:grid-cols-2 border-t border-gray-300">
                        {highlights.map((item) => (
                            <li key={item} className="flex items-center gap-3 py-4 border-b border-gray-300 sm:odd:pr-6">
                                <i className="pi pi-check text-red-500" aria-hidden="true"></i>
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>

                    <Link to="/products"
                        className={`inline-block mt-10 px-10 py-3 bg-black text-white font-semibold hover:bg-red-500 transition ${focus}`}>
                        Xem sản phẩm
                    </Link>
                </div>

                <div className="relative pb-10 pl-0 sm:pl-10">
                    <img src={aboutRoom} alt="Phòng ngủ với giường bọc nệm và tủ đầu giường tối màu"
                        className="w-full aspect-4/3 object-cover" />
                    <div className="absolute left-0 bottom-0 bg-black text-white px-8 py-6">
                        <p className="text-5xl font-bold leading-none tabular-nums">26+</p>
                        <p className="mt-2 text-sm text-gray-300">Năm kinh nghiệm</p>
                    </div>
                </div>
            </div>
        </section>

        {/* Cam kết: bảng kê ba mục */}
        <section className="bg-gray-100 py-16 lg:py-24">
            <div className="container">
                <h2 className="text-3xl lg:text-4xl font-bold tracking-tight">Cam kết khi mua hàng</h2>
                <div className="mt-10 grid md:grid-cols-3 gap-x-10 gap-y-10">
                    {commitments.map((item, index) => (
                        <article key={item.title} className="border-t-2 border-black pt-6">
                            <p className="text-sm font-semibold text-red-500 tabular-nums">
                                {String(index + 1).padStart(2, "0")}
                            </p>
                            <h3 className="mt-3 text-xl font-semibold">{item.title}</h3>
                            <p className="mt-3 text-gray-600 leading-7">{item.desc}</p>
                        </article>
                    ))}
                </div>
            </div>
        </section>

        {/* Không gian sống */}
        <section className="container py-16 lg:py-24">
            <div className="grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-6">
                <img src={livingDark} alt="Phòng khách tông tối với sofa xám và cây xanh"
                    className="w-full h-full min-h-64 object-cover" />
                <div className="grid gap-6 content-between">
                    <img src={livingLight} alt="Phòng khách sáng với sofa và ghế bành màu pastel"
                        className="w-full object-cover" />
                    <div>
                        <p className="text-red-500 font-medium">Nội thất hơn 10 năm</p>
                        <h2 className="mt-3 text-3xl font-bold tracking-tight leading-tight">
                            Nội thất đẹp mắt cho gia đình và doanh nghiệp
                        </h2>
                    </div>
                </div>
            </div>
        </section>

        {/* Về chúng tôi, Mục tiêu, Chất lượng */}
        <section className="container pb-16 lg:pb-24">
            <TabView renderActiveOnly={false}
                panelContainerClassName="pt-8 [&>.p-hidden]:hidden"
                pt={{
                    nav: { className: "flex flex-wrap gap-x-8 gap-y-2 m-0 p-0 list-none border-b border-gray-300" },
                    inkbar: { className: "hidden" }
                }}>
                {tabCopy.map((tab) => (
                    <TabPanel key={tab.header} header={tab.header} headerClassName={headerClass}
                        pt={{ headerAction: { className: headerLink } }}>
                        <div className="grid md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-8 md:gap-16">
                            <p className="text-lg text-gray-600 leading-8">{tab.text}</p>
                            <ul className="border-t border-gray-300 self-start">
                                {tab.points.map((point) => (
                                    <li key={point} className="flex items-center gap-3 py-4 border-b border-gray-300">
                                        <i className="pi pi-check text-red-500" aria-hidden="true"></i>
                                        <span>{point}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </TabPanel>
                ))}
            </TabView>

        </section>

        {/* Lời kêu gọi */}
        <section className="bg-black text-white py-16">
            <div className="container flex flex-wrap items-center justify-between gap-6">
                <h2 className="text-3xl lg:text-4xl font-bold tracking-tight max-w-2xl">
                    Cùng Mona Furniture làm đẹp không gian sống của bạn
                </h2>
                <Link to="/products"
                    className={`px-10 py-3 bg-white text-black font-semibold hover:bg-red-500 hover:text-white transition ${focus}`}>
                    Khám phá bộ sưu tập
                </Link>
            </div>
        </section>
    </>
);

export default About;
