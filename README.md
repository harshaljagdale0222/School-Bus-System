# School Bus & Van Management System

A full-stack MERN (MongoDB, Express.js, React.js + Vite, Node.js) web application for single-school and fleet transportation owners.

## Architecture Overview

- **Frontend (`frontend/`)**: React 18 + Vite single-page application using React Router DOM, Axios, Lucide React icons, Recharts, jsPDF, XLSX, and date-fns.
- **Backend (`backend/`)**: Node.js + Express.js REST API using Mongoose ODM, Helmet, CORS, Morgan, bcryptjs, and JSON Web Tokens.
- **Database**: MongoDB (MongoDB Atlas or local MongoDB Community Server).

## Phase 1 Setup Instructions

### 1. Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment Variables

Copy `backend/.env.example` to `backend/.env` and update `MONGO_URI` with your MongoDB Atlas connection string (or local MongoDB URI):

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/school_bus_management?retryWrites=true&w=majority
JWT_SECRET=your_secure_random_secret
```

### 3. Run Development Servers

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### 4. Verify Phase 1

- Backend Health Endpoint: `http://localhost:5000/api/health`
- Frontend Status Page: `http://localhost:5173`
