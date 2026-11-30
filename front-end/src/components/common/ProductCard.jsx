import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBagShopping, faHeart, faStar } from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';
import SafeImage from './SafeImage';

const formatPrice = (value) => `${Math.round(Number(value)).toLocaleString('vi-VN')}₫`;

const discountPercent = (price, original) => {
    const sale = Number(price);
    const base = Number(original);
    if (!(base > sale) || sale < 0) return 0;
    return Math.round((1 - sale / base) * 100);
};

const ProductCard = ({ product }) => {
    const discount = discountPercent(product.price, product.original_price);
    return (
        <div className="relative flex flex-col overflow-hidden group">
            <div className='absolute -top-25 right-3 group-hover:translate-y-27.5 transition-transform duration-300'>
                <button type="button" aria-label="Yêu thích" className='bg-white flex items-center justify-center rounded-full shadow mb-3 cursor-pointer' style={{ width: '40px', height: '40px' }}>
                    <FontAwesomeIcon icon={faHeart} />
                </button>
                <Link to={`/products/${product.id}`} aria-label="Xem sản phẩm" className='bg-white flex items-center justify-center rounded-full shadow' style={{ width: '40px', height: '40px' }}>
                    <FontAwesomeIcon icon={faBagShopping} />
                </Link>
            </div>
            {discount > 0 && (
                <div className="absolute bg-black text-white py-1 px-3 top-3 left-2 text-sm">{`-${discount}%`}</div>
            )}
            <Link to={`/products/${product.id}`} className='h-[280px] flex items-center justify-center'>
                <SafeImage value={product.thumbnail} alt={product.name} className='mb-3 w-full h-full object-contain' />
            </Link>
            <div className='flex flex-col flex-1'>
                <div>
                    <FontAwesomeIcon icon={faStar} className='text-yellow-300' />
                </div>
                <div className='mb-3'>
                    <Link to={`/products/${product.id}`}>
                        {product.name}
                    </Link>
                </div>
                <div className="border-t border-t-gray-300">
                    {discount > 0 && (
                        <span className="text-gray-400 line-through decoration-gray-400 mr-3 text-sm">{formatPrice(product.original_price)}</span>
                    )}
                    <span className='text-red-500 text-lg'>{formatPrice(product.price)}</span>
                </div>
            </div>

        </div>
    );
}

export default ProductCard;
