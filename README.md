# 📁 Windows Explorer Web Application

> Ryansyah Firman Muhamad

---

## 🚀 Setup Instructions

### Prerequisites

- [Bun](https://bun.sh/) >= 1.0.0
- [PostgreSQL](https://www.postgresql.org/) >= 14

### Clone Repository

```bash
git clone <repository-url>
cd explorer-app
```

---

### Setting up Backend

**Path:** `explorer-app/apps/backend`

```bash
cd backend
```

**Install dependencies:**

```bash
bun install
```

**Configure database connection:**

Edit `src/infrastructure/config/database.config.ts`:

```typescript
    const connectionString = process.env.DATABASE_URL || 
    'postgres://postgres:YOUR_PASSWORD@localhost:5432/db_explorer';
```

Edit `drizzle.config.ts`:

```typescript
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'YOUR_PASSWORD',
```

**Setup database:**

Create database:

```bash
psql -U postgres -c "CREATE DATABASE db_explorer;"
```

Push schema & seed data:

```bash
bun run db:push
bun run db:seed
```

**Run backend:**

```bash
bun run dev
```

Backend will run on `http://localhost:3000` ✅

---

### Setting up Frontend

**Path:** `explorer-app/apps/frontend`

Open new terminal:

```bash
cd frontend
```

**Install dependencies:**

```bash
bun install
```

**Run frontend:**

```bash
bun run dev
```

Frontend will run on `http://localhost:5173` ✅

---

## 🎮 Usage

1. Open browser at `http://localhost:5173`
2. Click folders in left panel to view contents
3. Use search bar to find folders
4. Click arrows (▶/▼) to expand/collapse folders
5. Use "Expand All" / "Collapse All" buttons for quick navigation

---

## 🛠️ Tech Stack

### Backend
- **Runtime:** Bun
- **Framework:** Elysia
- **Database:** PostgreSQL
- **ORM:** Drizzle ORM
- **Language:** TypeScript

### Frontend
- **Framework:** Vue 3
- **Build Tool:** Vite
- **HTTP Client:** Axios
- **Language:** TypeScript

---

## 📄 License

MIT License - See [LICENSE](./LICENSE) file for details

---

**Built with ❤️ using modern web technologies**