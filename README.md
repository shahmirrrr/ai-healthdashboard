# 🏥 AI Health Dashboard

A full-stack AI-powered health monitoring application with personalized insights, health logging, and smart analytics.

## 🚀 Tech Stack

**Frontend:** React.js, Tailwind CSS, Framer Motion, Recharts, Chart.js  
**Backend:** Node.js, Express.js  
**Database:** MongoDB (Mongoose)  
**Auth:** JWT Authentication  
**AI:** OpenAI GPT-4  
**PDF:** jsPDF  
**Email:** Nodemailer  

## 📁 Project Structure

```
ai-healthdashboard/
├── client/          # React frontend
└── server/          # Express backend
```

## ⚙️ Setup Instructions

### Prerequisites
- Node.js >= 18
- MongoDB (local or MongoDB Atlas)
- OpenAI API Key

### 1. Clone & Install

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Environment Variables

**server/.env**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai-healthdashboard
JWT_SECRET=your_super_secret_jwt_key_here
OPENAI_API_KEY=your_openai_api_key_here
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
CLIENT_URL=http://localhost:5173
```

**client/.env**
```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=AI Health Dashboard
```

### 3. Run the Application

```bash
# Terminal 1 - Start the backend server
cd server
npm run dev

# Terminal 2 - Start the frontend
cd client
npm run dev
```

### 4. Access the App

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## 🌟 Features

- 📊 Real-time health metrics dashboard
- 🤖 AI-powered health insights via GPT-4
- 📝 Health logging (symptoms, meals, sleep, water, exercise)
- 📈 Interactive analytics with beautiful charts
- 📅 Appointment booking & management
- 💊 Medication tracking with reminders
- 📄 PDF health report generation
- 🌙 Dark/Light mode
- 📱 Fully responsive design
