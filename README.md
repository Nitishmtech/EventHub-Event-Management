# EventHub – Event Management & Registration Platform

EventHub is a full-stack web application designed to help organizations manage events and participant registrations from one place.

Organizations can create events, customize registration forms, publish public event pages, manage participants, and track registrations through a dashboard.

## Features

- Organization Signup and Login
- Secure Authentication using JWT
- Event Creation and Management
- Public Event Landing Pages
- Custom Registration Forms
- Ticket Categories and Seat Limits
- Public Event Link Sharing
- Participant Management
- Participant Search and Filtering
- CSV Export for Participant Data
- File Upload Support
- Responsive User Interface

## Tech Stack

| Technology | Purpose |
|---|---|
| React 18 | Frontend UI |
| Vite | Frontend Development and Build Tool |
| Node.js | Backend Runtime |
| Express.js | REST API |
| MongoDB | Database |
| Mongoose | Database Modeling |
| JWT | Authentication |
| bcrypt | Password Hashing |
| Nodemailer | Email Integration |

## Project Structure

```text
EventHub/
├── client/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── src/
│   ├── uploads/
│   ├── package.json
│   └── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Requirements

- Node.js 18 or above
- MongoDB
- npm
- Git

## Installation

Clone the repository:

```bash
git clone https://github.com/Nitishmtech/EventHub-Event-Management.git
```

Open the project folder:

```bash
cd EventHub-Event-Management
```

Install dependencies:

```bash
npm run install-all
```

## Environment Configuration

Create a `.env` file inside the `server` folder using the provided `.env.example`.

Configure the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
CLIENT_URL=http://localhost:5173
```

Email configuration is optional and can be added when SMTP is required.

**Never upload your actual `.env` file or database credentials to GitHub.**

## Run the Project

Start the backend:

```bash
npm run dev:server
```

Start the frontend in a separate terminal:

```bash
npm run dev:client
```

Open the application:

http://localhost:5173

Backend runs on:

http://localhost:5000

## Application Workflow

1. Organization creates an account.
2. Organization logs in to the dashboard.
3. A new event is created.
4. Registration form and ticket details are configured.
5. Event is published using a public link.
6. Participants register for the event.
7. Organization manages registrations and participant data.

## Database

MongoDB is used to store application data.

Mongoose provides schema-based modeling and database interaction.

## Author

Nitish Mishra

## Repository

https://github.com/Nitishmtech/EventHub-Event-Management