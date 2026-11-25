import { faBagShopping, faBars, faCouch, faGift, faHeadphones, faHeart, faLocationDot, faLock, faPhone, faSearch, faTruckFast, faUser } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useState } from "react";
import { Link } from "react-router-dom";

const Header = () => {
    const mainMenu = ['Trang chủ', 'Giới thiệu', 'Sản phẩm', 'Tin tức', 'Liên hệ']

    const [focused, setFocused] = useState(false);

    const [menuMobile, setMenuMobile] = useState(false);


    return (
        <>
            <div className="container flex items-center relative justify-between xl:my-0 xs:my-3 z-100">
                {/* Logo */}
                <div className="w-[13%] text-2xl xl:after:block xl:after:h-full xl:after:w-[1px] xl:after:bg-gray-300 xl:after:absolute xl:after:top-0 xl:after:left-[150px] xs:after:hidden ">
                    <Link to={"/"}>
                        <FontAwesomeIcon icon={faCouch} className="mr-3" />
                        <span className="font-medium">Bloxic</span>
                    </Link>
                </div>

                <button onClick={() => setMenuMobile(true)} className="xl:hidden xs:block">
                    <FontAwesomeIcon icon={faBars} fontSize={"24px"} />
                </button>

                {/* Main header */}
                <div className={`flex xl:w-full xl:static xl:block xl:p-0 xl:h-auto xs:fixed xs:flex-col xs:top-0 xs:left-[-300px] xs:w-[300px] xs:h-screen xs:p-2 xs:bg-white xs:transform ease-linear duration-300
                ${!menuMobile ? "translate-x-0" : "translate-x-[300px]"}`}>

                    <Link to={"/"} className="text-center text-[24px] my-3 xl:hidden xs:block">
                        <FontAwesomeIcon icon={faCouch} className="mr-3" />
                        <span className="font-medium">Bloxic</span>
                    </Link>

                    {/* Top header */}
                    <div className="xl:flex xs:block items-center py-2.5 justify-between text-[14px] xl:border-b-1 xl:border-gray-300 xs:order-3">
                        <ul className="xl:flex divide-gray-300 xl:divide-x-1 xl:divide xs:divide-x-0  xs:block">
                            <li className="xl:px-5 xl:py-0 xs:py-3">
                                <Link>
                                    <FontAwesomeIcon icon={faLocationDot} className="mr-1" />
                                    Vị trí cửa hàng
                                </Link>
                            </li>
                            <li className="xl:px-5 xl:py-0 xs:py-3">
                                <Link>
                                    <FontAwesomeIcon icon={faTruckFast} className="mr-1" />
                                    Theo dõi đơn hàng
                                </Link>
                            </li>
                            <li className="xl:px-5 xl:py-0 xs:py-3">
                                <Link>
                                    <FontAwesomeIcon icon={faPhone} className="mr-1" />
                                    Hotline
                                </Link>
                            </li>
                        </ul>

                        <ul className="xl:flex items-center xl:divide-x-1 xl:divide-gray-300 xs:block xs:divide-x-0">
                            <li className="flex items-center xl:px-5 xl:py-0 xs:py-3">
                                <FontAwesomeIcon icon={faGift} fontSize={'20px'} className="mr-1" />
                                <div>
                                    <p>Miễn phí vận chuyển</p>
                                    <p className="text-gray-400">Cho đơn hàng trên 2tr</p>
                                </div>
                            </li>
                            <li className="flex items-center xl:px-5 xl:py-0 xs:py-3">
                                <FontAwesomeIcon icon={faHeadphones} fontSize={'20px'} className="mr-1" />
                                <div>
                                    <p>Hỗ trợ 24/7</p>
                                    <p className="text-gray-400">Hỗ trợ tận tâm</p>
                                </div>
                            </li>
                            <li className="flex items-center xl:px-5">
                                <FontAwesomeIcon icon={faLock} fontSize={'20px'} className="mr-1" />
                                <div>
                                    <p>Thanh toán an toàn</p>
                                    <p className="text-gray-400">Bảo mật thông tin</p>
                                </div>
                            </li>
                        </ul>
                    </div>

                    {/* Bottom header */}

                    <div className="flex xs:flex-wrap justify-between xs:order-1 xl:order-2">
                        <ul className="xl:flex xs:block items-center xl:w-[50%] xs:w-full justify-between xs:order-2">
                            {
                                mainMenu.map(t => (
                                    <li key={t}>
                                        <Link className="py-5 inline-block hover:text-red-500 transition duration-500 ease-in-out w-full">{t}</Link>
                                    </li>
                                ))
                            }

                        </ul>

                        <div className="flex items-center xs:order-1 xl:order-2">
                            <div className={`flex items-center bg-gray-100 relative border overflow-hidden rounded-full transition duartion-500 ease-in-out mr-5
                            ${focused ? "border-red-500" : "border-gray-300"} 
                            `}>
                                <input type="text" className="py-2.5 pr-[50px] pl-[20px] bg-none focus:outline-1" placeholder="Tìm kiếm" onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />
                                <button className="h-[60px] w-[50px] bg-none absolute right-0">
                                    <FontAwesomeIcon icon={faSearch} className={`transition duartion-500 ease-in-out ${!focused || "text-red-500 "}`} />
                                </button>
                            </div>
                            <div className="mr-5 xl:block xs:hidden">
                                <Link >
                                    <FontAwesomeIcon icon={faUser} />
                                </Link>
                            </div>
                            <div className="mr-5 xl:block xs:hidden">
                                <Link className="relative">
                                    <FontAwesomeIcon icon={faHeart} />
                                    <span className="absolute text-center text-white text-[10px] bg-black rounded-full h-[14px] w-[14px]  top-[-0.5rem] left-[50%]">0</span>
                                </Link>
                            </div>
                            <div>
                                <Link className="relative xl:block xs:hidden">
                                    <FontAwesomeIcon icon={faBagShopping} />
                                    <span className="absolute text-center text-white text-[10px] bg-black rounded-full h-[14px] w-[14px]  top-[-0.5rem] left-[50%]">0</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div >
        </>
    );
}

export default Header;