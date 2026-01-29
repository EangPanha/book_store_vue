const getImg = (id) => `https://covers.openlibrary.org/b/id/${id}-L.jpg`;

const fallbackProducts = [
    { id: 1, name: 'L3D Bop Bags Age 3+', price: 3.59, rating: 4, image: getImg(8392888), discount: 0, category: 'Featured' },
    { id: 2, name: 'Klen-ANTI Dandruff Hair Shampoo', price: 3.00, rating: 0, image: getImg(10584485), discount: 0, category: 'Featured' },
    { id: 3, name: 'Flower A003', price: 15.00, oldPrice: 17.65, rating: 5, image: getImg(12693952), discount: 15, category: 'Featured' },
    { id: 4, name: 'Baby Head to toe wash 500ml', price: 4.60, rating: 4, image: getImg(8259905), discount: 0, category: 'Featured' },
    { id: 5, name: 'KORENO Spicy Hot Pot Jumbo 100g', price: 4.50, rating: 3, image: getImg(10467812), discount: 0, category: 'Featured' },
    { id: 6, name: 'FLOOR CLEANER ANTI-BACTERIAL', price: 13.75, rating: 5, image: getImg(8259443), discount: 0, category: 'Featured' },
    { id: 7, name: 'Extra Item 1', price: 10.00, rating: 4, image: getImg(10522304), discount: 0, category: 'Featured' },
    { id: 8, name: 'Extra Item 2', price: 20.00, rating: 5, image: getImg(12556708), discount: 0, category: 'Featured' },

    { id: 101, name: 'Dragon Balm 50g', price: 1.50, rating: 5, image: getImg(8231856), discount: 0, category: 'Personal Care' },
    { id: 102, name: 'Herbal Essence Oil', price: 8.53, rating: 4, image: getImg(8375621), discount: 0, category: 'Personal Care' },
    { id: 103, name: 'Traumatic Pain Relief', price: 15.36, rating: 4, image: getImg(12629631), discount: 0, category: 'Personal Care' },
    { id: 104, name: 'Clarissa Facial Wash', price: 26.00, rating: 0, image: getImg(8422522), discount: 0, category: 'Personal Care' },
    { id: 105, name: 'Clarissa Toner', price: 22.00, rating: 0, image: getImg(12030270), discount: 0, category: 'Personal Care' },
    { id: 106, name: 'Yellow Balm Large', price: 4.50, rating: 5, image: getImg(10843634), discount: 0, category: 'Personal Care' },
    { id: 107, name: 'Extra Care Item', price: 9.99, rating: 3, image: getImg(10171329), discount: 0, category: 'Personal Care' },

    { id: 201, name: 'Atomic Habits', price: 18.00, oldPrice: 20.00, rating: 5, image: getImg(14553185), discount: 10, category: 'Business & Finance' },
    { id: 202, name: 'Deep Work', price: 14.50, rating: 4, image: getImg(8259201), discount: 0, category: 'Business & Finance' },
    { id: 203, name: 'The Psychology of Money', price: 16.00, oldPrice: 17.50, rating: 5, image: getImg(10520202), discount: 9, category: 'Business & Finance' },
    { id: 204, name: 'Rich Dad Poor Dad', price: 12.99, rating: 4, image: getImg(8375633), discount: 0, category: 'Business & Finance' },
    { id: 205, name: 'Zero to One', price: 15.00, rating: 4, image: getImg(8259203), discount: 0, category: 'Business & Finance' },
    { id: 206, name: 'Thinking, Fast and Slow', price: 13.50, rating: 5, image: getImg(7324328), discount: 0, category: 'Business & Finance' },
    { id: 207, name: 'Clean Code', price: 35.00, rating: 5, image: getImg(8324311), discount: 0, category: 'Business & Finance' },

    { id: 301, name: 'Pride and Prejudice', price: 8.00, oldPrice: 10.00, rating: 5, image: getImg(8259400), discount: 20, category: 'Classic Literature' },
    { id: 302, name: '1984', price: 9.50, rating: 5, image: getImg(7249200), discount: 0, category: 'Classic Literature' },
    { id: 303, name: 'The Great Gatsby', price: 10.00, rating: 4, image: getImg(8259222), discount: 0, category: 'Classic Literature' },
    { id: 304, name: 'Moby Dick', price: 11.50, rating: 3, image: getImg(6259200), discount: 0, category: 'Classic Literature' },
    { id: 305, name: 'War and Peace', price: 15.00, rating: 5, image: getImg(8159201), discount: 0, category: 'Classic Literature' },
    { id: 306, name: 'Hamlet', price: 7.50, rating: 5, image: getImg(5259200), discount: 0, category: 'Classic Literature' },
    { id: 307, name: 'The Odyssey', price: 12.00, rating: 4, image: getImg(4259200), discount: 0, category: 'Classic Literature' },

    { id: 401, name: 'Harry Potter', price: 20.00, oldPrice: 21.05, rating: 5, image: getImg(8259300), discount: 5, category: 'Kids & Family' },
    { id: 402, name: 'The Hobbit', price: 18.00, rating: 5, image: getImg(8259301), discount: 0, category: 'Kids & Family' },
    { id: 403, name: "Charlotte's Web", price: 8.50, rating: 5, image: getImg(8259302), discount: 0, category: 'Kids & Family' },
    { id: 404, name: 'Matilda', price: 9.00, rating: 4, image: getImg(8259303), discount: 0, category: 'Kids & Family' },
    { id: 405, name: 'The Cat in the Hat', price: 6.00, rating: 4, image: getImg(8259304), discount: 0, category: 'Kids & Family' },
    { id: 406, name: 'Green Eggs and Ham', price: 6.50, rating: 5, image: getImg(8259305), discount: 0, category: 'Kids & Family' },
    { id: 407, name: 'The Giving Tree', price: 10.00, rating: 5, image: getImg(8259306), discount: 0, category: 'Kids & Family' }
];

export default fallbackProducts;
