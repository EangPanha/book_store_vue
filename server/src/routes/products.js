const express = require('express');
const pool = require('../db');

const router = express.Router();

const toNumber = (value, fallback = 0) => {
    const num = Number(value);
    return Number.isFinite(num) ? num : fallback;
};

const placeholderImage = (name) => {
    const label = encodeURIComponent((name || 'Product').slice(0, 30));
    return `https://placehold.co/400x600?text=${label}`;
};

const buildProduct = (row) => {
    const price = toNumber(row.price, 0);
    const rating = Math.max(0, Math.min(5, toNumber(row.rating, 0)));
    const rawDiscount = toNumber(row.discount, 0);
    let discountPercent = 0;
    let oldPrice = null;

    if (rawDiscount > 0 && price > 0) {
        if (rawDiscount > 0 && rawDiscount <= 1) {
            discountPercent = Math.round(rawDiscount * 100);
            oldPrice = price / (1 - rawDiscount);
        } else if (rawDiscount > 1 && rawDiscount <= 100) {
            discountPercent = Math.round(rawDiscount);
            oldPrice = price / (1 - discountPercent / 100);
        } else {
            oldPrice = price + rawDiscount;
            discountPercent = Math.round((rawDiscount / oldPrice) * 100);
        }
    }

    if (oldPrice && Number.isFinite(oldPrice)) {
        oldPrice = Math.round(oldPrice * 100) / 100;
    } else {
        oldPrice = null;
    }

    return {
        id: row.id,
        name: row.title,
        author: row.author,
        description: row.description,
        price,
        oldPrice,
        discount: discountPercent,
        category: row.category,
        stock: row.stock,
        rating,
        image: row.image_url || placeholderImage(row.title),
        created_at: row.created_at
    };
};

const buildFilters = (query) => {
    const filters = [];
    const params = [];

    if (query.search) {
        const term = `%${query.search}%`;
        filters.push('(title LIKE ? OR author LIKE ? OR description LIKE ?)');
        params.push(term, term, term);
    }

    if (query.category) {
        filters.push('category = ?');
        params.push(query.category);
    }

    return { filters, params };
};

const resolveOrderBy = (sort) => {
    switch (sort) {
        case 'price_asc':
            return 'ORDER BY price ASC, id ASC';
        case 'price_desc':
            return 'ORDER BY price DESC, id DESC';
        case 'rating':
            return 'ORDER BY rating DESC, created_at DESC';
        case 'discount':
            return 'ORDER BY discount DESC, created_at DESC';
        default:
            return 'ORDER BY created_at DESC, id DESC';
    }
};

router.get('/', async (req, res) => {
    try {
        const { filters, params } = buildFilters(req.query || {});
        const limitValue = Math.min(Math.max(parseInt(req.query.limit, 10) || 100, 1), 200);
        const offsetValue = Math.max(parseInt(req.query.offset, 10) || 0, 0);
        const orderBy = resolveOrderBy(req.query.sort);

        let sql =
            'SELECT id, title, author, description, price, discount, category, stock, rating, created_at, image_url ' +
            'FROM products';

        if (filters.length) {
            sql += ` WHERE ${filters.join(' AND ')}`;
        }

        sql += ` ${orderBy} LIMIT ? OFFSET ?`;
        params.push(limitValue, offsetValue);

        const [rows] = await pool.execute(sql, params);
        const products = rows.map(buildProduct);
        return res.json({ products });
    } catch (error) {
        return res.status(500).json({ message: 'Failed to load products.' });
    }
});

router.get('/categories', async (req, res) => {
    try {
        const [rows] = await pool.execute(
            `SELECT category, COUNT(*) AS count, MAX(image_url) AS image_url
             FROM products
             WHERE category IS NOT NULL AND category <> ''
             GROUP BY category
             ORDER BY count DESC`
        );

        const categories = rows.map((row, index) => ({
            id: index + 1,
            name: row.category,
            count: row.count,
            image: row.image_url || placeholderImage(row.category)
        }));

        return res.json({ categories });
    } catch (error) {
        return res.status(500).json({ message: 'Failed to load categories.' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (!id) {
            return res.status(400).json({ message: 'Invalid product id.' });
        }

        const [rows] = await pool.execute(
            'SELECT id, title, author, description, price, discount, category, stock, rating, created_at, image_url FROM products WHERE id = ? LIMIT 1',
            [id]
        );

        if (!rows.length) {
            return res.status(404).json({ message: 'Product not found.' });
        }

        return res.json({ product: buildProduct(rows[0]) });
    } catch (error) {
        return res.status(500).json({ message: 'Failed to load product.' });
    }
});

module.exports = router;
