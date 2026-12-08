# MediSlot - ITUE301 Set B

# MediSlot – Clinic Appointment Booking System

## 1. Project Overview

MediSlot is a clinic appointment booking system that allows patients to view doctors, book appointments, manage their appointments, and check appointment status. Doctors can manage their availability and update appointment statuses.

The application is developed using React, Node.js, Express.js, and MongoDB.

## 2. Technologies Used

- **Frontend:** React.js, Vite, React Router
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** JWT and bcrypt
- **Caching:** node-cache
- **Event Handling:** Node.js EventEmitter
- **Other:** Axios, dotenv, cors

## 3. Main Features

- Patient registration and login.
- JWT-based authentication.
- Role-based access for patients and doctors.
- Display available doctors and their consultation fees.
- Book appointments with different time slots.
- Automatic fee calculation:
  - In-person: 100% of consultation fee.
  - Video: 80% of consultation fee.
- Prevent duplicate appointment slots.
- View, filter and cancel appointments.
- Doctor availability management.
- Appointment status management.
- Cached doctor API responses.
- Asynchronous appointment reminder simulation.
- Lazy loading of Doctor Panel.

## 4. Project Structure

```text
MediSlot/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   └── App.jsx
│   └── package.json
│
├── backend/
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── events/
│   ├── listeners/
│   ├── server.js
│   └── seed.js
│
├── .env.example
└── README.md
```

## 5. Installation and Execution

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory with:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm start
```

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Start the frontend:

```bash
npm run dev
```

## 6. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/v1/auth/register | Register patient |
| POST | /api/v1/auth/login | Login |
| GET | /api/v1/doctors | Get all doctors |
| PATCH | /api/v1/doctors/:id | Update doctor availability |
| POST | /api/v1/appointments | Book appointment |
| GET | /api/v1/appointments/my | Get patient appointments |
| PATCH | /api/v1/appointments/:id/cancel | Cancel appointment |
| PATCH | /api/v1/appointments/:id/status | Update appointment status |

## 7. Richardson Maturity Model

The API follows **Richardson Maturity Model Level 2**.

Justification:

1. The API uses resource-based URLs such as `/api/v1/doctors` and `/api/v1/appointments`.
2. It uses HTTP methods such as GET, POST and PATCH for different operations.
3. It uses appropriate HTTP status codes such as 200, 201, 400, 401, 403, 404 and 409.

Therefore, the API follows Level 2 because it uses HTTP methods and status codes to represent resource operations.

## 8. Performance Optimization – Lazy Loading

React.lazy() and Suspense are used to load the Doctor Panel only when required.

This reduces the initial JavaScript bundle loading and improves the initial application loading experience.

### Production Build Evidence

| File | Size |
|---|---:|
| Main JavaScript bundle | 268.93 kB |
| DoctorPanel separate chunk | 0.25 kB |

Build command:

```bash
npm run build
```

The DoctorPanel component is generated as a separate JavaScript chunk.

## 9. Caching Using Node-Cache

The doctors API uses node-cache to store frequently requested doctor data.

- Cache key: `doctors:all`
- Cache duration: 60 seconds
- Cache MISS: Data is fetched from MongoDB.
- Cache HIT: Cached data is returned.
- Cache is invalidated when doctor availability is updated.

### Cache Performance Table

Fill this table using actual Postman response times.

| Request | Cache Status | Response Time |
|---|---|---|
| Request 1 | MISS | ___ ms |
| Request 2 | HIT | ___ ms |
| Request 3 | HIT | ___ ms |
| Request 4 | MISS | ___ ms |
| Request 5 | HIT | ___ ms |
| Request 6 | HIT | ___ ms |

**Observation:** Cache HIT requests can reduce repeated database access and improve response time.

## 10. EventEmitter and Asynchronous Reminder

Node.js EventEmitter is used for event-driven appointment reminders.

Workflow:

1. Patient books an appointment.
2. Appointment is saved in MongoDB.
3. The `appointment-booked` event is emitted.
4. The reminder listener receives the event.
5. A simulated SMS reminder is processed asynchronously after a delay.

The booking response does not wait for reminder processing to finish.

## 11. Scalability Analysis

If the application runs on multiple backend instances behind a load balancer, some challenges may occur:

1. In-memory node-cache data may differ between instances.
2. EventEmitter events are limited to the instance where they are emitted.
3. Concurrent appointment requests may create slot-booking conflicts.
4. Multiple instances require shared data and event handling.

Possible improvements:

- Use Redis for shared caching.
- Use a message queue for distributed event processing.
- Use database-level unique constraints and transactions to handle booking conflicts.
- Keep backend instances stateless.
- Use MongoDB as shared persistent storage.

## 12. Database Collections

The application uses the following MongoDB collections:

- **Users:** Stores patient, doctor and admin user information.
- **Doctors:** Stores doctor details, specialization, consultation fee and availability.
- **Appointments:** Stores appointment number, patient, doctor, date, time slot, visit type, fee and status.

## 13. Conclusion

MediSlot demonstrates full-stack web application development using React, Express and MongoDB. It implements authentication, appointment management, REST APIs, database validation, caching, lazy loading and asynchronous event handling.