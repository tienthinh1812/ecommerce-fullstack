import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBagShopping, faHeart, faStar } from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';

const ProductCard = ({ product }) => {
    // const products = [
    //     {
    //         id: '1',
    //         name: 'Amelia Table Lamp With Box',
    //         price: 650000,
    //         discount: 15,
    //         rate: '',
    //         image: './images/lamp.png'
    //     },
    //     {
    //         id: '2',
    //         name: 'Bella 100″ Library Bookcase Rack',
    //         price: 1450000,
    //         discount: 3,
    //         rating: '',
    //         image: './images/bookscase.png'
    //     }
    // ]
    return (
        <div className="relative inline-block overflow-hidden group">
            <div className='absolute -top-25 right-3 group-hover:translate-y-27.5 transition-transform duration-300'>
                <button className=' bg-white flex items-center justify-center rounded-full shadow mb-3 cursor-pointer' style={{ width: '40px', height: '40px' }}>
                    <FontAwesomeIcon icon={faHeart} />
                </button>
                <Link className=' bg-white flex items-center justify-center rounded-full shadow' style={{ width: '40px', height: '40px' }}>
                    <FontAwesomeIcon icon={faBagShopping} />
                </Link>
            </div>
            <div className="absolute bg-black text-white py-1 px-3 top-3 left-2 text-sm">{`-${product.discount}%`}</div>
            <Link>
                <img src={product.image} alt="" className='mb-3 w-full' />
            </Link>
            <div>
                <FontAwesomeIcon icon={faStar} className='text-yellow-300' />
            </div>
            <div className='mb-3'>
                <Link>
                    {product.name}
                </Link>
            </div>
            <div className="border-t border-t-gray-300">
                <span className="line-through decoration-red-500 mr-3 text-sm">{product.price}</span>
                <span className='text-red-500 text-lg'>{Math.round(product.price - (product.price * product.discount) / 100)}</span>
            </div>
        </div>
    );
}

export default ProductCard;