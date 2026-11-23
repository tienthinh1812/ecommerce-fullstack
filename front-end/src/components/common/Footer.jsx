import { faCouch, faEnvelope, faPhone } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link } from "react-router-dom";

const Footer = () => {
    const routes = { 'Trang chủ': '/', 'Giới thiệu': '/about', 'Sản phẩm': '/product-detail', 'Tin tức': '/news' }
    const footerMenu = [
        { title: 'danh mục', menu: ['Trang chủ', 'Giới thiệu', 'Sản phẩm', 'Tin tức', 'Liên hệ'] },
        { title: 'liên kết', menu: ['Tables and chairs', 'Platform rocker', 'Storage and Units', 'Furniture Components', 'Sleeping and bedrooms'] },
        { title: 'chính sách', menu: ['Support Center', 'Term & Conditions', 'Shipping', 'Privacy Policy', 'Help'] },
    ]
    return (
        <>
            <div className="bg-gray-100">
                <div className="container pb-15 pt-25">
                    <div className="grid xl:grid-cols-12">
                        <div className="mb-3 col-span-5">
                            <div className="text-2xl mb-5">
                                <Link to={"/"}>
                                    <FontAwesomeIcon icon={faCouch} className="mr-3" />
                                    <span className="font-medium">Bloxic</span>
                                </Link>
                            </div>
                            <p className="mb-5">4517 Washington Ave. Manchester, Kentucky <br /> 39495 ashington Ave. Manchester,
                            </p>
                            <div className="text-red-500 mb-5">
                                <FontAwesomeIcon icon={faEnvelope} className="text-black text-2xl mr-2" />
                                <a href="mailto:abc@gmail.com">
                                    abc@gmail.com
                                </a>
                            </div>
                            <div className="text-red-500">
                                <FontAwesomeIcon icon={faPhone} className="text-black text-2xl mr-2" />
                                <a href="tel:+840911234567">(+84) 091-123-4567</a>
                            </div>
                        </div>
                        <div className="grid grid-cols-3 col-span-7">
                            {
                                footerMenu.map(item => (
                                    <div className="capitalize" key={item.title}>
                                        <h1 className="text-2xl mb-5">{item.title}</h1>
                                        <ul>
                                            {
                                                item.menu.map(m => (
                                                    <li className="mb-3" key={m}>
                                                        <Link to={routes[m] ?? "#"} className="hover:text-red-500 transition duration-500 ease-in-out">{m}</Link>
                                                    </li>
                                                ))
                                            }
                                        </ul>
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                </div>
                <div className="container py-5 ">
                    <p className="text-center border-t pt-3 border-gray-300">
                        © Được lập trình bởi <span className="text-red-500">Nguyễn Tiến Thịnh & Dương Minh Quang</span>
                    </p>
                </div>
            </div>

        </>
    );
}

export default Footer;