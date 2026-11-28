# Aurelia Library — Library Management System

A full-stack Library Management System built with **Spring Boot 3 + MySQL** on the backend and **React + TypeScript + Tailwind CSS + Framer Motion** on the frontend.

## Tech Stack

### Backend (`backend/`)
- Java 21 + Spring Boot 3.4 (Maven)
- Spring Web, Spring Data JPA, Spring Security, Bean Validation
- JWT (`jjwt`) + BCrypt password hashing
- MySQL 8+ (`mysql-connector-j`) with auto-created database (`aurelia_library`) & auto-seeded 12 books

### Frontend (`frontend/`)
- React 18 + Vite + TypeScript
- Tailwind CSS
- Framer Motion (page transitions, staggered cards, sliding active pills, spring modals)
- Lucide React icons + Toast notification system

## Features

- **Authentication:** User registration with auto-generated unique `memberId` (`LIB-YYYY-XXXXX`), login, logout, and JWT session handling.
- **Book Catalog:** Debounced search (title, author, description), animated genre filter pills, live stock progress bar, and out-of-stock badges.
- **Borrowing:** 7-day loan period, atomic stock decrement, duplicate active-borrow prevention.
- **Dashboard:** Profile card with one-click Copy Member ID, live stats (Active Loans, Overdue Books, Estimated Fine), 7-day extension with Member ID verification, and custom return confirmation + summary modal.
- **Overdue Fine:** Automatically calculated at **1,000 MMK/day**.

## How to Run

### 1) MySQL Setup
Make sure your MySQL server is running on `localhost:3306`. The database `aurelia_library` is created automatically (`createDatabaseIfNotExist=true`), and 12 sample books are seeded automatically on first startup.

Configure your MySQL credentials in `backend/src/main/resources/application.properties` or via environment variables:
- `DB_URL` (default: `jdbc:mysql://localhost:3306/aurelia_library?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC`)
- `DB_USERNAME` (default: `root`)
- `DB_PASSWORD` (default: empty)

### 2) Backend (`http://localhost:5000`)
```powershell
cd backend
mvn spring-boot:run
```
Run backend tests (uses in-memory H2 in MySQL mode):
```powershell
cd backend
mvn test
```

### 3) Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
