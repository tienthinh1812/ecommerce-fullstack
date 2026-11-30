const files = import.meta.glob("../images/*", {
    eager: true,
    query: "?url",
    import: "default"
});

const byName = Object.fromEntries(
    Object.entries(files).map(([path, url]) => [path.split("/").pop(), url])
);

const backendOrigin = () => {
    try {
        return new URL(import.meta.env.VITE_API_URL, window.location.href).origin;
    } catch {
        return "";
    }
};

const imageUrl = (value) => {
    if (!value) return "";
    const text = String(value).trim();
    if (/^(https?:)?\/\/|^data:/i.test(text)) return text;
    const local = byName[text.split("/").pop()];
    if (local) return local;
    return `${backendOrigin()}/${text.replace(/^\/+/, "")}`;
};

export { imageUrl };
export default imageUrl;