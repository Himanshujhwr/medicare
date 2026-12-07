# MediCare — Smart Hospital & Pharmacy Management System

A full-stack hospital and pharmacy management application that connects patients, doctors, pharmacists, and administrators through a role-based platform.

## 1. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite 8 |
| Styling | Tailwind CSS 4, CSS |
| Routing | React Router |
| Backend | Node.js 22, Express.js, TypeScript |
| Database | PostgreSQL 17 |
| ORM | Prisma 7 |
| Authentication | JWT, bcrypt |
| API Communication | Axios |
| Charts | Recharts |

## 2. Features

### Patient
- Secure registration and login
- Search and view doctors
- View doctor profiles and available appointment slots
- Book and manage appointments
- View prescriptions
- Order medicines from the pharmacy
- Book laboratory tests and view booking status

### Doctor
- View doctor dashboard
- View appointment queue
- Complete appointments
- Create prescriptions linked to appointments
- View patient and appointment information

### Pharmacist
- View medicine inventory
- Manage medicine stock
- View and process medicine orders
- Monitor medicine availability

### Admin
- View hospital dashboard and statistics
- Manage doctors and patients
- Manage appointments
- Monitor pharmacy and hospital activity
- View reports

## 3. Project Structure

```text
MediCare/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── generated/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── scripts/
│   │   ├── services/
│   │   └── server.ts
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   ├── .env.example
│   └── package.json
│
├── database/
│   └── medicare_dump.sql
│
├── docs/
│   ├── login.png
│   ├── patient-dashboard.png
│   ├── doctor-search.png
│   ├── my-orders.png
│   ├── pharmacist-dashboard.png
│   └── admin-dashboard.png
│
├── .gitignore
└── README.md
```

## 4. Prerequisites

Install the following:

- Node.js 22 or later
- npm
- PostgreSQL 17
- Git

## 5. Setup Instructions

### Step 1: Clone the repository

```bash
git clone https://github.com/Himanshujhwr/medicare.git
cd medicare
```

### Step 2: Restore the PostgreSQL database

Create a database named `medicare`:

```bash
createdb -U postgres -h localhost -p 5432 medicare
```

Restore the database dump:

```bash
psql -U postgres -h localhost -p 5432 -d medicare -f database/medicare_dump.sql
```

The database dump contains the schema and seeded application data.

### Step 3: Configure the backend

Open a terminal:

```bash
cd backend
npm install
```

Create the environment file:

```cmd
copy .env.example .env
```

Update `backend/.env` with your local configuration:

```env
DATABASE_URL="postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/medicare?schema=public"
JWT_SECRET="YOUR_GENERATED_SECRET"
PORT=5000
```

Replace the placeholders with your local PostgreSQL password and a secure JWT secret.

Start the backend:

```bash
npm run dev
```

Backend URL: `http://localhost:5000`

### Step 4: Configure the frontend

Open another terminal from the project root:

```bash
cd frontend
npm install
```

Create the environment file:

```cmd
copy .env.example .env
```

Configure `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend URL: `http://localhost:5173`

## 6. Demo Login Credentials

Use the following seeded demo accounts:

| Role | Email | Password |
|---|---|---|
| Admin | admin@medicare.in | admin123 |
| Doctor | dr.rao@medicare.in | doctor123 |
| Patient | priya@medicare.in | patient123 |
| Pharmacist | pharma@medicare.in | pharma123 |

These accounts are provided for evaluation and demonstration.

## 7. Database Information

| Configuration | Value |
|---|---|
| Database | PostgreSQL |
| Database Name | medicare |
| Host | localhost |
| Port | 5432 |
| ORM | Prisma |

### Database Restore Command

```bash
psql -U postgres -h localhost -p 5432 -d medicare -f database/medicare_dump.sql
```

The database dump includes the schema and seeded records.

## 8. Application Ports

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |
| API Base URL | http://localhost:5000/api |
| PostgreSQL | localhost:5432 |

## 9. Application Screenshots

### Login Page

![MediCare Login](docs/login.png)

### Patient Dashboard

![Patient Dashboard](docs/patient-dashboard.png)

### Doctor Search

![Doctor Search](docs/doctor-search.png)

### My Orders

![My Orders](docs/my-orders.png)

### Pharmacist Dashboard

![Pharmacist Dashboard](docs/pharmacist-dashboard.png)

### Admin Dashboard

![Admin Dashboard](docs/admin-dashboard.png)

## 10. Important Business Rules

- Role-based access control for protected operations.
- Appointment booking checks for overlapping slots.
- Medicine stock is updated when orders are placed.
- Medicine quantities and other numeric inputs are validated.
- Expired medicines should not be ordered.
- Doctor availability is checked during booking.
- User accounts and appointment records are handled through the database.

## 11. Limitations and Scope

- Real payment gateway integration is outside the current scope.
- Real SMS and email notifications are not implemented.
- Video consultation is not included.
- The application is intended as a demonstration and skill-evaluation project, not a production-ready clinical system.

## 12. Author

**Himanshu Jhanwar**

Project: MediCare — Smart Hospital & Pharmacy Management System
