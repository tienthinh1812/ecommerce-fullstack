import { listProducts } from "../services/catalogService";

import Banner from "../components/common/Banner";
import useRequest from "../hooks/useRequest";
import ProductCard from "../components/common/ProductCard";
import { useSearchParams } from "react-router-dom";
import { faArrowLeftLong, faArrowRightLong } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useState } from "react";


const loadPage = (_id, page, signal) => listProducts(page, signal);

const Products = () => {
    const [params, setParams] = useSearchParams();
    const raw = params.get("page") ?? "1";
    const page = /^[1-9]\d*$/.test(raw) && Number(raw) <= 1000000
        ? Number(raw) : 1;
    const { data, error, loadding, retry } = useRequest(loadPage, null, page)

    const blackButton = "bg-black text-white border-black"
    const whiteButton = "bg-white text-black border-gray-200"

    const go = (target) => {
        const next = new URLSearchParams(params);
        next.set("page", String(target));
        setParams(next);
    }

    console.log(data);


    return (
        <>
            <Banner title="Sản phẩm" />

            <div className="container mt-20 mb-20">
                <div className="grid grid-cols-4 gap-4">
                    <div className="col-span-3">
                        {data && data.data.length > 0 && (
                            <>
                                <div className=" flex justify-between h-[38px] mb-5">
                                    <h1 className="text-lg text-center content-center">Hiển thị {data.pagination.total} kết quả</h1>
                                    <form action="get" className="content-center border-1 px-3">
                                        <select name="orderby" className="focus:outline-0 px-2">
                                            <option value="menu_order">Thứ tự mặc định</option>
                                            <option value="price">Thứ tự theo giá: thấp đến cao</option>
                                            <option value="price-decs">Thứ tự theo giá: cao đến thấp</option>
                                        </select>
                                    </form>
                                </div>
                                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3 mb-5">
                                    {data.data.map((product) => (
                                        <ProductCard product={product} key={product.id} />
                                    ))}
                                </div>
                                <nav className="flex gap-2 justify-center">
                                    {!data.pagination.hasPreviousPage ||
                                        <button
                                            type="button"
                                            className="border-gray-200 border-3 text-center w-12.5 h-12.5 hover:bg-black hover:text-white hover:border-black"
                                            disabled={!data.pagination.hasPreviousPage}
                                            onClick={() => go(page - 1)}
                                        >
                                            <FontAwesomeIcon icon={faArrowLeftLong} fontSize={"16px"} />
                                        </button>
                                    }
                                    {
                                        Array.from({ length: data.pagination.totalPages }, (_, index) => (
                                            <button className={`${page === index + 1 ? blackButton : whiteButton} border-3 text-center w-12.5 h-12.5 hover:bg-black hover:text-white hover:border-black`}
                                                key={index}
                                                onClick={() => go(index + 1)}
                                            >
                                                {index + 1}
                                            </button>
                                        ))
                                    }
                                    {!data.pagination.hasNextPage ||
                                        <button
                                            type="button"
                                            className="border-gray-200 border-3 text-center w-12.5 h-12.5 hover:bg-black hover:text-white hover:border-black"
                                            disabled={!data.pagination.hasNextPage}
                                            onClick={() => go(page + 1)}
                                        >
                                            <FontAwesomeIcon icon={faArrowRightLong} fontSize={"16px"} />
                                        </button>
                                    }
                                </nav>
                            </>
                        )}
                    </div>

                    <div>
                        <p className="text-2xl">Danh Mục</p>
                        <ul>
                            <li>
                                Danh Mục
                            </li>
                        </ul>
                    </div>
                </div>
            </div >
        </>
    );
}

export default Products;