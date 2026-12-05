import { Dialog } from "primereact/dialog";

const widths = { sm: "28rem", md: "42rem", lg: "64rem" };

const Modal = ({ title, onClose, locked = false, size = "md", children }) => (
    <Dialog
        visible
        modal
        header={title}
        onHide={() => { if (!locked) onClose(); }}
        closable={!locked}
        closeOnEscape={!locked}
        dismissableMask={false}
        draggable={false}
        resizable={false}
        blockScroll
        style={{ width: "100%", maxWidth: widths[size], maxHeight: "92vh" }}
        maskStyle={{ backgroundColor: "rgba(0, 0, 0, 0.5)", padding: "0.75rem" }}
        className="bg-white text-black shadow-2xl"
        headerClassName="px-6 py-4 bg-white border-b border-gray-300"
        contentClassName="px-6 py-6 bg-white"
        pt={{
            headerTitle: { className: "text-xl font-semibold" },
            closeButton: {
                className: "w-10 h-10 flex items-center justify-center bg-transparent border-0 text-black hover:text-red-500 cursor-pointer"
            }
        }}
    >
        {children}
    </Dialog>
);

export default Modal;
