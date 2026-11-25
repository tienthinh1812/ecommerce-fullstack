import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBagShopping, faHeart, faStar } from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';

const formatPrice = (value) => `${Math.round(value).toLocaleString('vi-VN')}₫`;

const ProductCard = ({ product }) => {
    const salePrice = product.price - (product.price * product.discount) / 100;
    return (
        <div className="relative inline-block overflow-hidden group">
            <div className='absolute -top-25 right-3 group-hover:translate-y-27.5 transition-transform duration-300'>
                <button type="button" aria-label="Yêu thích" className='bg-white flex items-center justify-center rounded-full shadow mb-3 cursor-pointer' style={{ width: '40px', height: '40px' }}>
                    <FontAwesomeIcon icon={faHeart} />
                </button>
                <Link to="/product-detail" aria-label="Xem sản phẩm" className='bg-white flex items-center justify-center rounded-full shadow' style={{ width: '40px', height: '40px' }}>
                    <FontAwesomeIcon icon={faBagShopping} />
                </Link>
            </div>
            {product.discount > 0 && (
                <div className="absolute bg-black text-white py-1 px-3 top-3 left-2 text-sm">{`-${product.discount}%`}</div>
            )}
            <Link to="/product-detail">
                <img src={product.image} alt={product.name} className='mb-3 w-full' />
            </Link>
            <div>
                <FontAwesomeIcon icon={faStar} className='text-yellow-300' />
            </div>
            <div className='mb-3'>
                <Link to="/product-detail">
                    {product.name}
                </Link>
            </div>
            <div className="border-t border-t-gray-300">
                {product.discount > 0 && (
                    <span className="line-through decoration-red-500 mr-3 text-sm">{formatPrice(product.price)}</span>
                )}
                <span className='text-red-500 text-lg'>{formatPrice(salePrice)}</span>
            </div>
        </div>
    );
}

export default ProductCard;
