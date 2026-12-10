# Burnout Predictor (EBP)
### Predict. Prevent. Protect.

**Burnout Predictor** is a full-stack web application designed to identify, monitor, and help prevent employee burnout through daily check-ins, risk assessment, data visualization, and AI-powered insights.

The platform provides separate dashboards for employees and HR administrators, enabling employees to monitor their workplace well-being while helping HR teams identify burnout patterns and take preventive action.

---

## Live Application

- **Frontend:** https://burn-out-predictor.vercel.app
- **Backend:** https://burnout-predictor-backend.vercel.app
- **GitHub Repository:** https://github.com/codex8437/BurnOut-Predictor

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Objectives](#objectives)
3. [Key Features](#key-features)
4. [User Roles](#user-roles)
5. [Technology Stack](#technology-stack)
6. [System Architecture](#system-architecture)
7. [Burnout Risk Assessment](#burnout-risk-assessment)
8. [AI Integration](#ai-integration)
9. [Project Structure](#project-structure)
10. [Installation and Setup](#installation-and-setup)
11. [Environment Variables](#environment-variables)
12. [Deployment](#deployment)
13. [Security](#security)
14. [Future Enhancements](#future-enhancements)
15. [Project Information](#project-information)

---

## Project Overview

Employee burnout is a growing workplace concern that can negatively affect productivity, engagement, and employee well-being.

Traditional approaches often identify burnout only after its effects become noticeable.

**Burnout Predictor** aims to make workplace well-being monitoring more proactive by collecting daily employee check-in information and evaluating multiple workplace factors.

The application analyzes parameters such as:

- Stress Level
- Workload
- Overtime Hours
- Energy Level
- Task Delays
- Meeting Hours
- Employee Engagement
- Focus Level
- Work Pressure

Based on these parameters, the system calculates a burnout risk score and categorizes employees into Low, Medium, or High risk levels.

---

## Objectives

- Identify potential employee burnout at an early stage.
- Monitor employee well-being through daily check-ins.
- Provide HR administrators with meaningful workforce insights.
- Visualize burnout trends using interactive charts.
- Maintain secure and company-specific employee information.
- Provide AI-powered insights to support better workplace decisions.

---

## Key Features

### 1. Authentication and Authorization
- Separate registration and login for HR and employees.
- Secure password hashing using bcryptjs.
- JWT-based authentication.
- Role-based access control.
- Company-specific data isolation.

### 2. Employee Dashboard
- Submit daily workplace well-being check-ins.
- View personal burnout risk scores.
- Monitor historical check-in records.
- Track daily check-in streaks.
- View recent risk trends.
- Access an AI-powered employee assistant.

### 3. HR Dashboard
- Monitor overall employee well-being.
- View total employees and daily check-ins.
- Identify employees with elevated burnout risk.
- Analyze average workforce risk scores.
- Monitor employee engagement.
- Explore department-wise statistics.
- View recent employee check-ins.

### 4. Interactive Data Visualization
- Burnout risk distribution.
- Burnout risk trend analysis.
- Employee risk factor analysis.
- Stress and workload overview.
- Department-wise employee insights.
- Interactive and expandable charts.

### 5. AI-Powered Insights
- AI assistant for HR administrators.
- Employee-focused AI assistant.
- Context-aware responses using relevant check-in information.
- Assistance in understanding burnout-related patterns.
- Personalized workplace well-being suggestions.

### 6. Notification System
- High-risk employee notifications.
- Medium-risk employee notifications.
- Daily check-in notifications.
- Notification management.

### 7. Reports and Analytics
- Employee-specific reports.
- Historical risk analysis.
- Department-wise analysis.
- Visual representation of employee burnout patterns.

### 8. Responsive Interface
- Responsive employee and HR dashboards.
- Mobile-friendly navigation.
- Interactive settings and profile sections.
- Expandable chart views.

---

## User Roles

The application supports two primary user roles.

| Feature | Employee | HR Administrator |
|---|---|---|
| Login | Yes | Yes |
| Daily Check-in | Yes | No |
| Personal Risk Score | Yes | Yes (monitor employees) |
| Check-in History | Personal | Company-wide |
| Dashboard | Employee Dashboard | HR Dashboard |
| AI Assistant | Yes | Yes |
| Employee Management | No | Yes |
| Notifications | No | Yes |
| Reports | Personal insights | Employee and department reports |

---

## Technology Stack

### Frontend
- **React.js** – Building the user interface.
- **Vite** – Frontend development and build tool.
- **Tailwind CSS** – Styling and responsive layouts.
- **Ant Design (AntD)** – UI components.
- **Recharts** – Interactive data visualization.
- **React Router DOM** – Client-side navigation.

### Backend
- **Node.js** – JavaScript runtime environment.
- **Express.js** – REST API development.
- **MongoDB** – NoSQL database.
- **Mongoose** – MongoDB object modeling.
- **JWT (jsonwebtoken)** – Authentication.
- **bcryptjs** – Password hashing.
- **CORS** – Cross-origin resource sharing.
- **dotenv** – Environment variable management.

### AI Integration
- **Google Gemini API**
- **@google/genai** – Gemini API integration.

### Deployment and Development
- **Git & GitHub** – Version control.
- **Vercel** – Frontend and backend deployment.
- **MongoDB Atlas** – Cloud database hosting.

---

## System Architecture

The application follows a client-server architecture.

```text
             USER
               |
               v
       React Frontend
         (Vite)
               |
               v
        REST API Requests
               |
               v
       Node.js + Express
               |
       +-------+--------+
       |                |
       v                v
   MongoDB          Gemini API
   Database         AI Services
       |                |
       +-------+--------+
               |
               v
        Processed Data
               |
               v
       React Dashboard
```

The frontend communicates with the backend through REST APIs.

The backend handles authentication, business logic, database operations, burnout risk calculations, and AI-related requests.

---

## Burnout Risk Assessment

The application evaluates employee burnout risk using nine workplace parameters.

| Parameter | Weight |
|---|---:|
| Stress Level | 15% |
| Workload | 15% |
| Work Pressure | 15% |
| Overtime | 10% |
| Energy Level | 10% |
| Task Delay | 10% |
| Engagement | 10% |
| Meeting Hours | 8% |
| Focus Level | 7% |
| **Total** | **100%** |

The system calculates an overall risk score using a weighted assessment model.

The resulting score is classified into three categories:

- **Low Risk:** Good
- **Medium Risk:** Needs Attention
- **High Risk:** At Risk

The system also identifies the top contributing factors to help employees and HR administrators understand the assessment.

*Note: The risk score is an indicative workplace well-being assessment, not a medical diagnosis.*

---

## AI Integration

Burnout Predictor integrates Google's Gemini API to provide AI-powered assistance.

### Employee AI Assistant
- Helps employees understand their latest check-in.
- Provides workplace well-being suggestions.
- Answers questions related to burnout and stress management.
- Uses relevant employee check-in information as context.

### HR AI Assistant
- Helps HR administrators understand employee burnout patterns.
- Provides insights into workforce well-being.
- Assists in interpreting employee risk information.
- Supports data-informed HR decisions.

---

## Project Structure

The project follows a full-stack structure with separate frontend and backend components.

```text
BurnOut-Predictor/
│
├── backend/
│   ├── config/
│   │   └── api.js
│   │
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── controllers/
│   └── server.js
│
├── src/
│   ├── Components/
│   │   ├── HR/
│   │   └── Employee/
│   │
│   ├── Pages/
│   ├── Context/
│   ├── assets/
│   └── App.jsx
│
├── public/
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

*The structure above represents the major application areas; individual filenames may vary.*

---

