import { useState } from "react";
import { imageUrl } from "../../utils/imageUrl";

const SafeImage = ({ value, alt = "", className = "", fallbackClassName = "" }) => {
    const src = imageUrl(value);
    const [failed, setFailed] = useState(null);

    if (!src || failed === src) {
        return (
            <div role={alt ? "img" : undefined} aria-label={alt || undefined}
                className={`flex items-center justify-center bg-gray-100 text-gray-400 text-sm w-full h-full ${fallbackClassName}`}>
                Chưa có ảnh
            </div>
        );
    }
    return <img src={src} alt={alt} className={className} onError={() => setFailed(src)} />;
};

export default SafeImage;
