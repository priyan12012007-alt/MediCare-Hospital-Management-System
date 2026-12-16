# MediCare – Hospital Management System

A full-stack educational Hospital Management System built with **React.js (Vite)**, **Node.js**, **Express.js (CommonJS)**, **MongoDB**, **Mongoose**, and **bcryptjs** — intentionally built **without JWT, access tokens, refresh tokens, or session middleware**.

> **Classroom Learning Notice:** `bcryptjs` is used strictly for hashing passwords on registration (`bcrypt.hash`) and verifying credentials on login (`bcrypt.compare`). Because no JWT or session mechanism is implemented, subsequent requests are **not** cryptographically authenticated. All patient records, doctors, and appointments are **fictional demonstration data**.

---

## 1. Project Folder Structure

```text
HMS/
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   └── seed.js
│   ├── controllers/
│   │   ├── appointmentController.js
│   │   ├── authController.js
│   │   ├── doctorController.js
│   │   ├── medicalRecordController.js
│   │   └── patientController.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   ├── MedicalRecord.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   ├── medicalRecordRoutes.js
│   │   └── patientRoutes.js
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   │   └── images/
│   │       └── doctors/
│   │           └── doctor-1.svg ... doctor-8.svg
│   ├── src/
│   │   ├── assets/
│   │   │   └── hero-hospital.svg
│   │   ├── components/
│   │   │   ├── DemoNoticeBanner.jsx
│   │   │   ├── DoctorCard.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── PortalLayout.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── context/
│   │   │   └── DemoUserContext.jsx
│   │   ├── pages/
│   │   │   ├── AppointmentsPage.jsx
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── ContactPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── DoctorsPage.jsx
│   │   │   ├── HomePage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── MedicalRecordsPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## 2. Prerequisites & Setup Guide

### Step 1: Install Node.js
1. Download the LTS installer from [https://nodejs.org/](https://nodejs.org/) (v18+ or v20+ recommended).
2. Run the installer with default options.
3. Verify installation in a terminal:
   ```bash
   node -v
   npm -v
   ```

### Step 2: Install MongoDB
1. Download **MongoDB Community Server** from [https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community).
2. During installation on Windows, select **Install MongoDB as a Service**.
3. Optionally install **MongoDB Compass** to inspect collections (`users`, `doctors`, `appointments`, `medicalrecords`).

### Step 3: Connect MongoDB
1. Ensure the MongoDB service is running locally on port `27017`.
2. In `backend/.env` (see `backend/.env.example`):
   ```env
   PORT=3000
   MONGO_URI=mongodb://127.0.0.1:27017/hospital_management
   CORS_ORIGIN=http://localhost:5173
   ```
3. When the backend starts, `backend/config/db.js` connects to `hospital_management` and `backend/config/seed.js` automatically seeds 8 fictional doctors, 1 fictional demo patient (`demo.patient@medicare.local` / `Password123!`), 4 sample appointments, and 3 fictional medical records if the collections are empty.

---

## 3. Installation & Run Commands

### Backend Setup & Run
```bash
cd backend
npm install
# Start in development mode with nodemon:
npm run dev
# Or start normally:
npm start
```
Backend API runs at `http://localhost:3000`.

### Frontend Setup & Run
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173` (with Vite `/api` proxy forwarding to `http://localhost:3000`).

### Open the Website in Browser
Open your browser and go to:
- `http://localhost:5173`

Demo Patient Login Credentials (fictional):
- **Email:** `demo.patient@medicare.local`
- **Password:** `Password123!`

---

## 4. Postman API Testing Guide

Base URL: `http://localhost:3000`

### 1. Patient Registration
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/auth/register`
- **Headers:** `Content-Type: application/json`
- **Body (JSON):**
  ```json
  {
    "name": "Maya Lin",
    "email": "maya.lin@example.com",
    "phone": "555-0177",
    "dateOfBirth": "1997-08-21",
    "gender": "Female",
    "address": "125 Maple Grove Ave, Demo City",
    "password": "Password123!",
    "confirmPassword": "Password123!"
  }
  ```
- **Expected HTTP Status:** `201 Created`
- **Expected Response:**
  ```json
  {
    "success": true,
    "message": "Patient registration successful.",
    "demoNotice": "Educational demo: password hashed with bcryptjs. No JWT or session token is issued.",
    "user": {
      "_id": "...",
      "name": "Maya Lin",
      "email": "maya.lin@example.com",
      "phone": "555-0177",
      "dateOfBirth": "1997-08-21T00:00:00.000Z",
      "gender": "Female",
      "address": "125 Maple Grove Ave, Demo City",
      "role": "PATIENT"
    }
  }
  ```

### 2. Duplicate Email Registration
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/auth/register`
- **Headers:** `Content-Type: application/json`
- **Body (JSON):** Re-send the same payload as Test #1.
- **Expected HTTP Status:** `409 Conflict`
- **Expected Response:**
  ```json
  {
    "success": false,
    "message": "An account with this email address already exists."
  }
  ```

### 3. Login with Correct Password
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/auth/login`
- **Headers:** `Content-Type: application/json`
- **Body (JSON):**
  ```json
  {
    "email": "maya.lin@example.com",
    "password": "Password123!"
  }
  ```
- **Expected HTTP Status:** `200 OK`
- **Expected Response:**
  ```json
  {
    "success": true,
    "message": "Login successful.",
    "demoNotice": "Educational demo only: credentials verified via bcrypt.compare(). Subsequent requests are not token- or session-authenticated.",
    "user": {
      "_id": "...",
      "name": "Maya Lin",
      "email": "maya.lin@example.com",
      "role": "PATIENT"
    }
  }
  ```

### 4. Login with Incorrect Password
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/auth/login`
- **Headers:** `Content-Type: application/json`
- **Body (JSON):**
  ```json
  {
    "email": "maya.lin@example.com",
    "password": "WrongPassword999"
  }
  ```
