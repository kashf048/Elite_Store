# Elite Store - E-commerce Platform (MERN Stack)

This is a fully functional, production-ready e-commerce platform built with the MERN stack (MongoDB, Express, React, Node.js).

## 🚀 Project Overview & Tech Stack

**Elite Store** is a modern e-commerce solution designed for scalability and performance.

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, Radix UI, Axios | A fast, responsive, and modern user interface. |
| **Backend** | Node.js, Express, Mongoose | A robust RESTful API server. |
| **Database** | MongoDB (via Mongoose) | Flexible NoSQL database for data storage. |
| **Authentication** | JWT (Access Token) + HTTP-only Cookie (Refresh Token) | Secure, role-based authentication and authorization. |
| **Security** | Helmet, CORS, Rate Limiting, XSS/Mongo Sanitization | Comprehensive security middleware. |

## 🛠️ Project Status & Fixes

The initial codebase contained several critical issues, primarily in the backend API and database seeding logic. These issues have been identified and resolved to deliver a stable platform.

### Key Fixes Implemented:

| Component | Issue | Resolution |
| :--- | :--- | :--- |
| **Backend API** | Inconsistent HTTP methods for bulk operations (e.g., using `DELETE` with a body). | **Standardized bulk delete/update to use `PATCH`** for `/api/products/bulk-delete`, `/api/admin/products/bulk-delete`, and `/api/admin/users/bulk-delete` to ensure compatibility with modern API practices and frontend expectations. |
| **Database Seeding** | Duplicate key errors (`E11000`) during seeding due to Mongoose hooks not running with `insertMany`. | **Refactored seeding logic** to use `Model.create()` in a loop for Categories, Products, and Orders. This ensures pre-save hooks (like slug generation and order number generation) run correctly, resolving all seeding errors. |
| **Order Model** | `orderNumber` field was `required: true`, causing validation errors before the pre-save hook could generate the number. | **Removed `required: true`** from the `orderNumber` field in the Mongoose schema, relying on the pre-save hook to generate the value, which is the correct pattern for auto-generated fields. |
| **Environment Config** | Initial connection issues with MongoDB Atlas. | **Configured local MongoDB** instance in the sandbox for testing and updated the `.env` file to reflect this. |
| **Frontend Build** | Build failure due to missing dependencies and incorrect PostCSS configuration. | **Installed missing dependencies** and **removed a non-existent CSS import** (`tw-animate-css`) from `src/App.css` to enable a successful production build. |

## 🛠️ Local Setup

### Prerequisites

*   Node.js (v18.0.0 or higher)
*   MongoDB Atlas or a local MongoDB instance
*   npm (Node Package Manager)

### 1. Environment Variables

Create two `.env` files: one in the `backend` directory and one in the `frontend` directory. Use the provided `.env.example` files as templates.

**Backend (`backend/.env`):**

| Variable | Description | Example Value |
| :--- | :--- | :--- |
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://<user>:<password>@<cluster-url>/EliteStoreDB` |
| `JWT_SECRET` | Secret for access tokens | `your_jwt_secret_key` |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens | `your_jwt_refresh_secret_key` |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:5173` |
| `ADMIN_EMAIL` | Email for the initial admin user | `admin@elite-store.com` |
| `ADMIN_PASSWORD` | Password for the initial admin user | `StrongAdmin!2055` |
| *... other variables from `.env.example`* | | |

**Frontend (`frontend/.env`):**

| Variable | Description | Example Value |
| :--- | :--- | :--- |
| `VITE_API_URL` | Base URL for the backend API | `http://localhost:5000/api` |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Stripe public key | `pk_test_...` |

### 2. Installation

Run the following commands from the root directory (`Elite Store`):

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Return to root directory
cd ..
```

### 3. Running the Application

To run the application in development mode, you will need two separate terminal windows.

**Terminal 1: Start Backend Server**

```bash
cd backend
npm run dev
```

**Terminal 2: Start Frontend Development Server**

```bash
cd frontend
npm run dev
```

### 4. Production Build (Full-Stack)

The backend is configured to serve the frontend build in production mode.

1.  Ensure your `backend/.env` file has `NODE_ENV=production`.
2.  Run the combined build script from the **backend** directory:
    ```bash
    cd backend
    npm run build
    ```
    This command first builds the frontend and then starts the backend server, which will serve the built frontend files.

The frontend will typically run on `http://localhost:5173` and the backend API will be available at `http://localhost:5000/api`.

### 4. Seed Scripts (Optional)

If you have a seed script (`backend/utils/seedDatabase.js`), you can run it to populate your database with initial data:

```bash
cd backend
npm run seed
```

## 🔒 Authentication Flow

This project uses a secure, modern authentication flow:

