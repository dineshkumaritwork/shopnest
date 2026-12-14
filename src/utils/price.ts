export const formatCurrency = (amount: number): string => {
    const safeAmount = Number.isFinite(amount) ? amount : 0;
    return `$${safeAmount.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
};

export const calculateDiscountPercent = (price: number, oldPrice?: number): number => {
    if (!oldPrice || oldPrice <= 0 || price < 0 || oldPrice <= price) {
        return 0;
    }
    return Math.round(((oldPrice - price) / oldPrice) * 100);
};
