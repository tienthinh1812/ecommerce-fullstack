import { useState } from "react";
import { Link } from "react-router-dom";
import { priceText } from "../../utils/priceText";
import { updateCartItem, removeCartItem } from "../../services/cartService";

const CartItem = ({ item, busy, mutate }) => {
    const [quantity, setQuantity] = useState(String(item.quantity));
    const [error, setError] = useState("");

    const save = (event) => {
        event.preventDefault();
        if (!/^[1-9]\d*$/.test(quantity) || Number(quantity) > 2147483647) {
            setError("Số lượng phải là số nguyên từ 1 đến 2147483647.");
            return;
        }
        setError("");
        mutate((token) => updateCartItem(item.id, Number(quantity), token));
    };

    return (
        <article className="grid grid-cols-1 sm:grid-cols-[10rem_1fr] gap-4 sm:gap-6 py-6 border-b border-gray-300 wrap-anywhere">
            <div className="aspect-4/3 bg-gray-100 flex items-center justify-center">
                {item.thumbnail && (
                    <img src={`/src/images/${item.thumbnail}`} alt={item.name}
                        className="w-full h-full object-contain" />
                )}
            </div>
            <div>
                <h2 className="text-lg font-semibold">
                    <Link to={`/products/${item.product_id}`} className="hover:text-red-500 transition">
                        {item.name}
                    </Link>
                </h2>
                <p className="text-gray-500 text-sm">SKU {item.sku}</p>
                <p className="mt-2">Đơn giá {priceText(item.unit_price)}</p>
                <p className="font-semibold">Thành tiền {priceText(item.total_price)}</p>
                <p className="text-gray-500 text-sm">Tồn kho hiện tại {item.stock_quantity}</p>
                {!item.available && (
                    <p role="alert" className="mt-2 px-3 py-2 border-l-4 border-red-500 bg-red-50 text-red-600">
                        {item.reason}
                    </p>
                )}
                <form onSubmit={save} className="mt-4">
                    <fieldset disabled={busy} className="flex flex-wrap items-end gap-3 disabled:opacity-60">
                        <label className="text-sm text-gray-500">
                            Số lượng của {item.name}
                            <input inputMode="numeric" value={quantity}
                                onChange={(event) => setQuantity(event.target.value)}
                                className="block w-28 h-11 border border-gray-300 mt-1 px-3 focus:outline-1 focus:border-red-500" />
                        </label>
                        <button type="submit"
                            className="px-6 h-11 bg-black text-white hover:bg-red-500 transition cursor-pointer disabled:cursor-not-allowed">
                            Cập nhật
                        </button>
                        <button type="button"
                            onClick={() => mutate((token) => removeCartItem(item.id, token))}
                            className="px-3 h-11 underline underline-offset-4 hover:text-red-500 cursor-pointer disabled:cursor-not-allowed">
                            Xóa
                        </button>
                    </fieldset>
                </form>
                {error && <p role="alert" className="mt-2 text-red-600">{error}</p>}
            </div>
        </article>
    );
};

export default CartItem;
