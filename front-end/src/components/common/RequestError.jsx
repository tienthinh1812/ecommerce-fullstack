const RequestError = ({ retry, message = "Chưa tải được dữ liệu." }) => (
    <div role="alert" className="my-6 flex flex-wrap items-center gap-4 text-red-600">
        <p>{message}</p>
        <button type="button" onClick={retry}
            className="px-6 py-2 bg-black text-white hover:bg-red-500 transition cursor-pointer">
            Thử lại
        </button>
    </div>
);

export default RequestError;
