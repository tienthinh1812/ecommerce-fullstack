import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link } from "react-router-dom";


const SaleBlock = ({ sale }) => {
    return (
        <div className="relative flex items-center before:absolute before:top-5 before:right-5 before:left-5 before:bottom-5 before:border before:border-gray-300">
            <img src={sale.image} alt="" className="w-full" />
            <div className="absolute left-0 right-0 pl-20">
                <div className="text-orange-400 text-md mb-3 xs:hidden md:block">
                    {sale.title}
                </div>
                <div className="text-2xl mb-3 hover:text-white w-[70%]">
                    <Link to="/product-detail">
                        {sale.description}
                    </Link>
                </div>
                <Link to="/product-detail" className="text-sm hover:text-white">
                    <span className="mr-5">Mua ngay</span>
                    <FontAwesomeIcon icon={faArrowRight} />
                </Link>
            </div>
        </div>
    );
}

export default SaleBlock;