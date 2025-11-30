DROP TYPE IF EXISTS card_type_enum ;
DROP TYPE IF EXISTS user_role;

CREATE TYPE user_role AS ENUM ('admin', 'business', 'customer');
CREATE TYPE card_type_enum as ENUM ('Debit', 'Credit');

CREATE TABLE ADMIN(
Admin_Id					INT					                            NOT NULL,
Username					VARCHAR(30)                                     NOT NULL UNIQUE,	
Phone_number				VARCHAR(15)				                        NOT NULL,
Password					VARCHAR(255)				                   	NOT NULL,
PRIMARY KEY (Admin_Id)				
);

CREATE TABLE APP_USER (
User_id                     BIGSERIAL,
User_role                   user_role                                       NOT NULL,     
First_name					VARCHAR(30)			                            NOT NULL,
Last_name					VARCHAR(30)			                            NOT NULL,
Email_address				VARCHAR(255)		                            NOT NULL,
Username					VARCHAR(30)			                            NOT NULL UNIQUE,
Phone_number				VARCHAR(15)			                            NOT NULL UNIQUE,
Password					VARCHAR(255)		                            NOT NULL,
PRIMARY KEY (User_id)
);

CREATE TABLE FOOD_LISTING(
Listing_id                  BIGSERIAL,
Business_id                 INT                                             NOT NULL,
Title                       VARCHAR(100)                                    NOT NULL,
Description                 TEXT                                            NOT NULL,
Price                       DECIMAL(10,2)                                   ,
Quantity                    INT                                             NOT NULL,  
Category                    VARCHAR(50), 
Expiration_date             TIMESTAMP, 
Pickup_start                TIMESTAMP,                                                 
Pickup_end                  TIMESTAMP,
Is_claimed                  BOOLEAN DEFAULT FALSE, 
Created_at                  TIMESTAMP                                       NOT NULL DEFAULT CURRENT_TIMESTAMP,                                  
PRIMARY KEY (Listing_id),
FOREIGN KEY (Business_id) REFERENCES APP_USER(User_id) ON DELETE CASCADE
);

CREATE TABLE CLAIMS (
Claim_id                    BIGSERIAL                                       NOT NULL,
Listing_id                  INT                                             NOT NULL,
Customer_id                 INT                                             NOT NULL,
Claim_time                  TIMESTAMP                                       NOT NULL DEFAULT CURRENT_TIMESTAMP,
PRIMARY KEY (Claim_id),
FOREIGN KEY (Listing_id) REFERENCES FOOD_LISTING(Listing_id) ON DELETE CASCADE,
FOREIGN KEY (Customer_id) REFERENCES APP_USER(User_id) ON DELETE CASCADE
);

CREATE TABLE PAYMENT(
Payment_id					BIGSERIAL 					                    NOT NULL UNIQUE,
Card_number					VARCHAR(16) 				                    NOT NULL UNIQUE,
Listing_id                  INT 				                            NOT NULL,
User_id					    INT					                            NOT NULL,
Status						BOOLEAN					                        NOT NULL,
Date						TIMESTAMP                                       NOT NULL,
PRIMARY KEY (Payment_id, Card_number, Listing_id, User_id)
);

CREATE TABLE CARD(
Payment_id					INT 					                        NOT NULL UNIQUE,
Expiration_date				DATE    				                        NOT NULL,
Card_type					card_type_enum      		                    NOT NULL,
CVV						    INT 					                        NOT NULL,
Card_holder					VARCHAR(15)					                    NOT NULL,
PRIMARY KEY (Payment_id)
);

CREATE TABLE REPORTS(
Report_id                   BIGSERIAL                                       NOT NULL,
Listing_id                  INT                                             NOT NULL,
Reported_by                 INT                                             NOT NULL,
Reason                      VARCHAR(255),
PRIMARY KEY (Report_id),
FOREIGN KEY (Listing_id) REFERENCES FOOD_LISTING(Listing_id) ON DELETE CASCADE,
FOREIGN KEY (Reported_by) REFERENCES APP_USER(User_id) ON DELETE CASCADE
);