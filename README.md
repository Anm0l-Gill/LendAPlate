<div align="center">
  <img src="./client/src/assets/logo-preview.png" alt="LendAPlate" />
</div>

<hr>

<div align="center">
  <strong>Rescue Food, Reduce Waste, Support Your Community</strong>
</div>

<div align="center">
  <img src="./client/src/assets/listings-preview.png" alt="LendAPlate Screenshot" />
</div>

---

## About LendAPlate

LendAPlate is a simple food-rescue and surplus-sharing platform designed to reduce food waste and support local communities.  
Restaurants, event hosts, and organizations can post extra food, while customers can browse, search, and claim items for pickup.

This project is inspired by real food-rescue systems and focuses on sustainability, accessibility, and community impact.

---

## Tech Stack

**Frontend**
- React + TypeScript  
- TailwindCSS + ShadCN UI  
- Vite development environment  

**Backend**
- Python Django REST API  
- PostgreSQL database  
- Dockerized services for easy setup  

**DevOps**
- Docker Compose (frontend, backend, database)  
- Seeded database with sample listings and admin account 

---

## Key Features

### User Roles
#### **1. Customer Account (Regular User)**
- Browse available surplus food listings  
- Search and filter items by category  
- Claim items for pickup during posted time windows  

#### **2. Business Account (Restaurants / Event Hosts)**
- Post surplus food listings  
- Manage posted items  
- Help reduce food waste through responsible sharing  

#### **3. Admin Account**
- Oversee platform usage  
- Manage abuse reports  
- Ensure fair use and listing accuracy  

---

## Installation

To get LendAPlate running locally using Docker, follow these steps:

### Prerequisites

- [Docker Desktop](https://www.docker.com/) installed on your machine
- `.env` file (must be obtained from one of the project creators)

### Step 1: Clone the Repository

Start by downloading the project files to your local machine.

```bash
git clone https://csgit.ucalgary.ca/anmoldeep.gill/seng513-202509-group-24.git
```

### Step 2: Get the `.env` File

You’ll need a `.env` file containing the required environment variables for the app to function.

>📩 Reach out to one of the maintainers to request this file (gillanmoldeep2006@gmail.com).
>🚫 **Do not share with unauthorized parties.**

### Step 3: Copy `.env` file into directories
```bash
/seng513-202509-group-24/.env
/seng513-202509-group-24/server/.env
```

### Step 4: Run Docker Commands

> ⚠️ Make sure Docker Desktop is open and running before executing any Docker commands.

```bash
docker-compose -f docker-compose-base.yml -f docker-compose-override-dev.yml up --build
```
### Step 4: Visit Project in Browser

> Database should be populated with listings and an default admin should be added. Refer to `.env` file for admin details.
> Note for authorization purposes, to visit admin dash board visit `http://localhost:5173/admin`

```bash
http://localhost:5173/
```

## License
MIT