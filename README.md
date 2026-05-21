# Innovate Inc. — Auth API

A lightweight Express REST API providing user registration and JWT-based login.

## Tech Stack

| Package | Purpose |
|
| express
| mongoose
| bcrypt
| jsonwebtoken
| dotenv

---

## Getting Started

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd innovate-inc-auth
npm install
```

### 2. Configure Environment

Create your own `.env` and fill in your values:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/innovate_inc
JWT_SECRET=your_super_secret_jwt_key_here
```

### 3. Run the Server

```bash
npm start
npm run dev
```

## Project Structure

```
innovate-inc-auth/
├── models/
│   └── User.js          # Mongoose schema, pre-save hash hook, isCorrectPassword method
├── routes/
│   └── userRoutes.js    # /register and /login route handlers
├── server.js            # Express app entry point + DB connection
├── .env.example         # Environment variable template
├── .gitignore
└── package.json
```