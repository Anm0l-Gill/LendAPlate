# How to Run Database Schema and Seeding Scripts

## Overview
This repository contains the database schema and initial data for the Lend-A-Plate application. The database uses PostgreSQL and includes all necessary tables, relationships, and constraints.

Included files:

- `init.sql` – Creates tables and defines relationships.
- `seed.sql` – Populates the tables with initial data.
- `README.md` – Instructions for running the scripts.

---

## Prerequisites

- Docker and Docker Compose installed

---

## Running the Schema and Seed Scripts Using Docker

1. Start the Docker containers:

    ```bash
    docker-compose -f docker-compose-base.yml -f docker-compose-override-dev.yml up --build
    ```

2. Enter the database container:
    ```bash
    docker exec -it <db_container_name> bash
    ```
    - Replace <db_container_name> with the name of your running database container, which you can find using docker ps.

3. Access PostgreSQL CLI:
    ```bash
    psql -U <DB_USER> -d <DB_NAME>
    ```
    - Replace <DB_USER> and <DB_NAME> with the values from your .env file.

4. Verify tables and data:
    ```bash
    -- List all tables --
    \dt

    -- View data --
    SELECT * FROM <TABLE_NAME>; -- e.g., APP_USER, FOOD_LISTING
    ```

5. Exit PostgreSQL CLI and container:
    ```bash
    \q
    exit
    ```

## Resetting the Database

1. Stop containers and remove all database data:

    ```bash
    docker-compose -f docker-compose-base.yml -f docker-compose-override-dev.yml down -v
    ```

2. Rebuild and start containers with a fresh database:

    ```bash
    docker-compose -f docker-compose-base.yml -f docker-compose-override-dev.yml up --build
    ```

