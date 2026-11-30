import { Link } from "react-router-dom";

const AddToCard = ({ product }) => {
    console.log(product);
    return (
        <div className="z-100 fixed top-0 left-0 w-full h-full ">
            <div className="absolute bg-black opacity-50 h-full w-full top-0 left-0"></div>
            <div className="absolute h-full w-full bg-none content-center">
                <div className="flex flex-col w-80 m-auto p-5 bg-gray-100">
                    <img src={`src/images/${product.thumbnail}`} alt="" className="h-70 mb-3" />
                    <p className="text-center mb-3">
                        <Link to={`/products/${product.id}`} className="text-red-500 hover:text-black">{product.name}</Link>
                        <span> đã được thêm vào giỏ hàng</span>
                    </p>
                    <div className="flex justify-between">
                        <button className="bg-gray-300 px-3 py-2">Xem giỏ hàng</button>
                        <button className="bg-gray-300 px-3 py-2">Tiếp tục mua sắm</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AddToCard;