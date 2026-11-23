import { Link } from "react-router-dom";
const Banner = ({ title }) => {
    return (
        <>
            <section className="bg-gray-100 py-20">
                <div className="container mx-auto text-center">
                    <h1 className="text-4xl font-bold">{title}</h1>

                    <div className="mt-3 text-gray-500">
                        <Link
                            to="/"
                            className="hover:text-red-600 transition"
                        >
                            Trang chủ
                        </Link>
                        <span> / </span>
                        <span>{title}</span>
                    </div>
                </div>
            </section>
        </>
    );
}

export default Banner;