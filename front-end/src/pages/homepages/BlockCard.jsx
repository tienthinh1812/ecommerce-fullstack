import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link } from "react-router-dom";
import blogImage from "../../images/blog.jpg"

const BlockCard = () => {
    return (
        <>
            <div>
                <Link to="/news" className="inline-block mb-5">
                    <img src={blogImage} alt="" className="w-full" />
                </Link>
                <div>
                    <div className="flex justify-between mb-3">
                        <span>Bởi: <span className="text-red-500">monamedia</span></span>
                        <span className="text-gray-400">08/02/2026</span>
                    </div>
                    <div className="mb-3">
                        <Link to="/news" className="inline-block text-lg hover:text-red-500 transition duration-500 ease-in-out">Perfect found a work computer setup That’s practically perf</Link>
                    </div>
                    <div>
                        <Link to="/news" className="hover:text-red-500 transition duration-500">Xem thêm
                            <FontAwesomeIcon icon={faArrowRight} />
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}

export default BlockCard;