const StarRating = ({ value }) => {
    const rating = Math.max(0, Math.min(5, Math.round(Number(value) || 0)));
    return (
        <span role="img" aria-label={`${rating} trên 5 sao`} className="tracking-wider">
            <span className="text-red-500">{"★".repeat(rating)}</span>
            <span className="text-gray-300">{"★".repeat(5 - rating)}</span>
        </span>
    );
};

export default StarRating;
