# Gym Management System — Full Stack Application

Gym Management System is a full stack web application designed to manage the daily operations of a gym, including administrators and members.

The system was built to reflect real-world business logic and internal management workflows.

---

## Project Overview

The application supports two main roles:

### Admin
- Manage members
- Assign personalized workout routines
- Track attendance
- Manage memberships and payments
- Monitor overall gym activity

### Member
- View assigned workout routines
- Track personal progress and weights
- Check attendance history
- View available classes and schedules

---

## Project Structure

```text
/
├── backend/   # Node.js + Express REST API
└── frontend/  # React client application

## Key Features

-Role-based authentication (Admin / Member)
-JWT-based authentication
-Personalized workout routines
-Attendance and progress tracking
-Membership and payment management
-REST API with modular architecture
-Environment-based configuration

## Tech Stack

## Frontend

-React
-JavaScript (ES6+)
-Context API
-HTML5 / CSS3

## Backend

-Node.js
-Express.js
-JWT Authentication
-Sequelize ORM

## Database

-MySQL

## Tools & Workflow

-Git & GitHub
-RESTful architecture
-Modular folder structure

Getting Started (Local Development)
Clone the repository
git clone https://github.com/ValenGodoy26/gym-management-system.git
cd gym-management-system

Backend setup
cd backend
npm install


Create a .env file:
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=gym_management
JWT_SECRET=your_secret


Run backend:

npm run dev

Frontend setup
cd frontend
npm install
npm run dev

Notes
This project was developed as part of a real-world management scenario and is published for portfolio purposes.

License
For educational and portfolio use.
