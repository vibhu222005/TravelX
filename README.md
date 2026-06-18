# TravelX ✈️

A travel booking web app with user authentication and destination booking, built with vanilla HTML/CSS/JS on the frontend and Node.js + Express + SQLite on the backend.

## Features

- **Sign Up / Log In** — secure auth with bcrypt-hashed passwords and JWT sessions
- **Browse destinations** — Andaman, Rajasthan, Rishikesh, Tirupati, Vaishno Devi, Varanasi
- **Book trips** — protected booking endpoint; bookings tied to logged-in user
- **My Bookings** — view your booking history

## Project Structure

```
TravelX/
├── frontend/
│   ├── TravelX.html
│   ├── TravelX.css
│   ├── TravelX.js
│   └── *.jfif          # destination images
└── backend/
    ├── server.js
    ├── package.json
    └── .env.example
```

## Getting Started

### Prerequisites
- Node.js v18+

### Setup

```bash
# 1. Install dependencies
cd backend
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env and set a strong JWT_SECRET

# 3. Start the server
npm start
```

The app runs at **http://localhost:5000**

> The SQLite database (`database.db`) is created automatically on first run.

## Environment Variables

| Variable     | Description                        | Default                      |
|--------------|------------------------------------|------------------------------|
| `JWT_SECRET` | Secret key used to sign JWT tokens | `travelx_secret_key_2026`    |
| `PORT`       | Port the server listens on         | `5000`                       |

**For production, always set a strong `JWT_SECRET` in your `.env` file.**

## API Endpoints

| Method | Endpoint           | Auth Required | Description          |
|--------|--------------------|---------------|----------------------|
| POST   | `/api/signup`      | No            | Register a new user  |
| POST   | `/api/login`       | No            | Login and get token  |
| POST   | `/api/book`        | Yes (Bearer)  | Book a destination   |
| GET    | `/api/my-bookings` | Yes (Bearer)  | Get user's bookings  |

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript (vanilla)
- **Backend:** Node.js, Express
- **Database:** SQLite3
- **Auth:** bcrypt, JSON Web Tokens (JWT)

## License

MIT
