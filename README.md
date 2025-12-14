# 🍰 Sweet Shop

A full-stack e-commerce application for sweets built with TypeScript, React, Node.js, and MongoDB.

## Tech Stack

| Frontend                     | Backend                           | Database          |
| ---------------------------- | --------------------------------- | ----------------- |
| React 19, Vite, Tailwind CSS | Node.js, Express.js 5, TypeScript | MongoDB, Mongoose |

## Features

- **Authentication** - JWT-based login/register with role-based access (USER/ADMIN)
- **Sweet Management** - Full CRUD with categories: Cake, Pastry, Cookie, Chocolate, Candy, Indian, Ice Cream, Other
- **Stock Control** - Atomic purchase/restock operations preventing race conditions
- **Search & Filter** - By name, category, price range, stock availability with pagination

## Quick Start

### Prerequisites

Node.js 18+, MongoDB 6.0+

### Installation

```bash
git clone <repo-url> && cd Shop
cd backend && npm install
cd ../frontend && npm install
```

### Environment Setup

**Backend** (`backend/.env`):

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/sweet_shop
JWT_SECRET=your-secret-key-min-32-chars
JWT_EXPIRES_IN=15m
CORS_ORIGIN=http://localhost:5173
```

**Frontend** (`frontend/.env`):

```env
VITE_API_URL=http://localhost:5000/api
```

### Run

```bash
cd backend && npm run dev    # http://localhost:5000
cd frontend && npm run dev   # http://localhost:5173
```

## API Endpoints

### Auth

| Method | Endpoint             | Access  | Description   |
| ------ | -------------------- | ------- | ------------- |
| POST   | `/api/auth/register` | Public  | Register user |
| POST   | `/api/auth/login`    | Public  | Login         |
| GET    | `/api/auth/me`       | Private | Get profile   |

### Sweets

| Method | Endpoint                   | Access | Description          |
| ------ | -------------------------- | ------ | -------------------- |
| GET    | `/api/sweets`              | Public | List all (paginated) |
| GET    | `/api/sweets/search`       | Public | Search with filters  |
| GET    | `/api/sweets/:id`          | Public | Get by ID            |
| POST   | `/api/sweets`              | Admin  | Create sweet         |
| PUT    | `/api/sweets/:id`          | Admin  | Update sweet         |
| DELETE | `/api/sweets/:id`          | Admin  | Delete sweet         |
| POST   | `/api/sweets/:id/purchase` | User   | Purchase             |
| POST   | `/api/sweets/:id/restock`  | Admin  | Restock              |

## Project Structure

```
Shop/
├── backend/src/
│   ├── controllers/    # Request handlers
│   ├── models/         # User, Sweet schemas
│   ├── routes/         # API routes
│   ├── middleware/     # Auth, error handling
│   └── utils/          # JWT, ApiError, ApiResponse
└── frontend/src/
    ├── components/     # React components
    ├── pages/          # Route pages
    ├── context/        # Auth context
    └── api/            # API client
```

## My AI Usage

### Tools Used

- **Gemini (Google AI)** - Primary AI coding assistant for full-stack development

### How I Used AI

| Task                    | AI Usage                                                                               |
| ----------------------- | -------------------------------------------------------------------------------------- |
| **Architecture Design** | Used Gemini to brainstorm API endpoint structures and database schema design           |
| **Code Generation**     | Generated boilerplate for Express controllers, Mongoose models, and React components   |
| **Debugging**           | Asked AI to diagnose TypeScript errors (e.g., ESM import issues with `.ts` extensions) |
| **Stock Logic**         | AI helped implement atomic stock operations using MongoDB's `findOneAndUpdate`         |
| **Documentation**       | Generated this README with proper formatting and structure                             |
| **Configuration**       | Resolved `ts-node` ESM compatibility issues by switching to `tsx`                      |

### Reflection on AI Impact

**Positives:**

- ⚡ **Speed** - Reduced development time by ~40% for boilerplate code
- 🐛 **Debugging** - Quickly identified root causes of complex TypeScript/ESM issues
- 📚 **Learning** - Learned best practices for atomic database operations

**Considerations:**

- 🔍 **Review Required** - Always reviewed AI-generated code for correctness
- 🧠 **Understanding** - Ensured I understood the solutions before implementing
- ✏️ **Customization** - Adapted generated code to fit project-specific needs

**Conclusion:** AI significantly accelerated development while serving as a learning tool. It was most valuable for debugging, boilerplate generation, and exploring implementation patterns—while critical thinking remained essential for architectural decisions.

---

## Build for Production

```bash
cd backend && npm run build && npm start
cd frontend && npm run build
```

---

**Built with TypeScript, React, Node.js & MongoDB**
