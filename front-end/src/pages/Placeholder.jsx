import Banner from "../components/common/Banner";

const Placeholder = ({ title, description }) => (
  <>
    <Banner title={title} />
    <div className="container py-16 text-center text-gray-500">{description}</div>
  </>
);

export default Placeholder;
