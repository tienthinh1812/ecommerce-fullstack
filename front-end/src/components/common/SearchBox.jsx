import { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch } from "@fortawesome/free-solid-svg-icons";
import SafeImage from "./SafeImage";
import { suggestProducts } from "../../services/discoveryService";
import { priceText } from "../../utils/priceText";

const MAX_LENGTH = 100;
const MIN_SUGGEST = 2;

const searchTarget = (term) => {
    const params = new URLSearchParams();
    if (term) params.set("search", term);
    const search = params.toString();
    return { pathname: "/products", search: search ? `?${search}` : "" };
};

const SearchInput = ({ initial, onNavigate }) => {
    const navigate = useNavigate();
    const listId = useId();
    const box = useRef(null);
    const [text, setText] = useState(initial);
    const [debounced, setDebounced] = useState("");
    const [result, setResult] = useState({ term: "", rows: [] });
    const [open, setOpen] = useState(false);
    const [focused, setFocused] = useState(false);
    const [active, setActive] = useState(-1);

    const term = text.trim();

    useEffect(() => {
        const timer = setTimeout(() => setDebounced(text.trim()), 300);
        return () => clearTimeout(timer);
    }, [text]);

    useEffect(() => {
        if (debounced.length < MIN_SUGGEST || debounced.length > MAX_LENGTH) return;
        const controller = new AbortController();
        suggestProducts(debounced, controller.signal)
            .then((rows) => {
                if (!controller.signal.aborted) setResult({ term: debounced, rows });
            })
            .catch(() => {
                if (!controller.signal.aborted) setResult({ term: debounced, rows: [] });
            });
        return () => controller.abort();
    }, [debounced]);

    const ready = open && term.length >= MIN_SUGGEST && result.term === term;
    const rows = ready ? result.rows : [];
    // Mục cuối (rows.length) là "Xem tất cả kết quả".
    const lastIndex = rows.length;

    const close = () => {
        setOpen(false);
        setActive(-1);
    };

    const goSearch = () => {
        navigate(searchTarget(term));
        close();
        onNavigate?.();
    };

    const goProduct = (id) => {
        navigate(`/products/${id}`);
        close();
        onNavigate?.();
    };

    const submit = (event) => {
        event.preventDefault();
        if (active >= 0 && active < rows.length) goProduct(rows[active].id);
        else goSearch();
    };

    const keyDown = (event) => {
        if (event.key === "Escape") {
            close();
        } else if (event.key === "ArrowDown" && ready) {
            event.preventDefault();
            setActive((active + 1) > lastIndex ? -1 : active + 1);
        } else if (event.key === "ArrowUp" && ready) {
            event.preventDefault();
            setActive(active < 0 ? lastIndex : active - 1);
        }
    };

    const blur = (event) => {
        setFocused(false);
        if (!box.current?.contains(event.relatedTarget)) close();
    };

    const afterPick = () => {
        close();
        onNavigate?.();
    };

    return (
        <form ref={box} role="search" onSubmit={submit} onBlur={blur}
            className="relative mr-5">
            <div className={`flex items-center bg-gray-100 relative border overflow-hidden rounded-full transition duration-500 ease-in-out ${focused ? "border-red-500" : "border-gray-300"}`}>
                <input type="text" role="combobox" value={text} maxLength={MAX_LENGTH}
                    aria-label="Tìm kiếm sản phẩm" aria-expanded={ready}
                    aria-controls={listId} aria-autocomplete="list"
                    aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
                    autoComplete="off"
                    className="py-2.5 pr-[50px] pl-[20px] bg-transparent focus:outline-1"
                    placeholder="Tìm kiếm"
                    onChange={(event) => { setText(event.target.value); setOpen(true); setActive(-1); }}
                    onFocus={() => { setFocused(true); setOpen(true); }}
                    onKeyDown={keyDown} />
                <button type="submit" aria-label="Tìm kiếm"
                    className="h-[60px] w-[50px] bg-transparent absolute right-0 cursor-pointer">
                    <FontAwesomeIcon icon={faSearch}
                        className={`transition duration-500 ease-in-out ${!focused || "text-red-500 "}`} />
                </button>
            </div>

            {ready && (
                <ul id={listId} role="listbox" aria-label="Gợi ý sản phẩm"
                    className="absolute left-0 top-full mt-2 w-[22rem] max-w-[85vw] bg-white border border-gray-300 shadow-lg z-50">
                    {rows.length === 0 && (
                        <li role="status" className="px-4 py-3 text-sm text-gray-500">
                            Không có gợi ý cho “{term}”.
                        </li>
                    )}
                    {rows.map((product, index) => (
                        <li key={product.id} id={`${listId}-${index}`} role="option"
                            aria-selected={active === index}>
                            <Link to={`/products/${product.id}`} onClick={afterPick}
                                className={`flex items-center gap-3 px-3 py-2 hover:bg-gray-100 ${active === index ? "bg-gray-100" : ""}`}>
                                <span className="w-12 h-12 shrink-0">
                                    <SafeImage value={product.thumbnail}
                                        className="w-full h-full object-contain" />
                                </span>
                                <span className="min-w-0">
                                    <span className="block truncate text-sm">{product.name}</span>
                                    <span className="block text-sm text-red-500 tabular-nums">
                                        {priceText(product.price)}
                                    </span>
                                </span>
                            </Link>
                        </li>
                    ))}
                    <li id={`${listId}-${lastIndex}`} role="option"
                        aria-selected={active === lastIndex} className="border-t border-gray-300">
                        <Link to={searchTarget(term)} onClick={afterPick}
                            className={`block px-4 py-3 text-sm font-medium hover:bg-gray-100 ${active === lastIndex ? "bg-gray-100" : ""}`}>
                            Xem tất cả kết quả cho “{term}”
                        </Link>
                    </li>
                </ul>
            )}
        </form>
    );
};

// Đặt key theo URL để ô nhập luôn khớp với từ khóa đang tìm ở /products.
const SearchBox = ({ onNavigate }) => {
    const location = useLocation();
    const onProducts = location.pathname === "/products";
    const initial = onProducts
        ? new URLSearchParams(location.search).get("search") ?? ""
        : "";
    return (
        <SearchInput key={onProducts ? location.search : "other"}
            initial={initial} onNavigate={onNavigate} />
    );
};

export default SearchBox;
