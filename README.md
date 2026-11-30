# Community Hub Management System

A full-stack, cloud-hosted management platform designed for a community center (fictional organization: Greenfield Community Center). This project was built as a portfolio piece to demonstrate modern web development, database management, and cloud deployment.

## 🔗 Live Demo
**[Visit the Live App Here](https://community-hub-app-delta.vercel.app)**
*(Note: The backend is hosted on Render's free tier, so it may take 30-50 seconds to wake up on the first visit.)*

## 🚀 Tech Stack
*   **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios
*   **Backend:** Python 3.12, FastAPI, SQLAlchemy, Uvicorn
*   **Database:** PostgreSQL (hosted on Supabase)
*   **Authentication:** JWT (JSON Web Tokens), bcrypt
*   **Deployment:** Vercel (Frontend), Render (Backend)

## ✨ Features
*   **Dashboard:** Real-time metrics for members, attendance, upcoming events, and monthly income.
*   **Member Management:** Full CRUD operations for community members and program assignments.
*   **Event Tracking:** Schedule events, manage capacities, and track attendance.
*   **Finance:** Track income and expenses with a clear financial summary.
*   **Authentication:** Secure JWT-based auto-login for the portfolio demo.
*   **Responsive Design:** A beautiful, modern "glassmorphism" UI that works on desktop and mobile.

## 📸 Screenshots
![Dashboard View](https://github.com/user-attachments/assets/07220737-55f3-43dc-80c2-04bd25fd27a9)

## 🛠️ Local Development
1. Clone the repo: `git clone https://github.com/keifdev/community-hub.git`
2. Frontend setup: `npm install` then `npm run dev`
3. Backend setup: Activate virtual environment (`venv\Scripts\activate`), run `pip install -r backend/requirements.txt`
4. Set up a `.env` file in the `backend` folder with your Supabase credentials.
5. Start the backend: `uvicorn app.main:app --reload`