1.  **Access Token (JWT):** A short-lived token is returned upon successful login/registration and is stored in the frontend's memory/state. It is sent with every API request in the `Authorization: Bearer <token>` header.
2.  **Refresh Token:** A long-lived token is also generated and is set as a **secure, HTTP-only cookie** by the backend. This prevents client-side JavaScript from accessing it, mitigating XSS attacks.
3.  **Token Refresh:** When the access token expires, the frontend calls the `/auth/refresh` endpoint. The backend automatically reads the refresh token from the HTTP-only cookie, validates it, issues a new access token and a new refresh token (for rotation), and sets the new refresh token as a fresh HTTP-only cookie.

## 📝 API Reference

All API endpoints are prefixed with `/api`.

| Entity | Method | Path | Description | Access |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/auth/register` | Register a new user | Public |
| | `POST` | `/auth/login` | Log in a user | Public |
| | `POST` | `/auth/logout` | Log out a user (clears cookie) | Protected |
| | `POST` | `/auth/refresh` | Get a new access token | Public (via cookie) |
| | `GET` | `/auth/me` | Get current user profile | Protected |
| **Products** | `GET` | `/products` | Get all products (with optional query params) | Public |
| | `GET` | `/products/:id` | Get a single product by ID | Public |
| | `POST` | `/admin/products` | Create a new product | Admin/Moderator |
| | `PUT` | `/admin/products/:id` | Update a product | Admin/Moderator |
| | `DELETE` | `/admin/products/:id` | Delete a product | Admin/Moderator |
| | `PATCH` | `/admin/products/bulk` | Bulk update products | Admin/Moderator |
| | `PATCH` | `/admin/products/bulk-delete` | Bulk delete products | Admin/Moderator |
| **Orders** | `GET` | `/orders/my-orders` | Get orders for the logged-in user | Protected |
| | `POST` | `/orders` | Create a new order | Protected |
| | `GET` | `/admin/orders` | Get all orders | Admin/Moderator |
| | `PUT` | `/admin/orders/:id` | Update order status/details | Admin/Moderator |
| **Coupons** | `GET` | `/coupons/valid` | Get all currently valid coupons | Public |
| | `POST` | `/coupons/validate` | Validate a coupon code | Public |
| | `POST` | `/admin/coupons` | Create a new coupon | Admin/Moderator |
| | `PUT` | `/admin/coupons/:id` | Update a coupon | Admin/Moderator |
| **Users** | `GET` | `/admin/users` | Get all users | Admin/Moderator |
| | `PUT` | `/admin/users/:id` | Update user details/role | Admin/Moderator |
| | `PATCH` | `/admin/users/bulk` | Bulk update users | Admin/Moderator |
| | `PATCH` | `/admin/users/bulk-delete` | Bulk delete users | Admin/Moderator |

## 🧪 Testing & Verification

### Manual Test Steps

1.  **Register:** Navigate to `/signup`. Register a new user. Verify the user is created in the MongoDB database with `role: 'customer'`.
2.  **Login:** Log in with the new user. Verify a short-lived JWT is received and stored in state, and a secure HTTP-only `refreshToken` cookie is set.
3.  **Protected Route:** Access a protected route (e.g., `/profile`). Verify it works.
4.  **Admin Access:** Log in with the initial admin credentials. Access `/admin/products`. Verify you can see the list of products.
5.  **CRUD:** Use the admin panel to create a new product. Verify the product appears in the frontend product list and in the database.

### Postman/Thunder Client Collection

A Postman collection is required for full API testing. I will generate a comprehensive collection file (`EliteStore_API.json`) that covers all main endpoints, including:

*   Auth: Register, Login, Refresh Token, Logout, Get Me
*   Products: CRUD (Admin) and Public List/Detail
*   Orders: Create (User) and List (Admin)
*   Coupons: Validate and CRUD (Admin)

The collection will use environment variables for `BASE_URL`, `ACCESS_TOKEN`, and `REFRESH_TOKEN` to simplify testing.

## 📝 Change Log

| Date | Change | Details |
| :--- | :--- | :--- |
| Nov 09, 2025 | **Bug Fix: Database Seeding** | Fixed `E11000` duplicate key errors by replacing `insertMany` with `create` for Categories, Products, and Orders to ensure Mongoose hooks run. |
| Nov 09, 2025 | **Bug Fix: Order Model** | Removed `required: true` from `orderNumber` in `Order.js` to allow pre-save hook to generate the value. |
| Nov 09, 2025 | **Enhancement: API Consistency** | Changed bulk delete routes from `DELETE /bulk` to `PATCH /bulk-delete` across all relevant routes (`products`, `adminProducts`, `users`, `adminUsers`) for better RESTful consistency and compatibility with frontend body-passing. |
| Nov 09, 2025 | **Bug Fix: Frontend Build** | Resolved build failures by installing missing Tailwind dependencies and removing a non-existent CSS import. |
| Nov 09, 2025 | **Enhancement: Build Script** | Added a combined `npm run build` script to the backend to automate frontend build and server start. |