- **Expected HTTP Status:** `401 Unauthorized`
- **Expected Response:**
  ```json
  {
    "success": false,
    "message": "Invalid email or password."
  }
  ```

### 5. Get All Doctors
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/doctors` (optional query params: `?specialization=Cardiologist&search=Elena`)
- **Headers:** None required
- **Body:** None
- **Expected HTTP Status:** `200 OK`
- **Expected Response:**
  ```json
  {
    "success": true,
    "count": 8,
    "doctors": [
      {
        "_id": "...",
        "name": "Dr. Elena Vance",
        "specialization": "Cardiologist",
        "qualification": "MD, FACC (Cardiology)",
        "experience": 14,
        "consultationFee": 150,
        "availability": "Mon - Fri | 09:00 AM - 02:00 PM"
      }
    ]
  }
  ```

### 6. Get Doctor by ID
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/doctors/<DOCTOR_OBJECT_ID>`
- **Headers:** None required
- **Body:** None
- **Expected HTTP Status:** `200 OK` (or `404 Not Found` if ID does not exist)
- **Expected Response:**
  ```json
  {
    "success": true,
    "doctor": {
      "_id": "<DOCTOR_OBJECT_ID>",
      "name": "Dr. Elena Vance",
      "specialization": "Cardiologist"
    }
  }
  ```

### 7. Book Appointment
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/appointments`
- **Headers:** `Content-Type: application/json`
- **Body (JSON):** (Use a valid `<DOCTOR_OBJECT_ID>` from Test #5 and a future `YYYY-MM-DD` date)
  ```json
  {
    "patientName": "Maya Lin",
    "phone": "555-0177",
    "doctorId": "<DOCTOR_OBJECT_ID>",
    "appointmentDate": "2027-01-15",
    "appointmentTime": "10:30 AM",
    "reason": "Annual preventive heart screening"
  }
  ```
- **Expected HTTP Status:** `201 Created`
- **Expected Response:**
  ```json
  {
    "success": true,
    "message": "Appointment booked successfully.",
    "appointment": {
      "_id": "...",
      "appointmentId": "APT-482910",
      "patientName": "Maya Lin",
      "status": "Pending",
      "appointmentTime": "10:30 AM"
    }
  }
  ```

### 8. Get Appointments
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/appointments`
- **Headers:** None required
- **Body:** None
- **Expected HTTP Status:** `200 OK`
- **Expected Response:**
  ```json
  {
    "success": true,
    "count": 5,
    "appointments": [ ... ]
  }
  ```

### 9. Cancel Appointment
- **Method:** `PATCH`
- **URL:** `http://localhost:3000/api/appointments/<APPOINTMENT_ID_OR_APT_CODE>/cancel`
- **Headers:** `Content-Type: application/json`
- **Body:** None
- **Expected HTTP Status:** `200 OK`
- **Expected Response:**
  ```json
  {
    "success": true,
    "message": "Appointment cancelled successfully.",
    "appointment": {
      "_id": "...",
      "appointmentId": "APT-482910",
      "status": "Cancelled"
    }
  }
  ```

### 10. Get Medical Records
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/medical-records`
- **Headers:** None required
- **Body:** None
- **Expected HTTP Status:** `200 OK`
- **Expected Response:**
  ```json
  {
    "success": true,
    "count": 3,
    "demoNotice": "Classroom demo: fictional sample medical records only. Public endpoints do not expose real patient records.",
    "records": [
      {
        "recordId": "REC-2026-001",
        "diagnosis": "Routine Cardiovascular Screening — Normal Sinus Rhythm",
        "prescription": "Daily 30-minute brisk walking; maintain balanced low-sodium diet."
      }
    ]
  }
  ```

### 11. Get Patient Profile
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/patients/profile` (optionally pass `?email=maya.lin@example.com` or `?patientId=<USER_ID>`; defaults to the fictional demo patient)
- **Headers:** None required
- **Body:** None
- **Expected HTTP Status:** `200 OK`
- **Expected Response:**
  ```json
  {
    "success": true,
    "demoNotice": "Classroom demo endpoint: no session or JWT authentication is implemented.",
    "patient": {
      "_id": "...",
      "name": "Jordan Taylor",
      "email": "demo.patient@medicare.local",
      "role": "PATIENT"
    }
  }
  ```

### 12. Update Patient Profile
- **Method:** `PUT`
- **URL:** `http://localhost:3000/api/patients/profile`
- **Headers:** `Content-Type: application/json`
- **Body (JSON):** (Passing `role: "ADMIN"` is rejected with `400 Bad Request`)
  ```json
  {
    "email": "maya.lin@example.com",
    "name": "Maya Lin-Chen",
    "phone": "555-0192",
    "address": "250 Oakridge Lane, Demo City",
    "dateOfBirth": "1997-08-21"
  }
  ```
- **Expected HTTP Status:** `200 OK`
- **Expected Response:**
  ```json
  {
    "success": true,
    "message": "Patient profile updated successfully.",
    "demoNotice": "Classroom demo endpoint: role changes are blocked and no JWT/session authentication is used.",
    "patient": {
      "_id": "...",
      "name": "Maya Lin-Chen",
      "email": "maya.lin@example.com",
      "phone": "555-0192",
      "role": "PATIENT"
    }
  }
  ```
