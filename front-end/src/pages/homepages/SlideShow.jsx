import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import imageSlide from "../../images/2069.jpg"
import { faArrowRightLong } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";

const SlideShow = () => {
    return (
        <>
            <div className="py-[50px] flex relative bg-cover">
                <div className="absolute top-0 left-0 bottom-0 right-0 bg-cover bg-bottom z-0" style={{ backgroundImage: `url(${imageSlide})` }}></div>
                <div className="container z-10 text-white text-lg">
                    <div className="max-w-[650px] py-[100px]">
                        <p className="text-red-500 mb-6 ">Mona Furniture</p>
                        <h1 className="text-[50px] leading-tight mb-[15px]">Nội thất phong cách tối giản</h1>
                        <p className="mb-[30px]">Gia tăng hiệu suất làm việc với các thiết kế nội thất tinh tế, đơn giản mà đầy đủ tiện nghi, giúp không gian luôn gọn gàng và thanh lịch.</p>
                        <p className="text-xl mb-[40px]">Giá chỉ từ: <span className="text-red-500 text-2xl">500k</span></p>
                        <Link to="/product-detail" className="inline-block text-[15px] px-8 py-4 bg-white text-black hover:bg-red-500 hover:text-white align-middle">Mua ngay
                            <FontAwesomeIcon icon={faArrowRightLong} className="ml-[15px]" />
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}

export default SlideShow;