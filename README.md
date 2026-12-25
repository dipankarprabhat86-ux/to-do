# TaskFlow – Full Stack To-Do Application

TaskFlow is a full-stack task management application that helps users organize, track, and manage their daily tasks with a clean and modern dashboard.

## Live Demo

- **Frontend:** https://taskflow-frontend-one-pi.vercel.app
- **Backend:** https://taskflow-backend-ua4g.onrender.com

## Features

- User registration and login with JWT authentication
- Secure password hashing
- User-specific task management
- Create, edit, complete, and delete tasks
- Task priorities (High, Medium, Low)
- Task categories
- Due dates and overdue task tracking
- Search and task filtering
- Dashboard statistics and progress tracking
- Profile editing
- Change password functionality
- MongoDB database integration
- Responsive dark-themed dashboard

## Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

### Deployment
- Vercel (Frontend)
- Render (Backend)
- MongoDB Atlas (Database)

## Project Structure

```text
to-do/
├── frontend/       # React frontend
│   └── src/
├── backend/        # Express backend
│   └── src/
├── README.md
└── .gitignore
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/dipankarprabhat86-ux/to-do.git
cd to-do
```

### 2. Run the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Start the backend:

```bash
npm run dev
```

### 3. Run the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Start the frontend:

```bash
npm run dev
```

## Environment Variables

| Variable | Description |
|---|---|
| PORT | Backend server port |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret key for JWT authentication |
| VITE_API_URL | Backend API base URL for frontend |

## Author

Dipankar Prabhat

GitHub: [dipankarprabhat86-ux](https://github.com/dipankarprabhat86-ux)
