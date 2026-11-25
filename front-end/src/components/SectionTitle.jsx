const SectionTitle = ({ children }) => {
    return (
        <>
            <div className="">
                <h4 className="text-2xl relative my-5 pl-4 before:absolute before:bottom-0 before:top-0 before:left-0 before:w-0.5 before:bg-red-500">{children}</h4>
            </div>
        </>
    );
}

export default SectionTitle;