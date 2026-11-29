# Aurelia Library

A full-stack library management web app with online book reservation, QR pickup slips, and a librarian counter dashboard. This is a rebuilt and expanded implementation of my second-year university project, migrated to Spring Boot + MySQL on the backend and React + Tailwind CSS on the frontend.

## Stack

- **Backend:** Java 21, Spring Boot 3.4, Spring Security (JWT), Spring Data JPA, MySQL
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion

## What You Can Do

### Reader
- **Browse & Search:** Explore Myanmar novels, comics, short stories, philosophy, and translated titles with debounced search, category filters, and sorting (newest, highest rated, most borrowed, A-Z).
- **Online Reservation & QR Pickup Slip:** Reserve an available book online to hold a copy for 48 hours and receive a pickup code (`AUR-XXXXXX`) with a scannable QR code and printable receipt.
- **Manage Loans:** View reserved and borrowed books in your dashboard, cancel pending reservations, extend active loans by 7 days (verified with your `LIB-YYYY-XXXXX` Member ID), and return books with automatic overdue fine calculation (`1,000 MMK/day`).
- **Reviews & Discovery:** Rate books (1-5 stars), leave or edit reviews, browse similar titles, and use the random book picker on the home page.
- **UI Preferences:** Switch between Light/Dark mode and English/Myanmar interface labels.

### Librarian (Admin)
- **Counter Desk (QR):** Scan or enter a member's pickup code to hand over reserved books (`RESERVED -> BORROWED`, starting the 7-day loan) or check returned books back in.
- **Catalog Management:** Add, edit, and remove books while preventing deletion of titles with active reservations or loans.
- **Members & Fines:** Inspect all registered members, view each member's borrow history and unpaid fines, and mark fines as paid.

## Running Locally

### 1. Backend (`http://localhost:5000`)
Start your local MySQL server on port `3306`. The database `aurelia_library`, 12 Myanmar books, and a default admin account are seeded automatically on startup.

```powershell
cd backend
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
mvn spring-boot:run
```

Run tests (uses in-memory H2):
```powershell
cd backend
mvn test
```

### 2. Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm install
npm run dev
```

### Default Admin Account
- **Email:** `admin@aurelia.lib`
- **Password:** `admin1234`
