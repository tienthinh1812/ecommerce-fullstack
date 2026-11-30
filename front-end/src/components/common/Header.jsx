import { faBagShopping, faBars, faCouch, faGift, faHeadphones, faHeart, faLocationDot, faLock, faPhone, faSearch, faTruckFast, faUser, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useCartCount } from "../../contexts/CartCountContext";

const Header = () => {
    const { user, signOut } = useAuth();
    const { count: cartCount } = useCartCount();

    const [focused, setFocused] = useState(false);

    const [menuMobile, setMenuMobile] = useState(false);

    const mainMenu = [
        { label: 'Trang chủ', to: '/' },
        { label: 'Giới thiệu', to: '/about' },
        { label: 'Sản phẩm', to: '/products' },
        { label: 'Tin tức', to: '/news' },
        { label: 'Liên hệ', to: '#' },
    ]
    if (user && ['MANAGER', 'ADMIN'].includes(user.role)) mainMenu.push({ label: 'Quản lý', to: '/manager' })
    if (user?.role === 'ADMIN') mainMenu.push({ label: 'Quản trị', to: '/admin' })

    // Mục tài khoản chỉ hiện trong menu mobile (desktop dùng biểu tượng bên phải)
    const accountMenu = user
        ? [{ label: 'Hồ sơ', to: '/profile' }]
        : [{ label: 'Đăng nhập', to: '/login' }, { label: 'Đăng ký', to: '/register' }]

    const handleSignOut = () => {
        setMenuMobile(false)
        signOut()
    }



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

                <button type="button" aria-label="Mở menu" onClick={() => setMenuMobile(true)} className="xl:hidden xs:block">
                    <FontAwesomeIcon icon={faBars} fontSize={"24px"} />
                </button>

                {/* Main header */}
                <div className={`flex xl:w-full xl:static xl:block xl:p-0 xl:h-auto xs:fixed xs:flex-col xs:top-0 xs:left-[-300px] xs:w-[300px] xs:h-screen xs:p-2 xs:bg-white xs:transform ease-linear duration-300
                ${!menuMobile ? "translate-x-0" : "translate-x-[300px]"}`}>

                    <button type="button" onClick={() => setMenuMobile(false)} aria-label="Đóng menu" className="self-end p-2 xl:hidden xs:block">
                        <FontAwesomeIcon icon={faXmark} fontSize={"24px"} />
                    </button>

                    <Link to={"/"} className="text-center text-[24px] my-3 xl:hidden xs:block">
                        <FontAwesomeIcon icon={faCouch} className="mr-3" />
                        <span className="font-medium">Bloxic</span>
                    </Link>

                    {/* Top header */}
                    <div className="xl:flex xs:block items-center py-2.5 justify-between text-[14px] xl:border-b-1 xl:border-gray-300 xs:order-3">
                        <ul className="xl:flex divide-gray-300 xl:divide-x-1 xl:divide xs:divide-x-0  xs:block">
                            <li className="xl:px-5 xl:py-0 xs:py-3">
                                <Link to="#">
                                    <FontAwesomeIcon icon={faLocationDot} className="mr-1" />
                                    Vị trí cửa hàng
                                </Link>
                            </li>
                            <li className="xl:px-5 xl:py-0 xs:py-3">
                                <Link to="/orders">
                                    <FontAwesomeIcon icon={faTruckFast} className="mr-1" />
                                    Theo dõi đơn hàng
                                </Link>
                            </li>
                            <li className="xl:px-5 xl:py-0 xs:py-3">
                                <Link to="#">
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
                                mainMenu.map(item => (
                                    <li key={item.label}>
                                        <Link to={item.to} onClick={() => setMenuMobile(false)} className="py-5 inline-block hover:text-red-500 transition duration-500 ease-in-out w-full">{item.label}</Link>
                                    </li>
                                ))
                            }
                            {
                                accountMenu.map(item => (
                                    <li key={item.label} className="xl:hidden">
                                        <Link to={item.to} onClick={() => setMenuMobile(false)} className="py-5 inline-block hover:text-red-500 transition duration-500 ease-in-out w-full">{item.label}</Link>
                                    </li>
                                ))
                            }
                            {user && (
                                <li className="xl:hidden">
                                    <button type="button" onClick={handleSignOut} className="py-5 text-left hover:text-red-500 transition duration-500 ease-in-out w-full">Đăng xuất</button>
                                </li>
                            )}

                        </ul>

                        <div className="flex items-center xs:order-1 xl:order-2">
                            <div className={`flex items-center bg-gray-100 relative border overflow-hidden rounded-full transition duration-500 ease-in-out mr-5
                            ${focused ? "border-red-500" : "border-gray-300"} 
                            `}>
                                <input type="text" className="py-2.5 pr-[50px] pl-[20px] bg-transparent focus:outline-1" placeholder="Tìm kiếm" onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />
                                <button type="button" aria-label="Tìm kiếm" className="h-[60px] w-[50px] bg-transparent absolute right-0">
                                    <FontAwesomeIcon icon={faSearch} className={`transition duration-500 ease-in-out ${!focused || "text-red-500 "}`} />
                                </button>
                            </div>
                            <div className="mr-5 xl:flex xl:items-center xs:hidden">
                                <Link to={user ? "/profile" : "/login"} title={user ? user.full_name : "Đăng nhập"} className="hover:text-red-500 transition">
                                    <FontAwesomeIcon icon={faUser} />
                                    <span className="ml-2 text-sm">{user ? user.full_name : "Đăng nhập"}</span>
                                </Link>
                                {user && (
                                    <button type="button" onClick={handleSignOut} className="ml-4 text-sm hover:text-red-500 transition cursor-pointer">
                                        Đăng xuất
                                    </button>
                                )}
                            </div>
                            <div className="mr-5 xl:block xs:hidden">
                                <Link to="#" className="relative">
                                    <FontAwesomeIcon icon={faHeart} />
                                    <span className="absolute text-center text-white text-[10px] bg-black rounded-full h-[14px] w-[14px]  top-[-0.5rem] left-[50%]">0</span>
                                </Link>
                            </div>
                            <div>
                                <Link to="/cart" aria-label={`Giỏ hàng, ${cartCount} sản phẩm`} className="relative xl:block xs:hidden">
                                    <FontAwesomeIcon icon={faBagShopping} />
                                    <span className="absolute text-center text-white text-[10px] bg-black rounded-full h-[14px] min-w-[14px] px-0.5 leading-[14px] top-[-0.5rem] left-[50%]">{cartCount > 99 ? "99+" : cartCount}</span>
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