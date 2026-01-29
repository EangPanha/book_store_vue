USE book_store;

SET @seller_password = '$2a$10$Aja.2dgwWvXbeoAugx/RkOtUe.JXdYZnSy9rs7zSLzid0unXaLbkK';

INSERT IGNORE INTO users (name, email, phone, password, role, address, created_at, updated_at) VALUES
('Angkor Books', 'seller1@bookstore.local', '010000001', @seller_password, 'vendor', 'Phnom Penh', NOW(), NOW()),
('Lotus Reads', 'seller2@bookstore.local', '010000002', @seller_password, 'vendor', 'Siem Reap', NOW(), NOW()),
('Mekong Stationery', 'seller3@bookstore.local', '010000003', @seller_password, 'vendor', 'Battambang', NOW(), NOW());

INSERT INTO sellers (user_id, name, description, logo, rating, verified, contact)
SELECT u.id,
       'Angkor Books',
       'Independent bookstore specializing in classic literature and Khmer editions.',
       'https://placehold.co/200x200?text=Angkor',
       4.8,
       1,
       'seller1@bookstore.local'
FROM users u
WHERE u.email = 'seller1@bookstore.local'
  AND NOT EXISTS (SELECT 1 FROM sellers s WHERE s.user_id = u.id);

INSERT INTO sellers (user_id, name, description, logo, rating, verified, contact)
SELECT u.id,
       'Lotus Reads',
       'Curated bestsellers and business titles with weekly promotions.',
       'https://placehold.co/200x200?text=Lotus',
       4.6,
       1,
       'seller2@bookstore.local'
FROM users u
WHERE u.email = 'seller2@bookstore.local'
  AND NOT EXISTS (SELECT 1 FROM sellers s WHERE s.user_id = u.id);

INSERT INTO sellers (user_id, name, description, logo, rating, verified, contact)
SELECT u.id,
       'Mekong Stationery',
       'Office and school supplies plus a growing selection of children books.',
       'https://placehold.co/200x200?text=Mekong',
       4.4,
       0,
       'seller3@bookstore.local'
FROM users u
WHERE u.email = 'seller3@bookstore.local'
  AND NOT EXISTS (SELECT 1 FROM sellers s WHERE s.user_id = u.id);
