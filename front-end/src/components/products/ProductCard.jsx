import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBagShopping, faHeart, faStar } from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';
import AddToCard from './AddToCard';
import { useState } from 'react';

const formatPrice = (value) => `${Math.round(value).toLocaleString('vi-VN')}₫`;

const ProductCard = ({ product }) => {
    const [idAddToCart, setAddTocart] = useState(null);


    return (
        <div className="relative flex flex-col overflow-hidden group">
            <div className='absolute -top-25 right-3 group-hover:translate-y-27.5 transition-transform duration-300'>
                <button type="button" aria-label="Yêu thích" className='bg-white flex items-center justify-center rounded-full shadow mb-3 cursor-pointer' style={{ width: '40px', height: '40px' }}>
                    <FontAwesomeIcon icon={faHeart} />
                </button>
                <button
                    type='button' aria-label="Xem sản phẩm"
                    className='bg-white flex items-center justify-center rounded-full shadow cursor-pointer'
                    style={{ width: '40px', height: '40px' }}
                    onClick={() => { setAddTocart(product.id) }}
                >
                    <FontAwesomeIcon icon={faBagShopping} />
                </button>
            </div>
            <div className="absolute bg-black text-white py-1 px-3 top-3 left-2 text-sm">{`-15%`}</div>
            <Link to={`/products/${product.id}`} className='h-70 flex items-center justify-center'>
                <img src={`src/images/${product.thumbnail}`} alt={product.name} className='mb-3 w-full' />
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
                    <span className="text-gray-400 line-through decoration-gray-400 mr-3 text-sm">{formatPrice(product.price)}</span>
                    <span className='text-red-500 text-lg'>{formatPrice(product.original_price)}</span>
                </div>
            </div>
            {idAddToCart === product.id && <AddToCard product={product}></AddToCard>}
        </div>
    );
}

export default ProductCard;
