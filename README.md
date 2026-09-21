```markdown
# TeamSync — Real-Time Team Chat & Workspace Platform

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-4.x-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/Socket.IO-4.x-010101?style=for-the-badge&logo=socketdotio&logoColor=white" alt="Socket.IO" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Zustand-State-orange?style=for-the-badge" alt="Zustand" />
  <img src="https://img.shields.io/badge/ImageKit-CDN-007FFF?style=for-the-badge" alt="ImageKit" />
  <img src="https://img.shields.io/badge/JWT-Secure_Auth-black?style=for-the-badge&logo=jsonwebtokens" alt="JWT" />
</p>

> **TeamSync** is a unified, real-time team collaboration platform designed for modern remote and hybrid teams. It integrates low-latency messaging, workspace isolation, hierarchical cloud file management, and role-based administration into a single responsive interface.

---

## 🚀 Key Features

### 💬 Real-Time Messaging & Presence
- **Instant Communication**: Low-latency direct messaging and public/private team channels powered by **Socket.IO**.
- **Message Threads**: Keep conversations organized with dedicated nested comment threads on any message.
- **Live User Presence**: Real-time online/offline status detection, idle states, and active typing indicators.
- **Rich Text & Media**: Send formatted messages, code blocks, emoji reactions, and attachments.

### 🏢 Workspaces & Access Control
- **Multi-Tenant Workspaces**: Segment teams, departments, or client projects into isolated workspaces.
- **Role-Based Access Control (RBAC)**: Fine-grained permissions for **Admin**, **Member**, and **Guest** roles.
- **Granular Channel Privacy**: Restrict sensitive channels to specific team members or roles.

### 📁 Cloud File Management
- **Hierarchical Storage**: Organize project assets into nested folders and subfolders.
- **Fast Cloud Delivery**: Image and document upload, compression, and delivery powered by **ImageKit CDN**.
- **Multi-User Assignment**: Tag team members to shared files, tracking ownership and review status.

### 🛡️ Secure Authentication
- **Email OTP Verification**: Passwordless or OTP-verified login flows for friction-free authentication.
- **JWT Session Security**: Secure HTTP-only cookies and token refresh handling protecting protected endpoints.

### 📊 Admin Dashboard & Moderation
- **Workspace Analytics**: Monitor member activity, daily active messages, and storage usage.
- **Content & User Moderation**: Mute, ban, or update user permissions, with message deletion and audit logs.

---

## 📐 Architecture & Tech Stack

```text
React (Zustand + UI) ──[ HTTP / REST ]──▶ Express API (Node.js) ──▶ MongoDB (Mongoose)
         │                                       │
         └───[ WebSockets (Socket.IO) ]──────────┘
                                                 │
                                                 ├──▶ ImageKit (File Storage & CDN)
                                                 └──▶ SMTP / Email Service (OTP Auth)
```

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend UI** | React 18, Tailwind CSS | Responsive, fast component layout |
| **State Management**| Zustand | Lightweight, centralized client-side store |
| **Real-Time Engine**| Socket.IO (Client & Server) | Bidirectional events for chat, status, and typing |
| **Backend API** | Node.js, Express.js | RESTful routing, business logic, middleware |
| **Database** | MongoDB & Mongoose | Flexible document storage for users, chats, files |
| **Media & Assets** | ImageKit | Cloud storage, automated resizing, and global CDN |
| **Security & Auth** | JSON Web Tokens (JWT), bcrypt | Session encryption and RBAC verification |

---

## 🗂️ Project Directory Structure

```text
teamsync/
├── client/                      # React Frontend
│   ├── src/
│   │   ├── components/          # Reusable UI (Chat, FileTree, Navbar, Modals)
│   │   ├── hooks/               # Custom hooks (useSocket, useAuth)
│   │   ├── pages/               # Views (Login, Workspace, Dashboard, Admin)
│   │   ├── store/               # Zustand global state (userStore, chatStore)
│   │   ├── services/            # Axios API client instances
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── server/                      # Node.js Express Backend
    ├── src/
    │   ├── config/              # Database, ImageKit, and email setup
    │   ├── controllers/         # Auth, workspace, message, and file handlers
    │   ├── middlewares/         # JWT verification, RBAC guard, file upload
    │   ├── models/              # Mongoose schemas (User, Workspace, Message, File)
    │   ├── routes/              # Express route declarations
    │   ├── sockets/             # Socket.IO connection and event handlers
    │   └── server.js            # Server entry point
    └── package.json
```

---

## ⚙️ Environment Configuration

### 1. Server Environment (`server/.env`)
```ini
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/teamsync?retryWrites=true&w=majority

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d

# ImageKit Credentials
IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your_id/

# Email (OTP Verification)
SMTP_HOST=smtp.mailtrap.io
SMTP_PORT=2525
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
```

### 2. Client Environment (`client/.env`)
```ini
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_IMAGEKIT_URL=https://ik.imagekit.io/your_id/
```

---

## 🚀 Getting Started Locally

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/teamsync.git
cd teamsync
```

### 2. Start Backend Server
```bash
cd server
npm install
npm run dev
# Server running at http://localhost:5000
```

### 3. Start Frontend Client
```bash
# In a new terminal tab:
cd client
npm install
npm run dev
# Frontend running at http://localhost:5173
```

---

## 📡 REST API Summary

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/send-otp` | Sends login/registration OTP to email | No |
| `POST` | `/api/auth/verify-otp` | Verifies code and returns JWT token | No |
| `GET` | `/api/workspaces` | Lists all workspaces for the authenticated user | Yes |
| `POST` | `/api/workspaces` | Creates a new workspace | Yes |
| `GET` | `/api/messages/:channelId` | Retrieves paginated message history | Yes |
| `POST` | `/api/files/upload` | Uploads a file to ImageKit & assigns folder | Yes |
| `GET` | `/api/admin/analytics` | Retrieves workspace activity metrics | Admin Only |

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
```
