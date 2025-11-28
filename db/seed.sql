INSERT INTO APP_USER (user_role, first_name, last_name, email_address, username, phone_number, password)
VALUES
    ('business', 'Downtown', 'Bakery', 'contact@downtownbakery.com', 'downtown_bakery', '555-100-0001', 'hashed_pw'),
    ('business', 'Green', 'Market', 'info@greenmarket.com', 'green_market', '555-100-0002', 'hashed_pw'),
    ('business', 'City', 'Deli', 'info@citydeli.com', 'city_deli', '555-100-0003', 'hashed_pw'),
    ('business', 'Fresh', 'Farms', 'info@freshfarms.com', 'fresh_farms', '555-100-0004', 'hashed_pw'),
    ('business', 'Morning', 'Brew', 'info@morningbrew.com', 'morning_brew', '555-100-0005', 'hashed_pw'),
    ('business', 'Bella', 'Vista', 'info@bellavista.com', 'bella_vista', '555-100-0006', 'hashed_pw'),
    ('customer', 'John', 'Doe', 'john@example.com', 'john_customer', '555-200-0001', 'hashed_pw'),
    ('customer', 'Sarah', 'Doe', 'sarah@example.com', 'sarah_customer', '555-200-0002', 'hashed_pw');

INSERT INTO FOOD_LISTING (business_id, title, description, price, quantity, category, expiration_date, pickup_start, pickup_end, is_claimed)
VALUES
    (1, 'Fresh Bread Loaves', 'Surplus from today''s batch. Safe to consume until tomorrow morning.', 0.00, 12, 'Bakery', '2025-12-15', NOW(), NOW() + INTERVAL '2 hours', FALSE),
    (1, 'Organic Vegetables', 'Locally sourced assorted vegetables.', 0.00, 25, 'Produce', '2025-12-14', NOW(), NOW() + INTERVAL '2 hours', FALSE),
    (1, 'Sandwiches & Wraps', 'Assorted fresh sandwiches and wraps.', 0.00, 8, 'Prepared', '2025-12-13', NOW(), NOW() + INTERVAL '2 hours', FALSE),
    (2, 'Fruit Basket Assortment', 'Fresh seasonal fruit assortment.', 0.00, 15, 'Produce', '2025-12-16', NOW(), NOW() + INTERVAL '2 hours', FALSE),
    (3, 'Coffee Shop Pastries', 'Variety of pastries from today''s batch.', 0.00, 20, 'Bakery', '2025-12-13', NOW(), NOW() + INTERVAL '2 hours', FALSE),
    (4, 'Restaurant Leftovers', 'Fresh dinner leftover portions.', 0.00, 30, 'Prepared', '2025-12-13', NOW(), NOW() + INTERVAL '2 hours', FALSE);

INSERT INTO CLAIMS (listing_id, customer_id)
VALUES (1, 7);

INSERT INTO REPORTS (listing_id, reported_by, reason)
VALUES (1, 7, 'User reported food as stale on pickup.');

SELECT setval(
  pg_get_serial_sequence('app_user', 'user_id'),
  COALESCE(MAX(user_id), 1),
  true
)
FROM app_user;