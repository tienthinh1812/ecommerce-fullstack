
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import SlideShow from "./SlideShow";
import { faHeadphones, faLock, faTruckFast, faWallet } from "@fortawesome/free-solid-svg-icons";
import SectionTitle from "./SectionTitle";
import ProductCard from "../../components/common/ProductCard";
import SaleBlock from "./SaleBlock";
import { listProducts } from "../../services/catalogService";
import useRequest from "../../hooks/useRequest";

import imageLamp from '../../images/lamp.png'
import imageBookCase from '../../images/bookscase.png'
import imageSaleBlock from "../../images/sale-block.jpg"
import imageSaleBlock2 from "../../images/sale-block2.jpg"
import BlockCard from "./BlockCard";

const loadPage = (_id, page, signal) => listProducts(page, signal);

const Home = () => {
    const { data, error, loadding, retry } = useRequest(loadPage, null, 1)
    
    // const products = [
    //     {
    //         id: '1',
    //         name: 'Amelia Table Lamp With Box',
    //         price: 650000,
    //         discount: 15,
    //         image: imageLamp
    //     },
    //     {
    //         id: '2',
    //         name: 'Bella 100″ Library Bookcase Rack',
    //         price: 1450000,
    //         discount: 3,
    //         image: imageBookCase
    //     },
    // ]

    const saleBlock = [
        {
            id: 'sale1',
            title: 'Tạo nên không gian sống ấm cúng',
            description: 'Be together in the moment with Barnix calling',
            sale: 30,
            image: imageSaleBlock
        },
        {
            id: 'sale2',
            title: 'Khuyến Mãi 25% Giảm Giá',
            description: 'Cùng Mona Furniture làm đẹp không gian sống của bạn',
            sale: 25,
            image: imageSaleBlock2
        }
    ]

    return (
        <>
            <SlideShow />

            {/* Service */}
            <div className="container pt-16.25 pb-14">
                <div className="grid xl:grid-cols-4 md:grid-cols-2 xs:grid-cols-1 border xl:divide-x xl:divide-gray-300 border-gray-300">
                    <div className="px-8.75 py-7.25 relative xs:flex xs:flex-col xs:items-center xs:text-center xl:block xl:text-start">
                        <span className="xl:absolute xl:top-10 xs:static xs:block">
                            <FontAwesomeIcon icon={faTruckFast} className="text-3xl" />
                        </span>
                        <div className="xl:pl-15">
                            <p>Miễn phí vận chuyển</p>
                            <p className="text-gray-500">Miễn phí vận chuyển cho đơn hàng trên 500k</p>
                        </div>
                    </div>
                    <div className="px-8.75 py-7.25 relative xs:flex xs:flex-col xs:items-center xs:text-center xl:block xl:text-start">
                        <span className="xl:absolute xl:top-10 xs:static xs:block">
                            <FontAwesomeIcon icon={faLock} className="text-3xl" />
                        </span>
                        <div className="xl:pl-15">
                            <p>Thanh Toán An Toàn</p>
                            <p className="text-gray-500">Thanh toán bảo mật an toàn 100%</p>
                        </div>
                    </div>
                    <div className="px-8.75 py-7.25 relative xs:flex xs:flex-col xs:items-center xs:text-center xl:block xl:text-start">
                        <span className="xl:absolute xl:top-10 xs:static xs:block">
                            <FontAwesomeIcon icon={faHeadphones} className="text-3xl" />
                        </span>
                        <div className="xl:pl-15">
                            <p>Hỗ Trợ 24/7</p>
                            <p className="text-gray-500">Dịch vụ hỗ trợ chuyên nghiệp 24/7</p>
                        </div>
                    </div>
                    <div className="px-8.75 py-7.25 relative xs:flex xs:flex-col xs:items-center xs:text-center xl:block xl:text-start">
                        <span className="xl:absolute xl:top-10 xs:static xs:block">
                            <FontAwesomeIcon icon={faWallet} className="text-3xl" />
                        </span>
                        <div className="xl:pl-15">
                            <p>Cam Kết Hoàn Tiền</p>
                            <p className="text-gray-500">Đảm bảo hoàn tiền nếu không hài lòng</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Product show */}
            <div className="container">
                <SectionTitle>Bàn ghế hiện đại</SectionTitle>

                {data && data.data.length > 0 && (
                    <div className="grid md:grid-cols-4 xs:grid-cols-2 gap-6">
                    {
                        data.data.map(p => (
                            <ProductCard product={p} key={p.id} />
                        ))
                    }
                    </div>
                )}
                
            </div>

            {/* Sale block */}
            <div className="container pt-16.25 pb-14">
                <div className="grid xl:grid-cols-2 md:grid-cols-1 gap-4">
                    {
                        saleBlock.map((s) => (
                            <SaleBlock sale={s} key={s.id} />
                        ))
                    }
                </div>
            </div>

            {/* Blog block */}
            <div className="container pb-14">
                <SectionTitle>Có Thể Bạn Quan Tâm</SectionTitle>
                <div className="grid md:grid-cols-4 xs:grid-cols-2 gap-6">
                    <BlockCard />
                </div>
            </div>
        </>
    );
}

export default Home;