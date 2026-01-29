const toNumber = (value, fallback = 0) => {
    const num = Number(value);
    return Number.isFinite(num) ? num : fallback;
};

const toDateValue = (value, fallback = 0) => {
    const time = Date.parse(value);
    if (Number.isFinite(time)) return time;
    return fallback;
};

const productText = (item) => {
    return `${item?.name || ''} ${item?.category || ''} ${item?.author || ''} ${item?.description || ''}`.toLowerCase();
};

export const sortByRating = (products = []) => {
    return [...products].sort((a, b) => toNumber(b?.rating) - toNumber(a?.rating));
};

export const sortByDate = (products = []) => {
    return [...products].sort((a, b) => {
        const aValue = toDateValue(a?.created_at, toNumber(a?.id));
        const bValue = toDateValue(b?.created_at, toNumber(b?.id));
        return bValue - aValue;
    });
};

export const sortByDiscount = (products = []) => {
    return [...products].sort((a, b) => toNumber(b?.discount) - toNumber(a?.discount));
};

export const filterByKeywords = (products = [], keywords = []) => {
    if (!keywords.length) return [...products];
    const lowered = keywords.map((keyword) => keyword.toLowerCase());
    return products.filter((item) => {
        const text = productText(item);
        return lowered.some((keyword) => text.includes(keyword));
    });
};

export const fillWithFallback = (primary = [], fallback = [], count = 0) => {
    const result = [];
    const seen = new Set();

    const pushIfNew = (item) => {
        if (!item || seen.has(item.id)) return;
        seen.add(item.id);
        result.push(item);
    };

    primary.forEach(pushIfNew);
    if (result.length < count) {
        fallback.forEach(pushIfNew);
    }

    return count > 0 ? result.slice(0, count) : result;
};

export const formatCount = (value) => {
    const numeric = toNumber(value, 0);
    if (numeric >= 1000) {
        return `${(numeric / 1000).toFixed(1)}k`;
    }
    return `${numeric}`;
};

export const resolveProductsSource = (storeState, fallback = []) => {
    if (!storeState) return fallback;
    if (storeState.productsError) return fallback;
    if (!storeState.productsLoaded) return fallback;
    return storeState.products;
};
