# Codex Archives (Library Management System)

Codex Archives is a premium, real-time library management system designed for researchers, fellows, and library administrators. It provides robust book cataloging, transaction management, real-time circulation notifications, and printable administrative reports.

![Codex Library Management Gate](client/src/assets/Library.png)
## Key Features
* **Real-time Live Updates:** Powered by Pusher, transaction metrics (Active Loans, Registered Members, Overdues) and the recent activity feed refresh instantly across dashboards without manual reloads.
* **Premium Editorial UI:** Paired with an elegant warm alabaster paper theme, using high-readability *Plus Jakarta Sans* and *Cormorant Garamond* typography.
* **Cloudinary Image Cover Uploads:** Seamlessly upload book covers and acquisitions directly to Cloudinary from the browser and display previews.
* **PDF & Print Report Generation:** Generate system reports (circulation summaries, members list, collection metrics) instantly to print or Save as PDF.
* **Security & Approval Flow:** Secure registration and login. Admin credentials must authorize pending registrations before users can gain database access.

---

## Directory Structure
* `/client` - React frontend powered by Vite, Tailwind CSS v4, and Pusher-JS.
* `/server` - Express.js backend API connecting to MongoDB Atlas and Cloudinary.

---

## Setup & Installation

### 1. Environment Variables Configuration
Copy the template environment configuration files to create your local variables:

#### Backend Config
Create a `.env` file in the `/server` directory (see `/server/.env.example`):
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_uri
JWT_SECRET=your_jwt_secret_key

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

PUSHER_APP_ID=your_pusher_app_id
PUSHER_KEY=your_pusher_key
PUSHER_SECRET=your_pusher_secret
PUSHER_CLUSTER=your_pusher_cluster
```

#### Frontend Config
Create a `.env` file in the `/client` directory (see `/client/.env.example`):
```env
VITE_PUSHER_KEY=your_pusher_key
VITE_PUSHER_CLUSTER=your_pusher_cluster
VITE_API_URL=http://localhost:5000/api
```

---

### 2. Run the Application

#### Install Dependencies
Run in both `/client` and `/server` folders:
```bash
npm install
```

#### Seed Database
An automated seeder script is provided to pre-populate books, collections, and sample members (including Cloudinary upload simulation):
```bash
cd server
node seed-data.js
```

#### Start Backend Server
```bash
cd server
npm run dev
```

#### Start Frontend Client
```bash
cd client
npm run dev
```

---

## Default Administrator Credentials
After running the seeder, the default admin is:
* **Email:** `admin@codex.org`
* **Password:** `admin123`
