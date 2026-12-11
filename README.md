# LabCare – Laboratory Equipment Management System

LabCare is a database-driven laboratory equipment management system designed to manage laboratory resources, equipment details, complaints, technician assignments, and maintenance records.

## Features

- Manage laboratory information.
- Manage equipment and equipment categories.
- Maintain student and administrator user records.
- Register and track equipment complaints.
- Manage technicians and technician assignments.
- Maintain equipment maintenance history.
- Authenticate API requests using Supabase Authentication.
- Store application data in Supabase PostgreSQL.

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| Express.js | REST API |
| Supabase | Database and authentication |
| PostgreSQL | Relational database |
| JavaScript | Backend development |
| Git and GitHub | Version control |

## Project Structure

```text
LAB_CARE_DBMS/
│
├── backend/
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── assignments.js
│   │   ├── complaints.js
│   │   ├── equipment.js
│   │   ├── labs.js
│   │   ├── maintenance.js
│   │   └── users.js
│   ├── utils/
│   │   └── crud.js
│   ├── .env
│   ├── package.json
│   ├── server.js
│   └── supabaseClient.js
│
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Database Entities

The project uses the following main tables:

- **Lab:** Stores laboratory details.
- **Category:** Stores equipment categories.
- **Equipment:** Stores laboratory equipment information.
- **LabCare_User:** Stores student and administrator details.
- **Technician:** Stores technician information.
- **Complaint:** Stores equipment complaints and their status.
- **Maintenance_Log:** Maintains equipment maintenance history.
- **Uses:** Represents the relationship between users and equipment.

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd LAB_CARE_DBMS
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the `backend` directory.

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_publishable_or_anon_key
PORT=5000
```

Use your actual Supabase project URL and publishable/anon key. Never commit your `.env` file or secret keys to GitHub.

### 4. Start the backend

```bash
cd backend
node server.js
```

The backend runs at:

```text
http://localhost:5000
```

## API Authentication

Protected API routes require a valid Supabase access token.

Include the following header in authenticated requests:

```text
Authorization: Bearer YOUR_ACCESS_TOKEN
```

The authentication middleware validates the token using Supabase Auth and checks the corresponding user profile in the `labcare_user` table.

## API Routes

| Module | Endpoint |
|---|---|
| Users | `/api/users` |
| Labs | `/api/labs` |
| Equipment | `/api/equipment` |
| Complaints | `/api/complaints` |
| Assignments | `/api/assignments` |
| Maintenance | `/api/maintenance` |

All `/api` routes require authentication.

## Health Check

Open the following URL to check whether the backend is running:

```text
http://localhost:5000/
```

Expected response:

```text
LabCare Backend is Running!
```

## Development and Testing

You can test the API endpoints using Postman or another API testing tool.

1. Start the backend server.
2. Obtain a valid Supabase access token.
3. Add the Bearer token to the request headers.
4. Send requests to the required API endpoint.
5. Verify the response and database records in Supabase.

## Security

- Authentication is handled using Supabase Auth.
- Protected API endpoints validate access tokens.
- Environment variables are used for project configuration.
- `.env` files and dependency folders are excluded from version control.

## Project Goal

The goal of LabCare is to simplify laboratory equipment management, improve complaint tracking, organize technician assignments, and maintain reliable maintenance records.

---

**LabCare – Laboratory Equipment Management System**