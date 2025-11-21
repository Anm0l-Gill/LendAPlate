INSERT INTO APP_USER (user_role, first_name, last_name, email_address, username, phone_number, password)
VALUES
    ('business', 'Sarah', 'Miller', 'sarah@foodrescue.com', 'sarah_business', '555-111-2222', 'hashed_pw_123'),  
    ('customer', 'John', 'Doe', 'john.doe@email.com', 'john_customer', '555-333-4444', 'hashed_pw_456');   

INSERT INTO FOOD_LISTING (
    business_id, title, description, price, quantity, category,
    pickup_start, pickup_end, is_claimed
) VALUES (
    1,
    'Fresh Bread Loaves',
    'Surplus from today''s batch. Safe to consume until tomorrow morning.',
    0.00,
    10,
    'Bakery',
    NOW(),
    NOW() + INTERVAL '2 hours',
    FALSE
);

INSERT INTO CLAIMS (listing_id, customer_id)
VALUES (1, 2);

INSERT INTO REPORTS (listing_id, reported_by, reason)
VALUES (1, 2, 'Bread was stale upon pickup.');