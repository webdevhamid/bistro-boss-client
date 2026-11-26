# Bistro Boss Restaurant

Bistro Boss is a full-stack restaurant website and management system built with React, Express, MongoDB, Firebase Authentication, Stripe, and Tailwind CSS.

Customers can browse the menu, filter dishes by category, add items to a personal cart, complete secure payments, view transaction history, and contact the restaurant. Administrators have a protected dashboard for managing users, menu items, customer roles, and viewing restaurant sales analytics.

> Live client: https://bistro-boss-client-psi.vercel.app  
> Firebase deployment: https://bistro-boss-25854.web.app

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [User Roles](#user-roles)
- [API Overview](#api-overview)
- [Database Collections](#database-collections)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Running Locally](#running-locally)
- [Deployment](#deployment)
- [Security](#security)
- [Current Project Status](#current-project-status)
- [Scripts](#scripts)
- [Contributing](#contributing)
- [License](#license)

## Project Overview

The application is organized as a two-service monorepo:

- `Bistro-boss-client` - A Vite-powered React single-page application.
- `Bistro-boss-server` - An Express REST API connected to MongoDB.
- `bistro-boss-restaurant-resources` - Design resources, menu data, review data, and landing-page references.

The client communicates with MongoDB only through the API server. Firebase provides identity and authentication, while the server issues short-lived JWT access tokens for protected API operations.

## Features

### Public Restaurant Website

- Responsive landing page with carousel, food categories, chef feature, popular dishes, recommendations, promotions, and testimonials.
- Dedicated menu page with offered items, desserts, pizza, salads, and soups.
- Shop page with category tabs for salads, pizzas, soups, desserts, drinks, and offered dishes.
- Dynamic menu data fetched from MongoDB.
- Contact form with server-side validation, HTML escaping, honeypot protection, email delivery, and rate limiting.
- 404 page for unknown routes.

### Authentication

- Email and password registration through Firebase Authentication.
- Google social login.
- Password visibility toggle and password strength validation.
- Form validation with React Hook Form.
- CAPTCHA validation on the login page.
- Firebase profile updates for display name and photo URL.
- Automatic JWT creation after authentication.
- Protected dashboard routes for signed-in users.
- Automatic logout and login redirect when secured API requests return `401` or `403`.

### Shopping Cart

- Add menu items to the authenticated user's cart.
- Cart quantity and total price calculation.
- Remove items with confirmation prompts.
- Automatic React Query cache refresh after cart changes.
- Login redirection for unauthenticated cart actions.

### Payments

- Stripe Elements card payment form.
- Server-generated Stripe PaymentIntent and client secret.
- Payment amount calculated in cents from the cart total.
- Transaction details stored in MongoDB.
- Cart cleanup after successful payment.
- Customer payment history with transaction IDs, dates, prices, and status.
- Stripe and SweetAlert2 integration for payment feedback.

### Admin Dashboard

- Admin-only route protection on the client and server.
- Revenue, customer, menu item, and order counters.
- MongoDB aggregation for category-based sales quantity and revenue.
- Recharts bar and pie chart visualizations.
- Add, edit, and delete menu items.
- Menu image upload through the ImgBB API.
- View, delete, and promote users to the admin role.
- Placeholder sections are available for future booking and order-management workflows.

## Technology Stack

### Frontend

| Technology                | Purpose                                       |
| ------------------------- | --------------------------------------------- |
| React 19                  | Component-based user interface                |
| Vite 7                    | Development server and production bundling    |
| React Router 7            | Public, authentication, and dashboard routing |
| Tailwind CSS 4            | Utility-first styling                         |
| daisyUI 5                 | Reusable UI components and themes             |
| TanStack React Query 5    | Server-state caching and refetching           |
| Axios                     | HTTP API requests and interceptors            |
| Firebase Authentication   | Email/password and Google login               |
| React Hook Form           | Registration, login, and item form handling   |
| Stripe React / Stripe.js  | Secure card payment UI                        |
| Recharts                  | Admin analytics charts                        |
| Swiper and React Carousel | Homepage carousels                            |
| React Tabs                | Menu category tabs                            |
| SweetAlert2               | Confirmation dialogs and action notifications |
| React Hot Toast           | Toast notifications                           |
| React Simple CAPTCHA      | Login CAPTCHA                                 |
| react-icons               | Interface icons                               |
| date-fns                  | Payment date formatting                       |

### Backend

| Technology             | Purpose                                    |
| ---------------------- | ------------------------------------------ |
| Node.js                | Backend runtime                            |
| Express 5              | REST API server                            |
| MongoDB Node.js Driver | Database operations and aggregation        |
| JSON Web Token         | Short-lived API access tokens              |
| Stripe Node SDK        | PaymentIntent creation                     |
| Nodemailer             | Gmail SMTP contact delivery                |
| Resend                 | Configured transactional email integration |
| express-rate-limit     | Contact-form abuse protection              |
| CORS                   | Allowed-origin enforcement                 |
| dotenv                 | Environment variable loading               |

### Infrastructure

- MongoDB Atlas for application data.
- Firebase Hosting for the client deployment.
- Vercel configuration is included for client and server deployments.
- ImgBB for restaurant menu image hosting.

## Architecture

```text
Browser
  |
  | Public pages and dashboard UI
  v
React + Vite + Firebase Auth
  |
  | Axios HTTP requests
  | Authorization: Bearer <JWT>
  v
Express REST API
  |
  +--> MongoDB (menu, users, carts, payments, reviews)
  +--> Stripe (PaymentIntents)
  +--> Gmail SMTP / Resend (email)
  +--> ImgBB (menu image uploads)
```

Authentication is split across Firebase and the API:

1. Firebase verifies the user's identity.
2. The client sends the user's email to `/jwt`.
3. The server signs a one-hour JWT.
4. The client stores the JWT in `localStorage`.
5. Axios secure requests attach the JWT as a Bearer token.
6. Protected server routes verify the token and optionally verify the user's `admin` role.

## User Roles

### Customer

Customers can register or log in, browse public menu content, add dishes to a cart, make payments, and view their payment history.

### Admin

Administrators have all customer access plus the admin dashboard, menu CRUD, user management, role promotion, and sales analytics. The role is stored in the MongoDB `users` collection and rechecked by the server for protected operations.

## API Overview

Base URL in local development: `http://localhost:3000`

| Method   | Endpoint                 | Access        | Purpose                                           |
| -------- | ------------------------ | ------------- | ------------------------------------------------- |
| `GET`    | `/`                      | Public        | API health message                                |
| `POST`   | `/jwt`                   | Public        | Create a signed JWT                               |
| `POST`   | `/users`                 | Public        | Register a user in MongoDB                        |
| `GET`    | `/users`                 | Admin         | List all users                                    |
| `DELETE` | `/users/:id`             | Admin         | Delete a user                                     |
| `GET`    | `/users/admin/:email`    | Authenticated | Check whether a user is an admin                  |
| `PATCH`  | `/users/admin/:id`       | Admin         | Promote a user to admin                           |
| `GET`    | `/menu`                  | Public        | Retrieve all menu items                           |
| `POST`   | `/menu`                  | Admin         | Add a menu item                                   |
| `GET`    | `/menu/:id`              | Public        | Retrieve one menu item                            |
| `PATCH`  | `/menu/:id`              | Admin         | Update a menu item                                |
| `DELETE` | `/menu/:id`              | Admin         | Delete a menu item                                |
| `GET`    | `/carts?email=:email`    | Public\*      | Retrieve a user's cart                            |
| `POST`   | `/carts`                 | Public\*      | Add an item to a cart                             |
| `DELETE` | `/carts/:id`             | Public\*      | Remove a cart item                                |
| `POST`   | `/create-payment-intent` | Public\*      | Create a Stripe PaymentIntent                     |
| `POST`   | `/payments`              | Public\*      | Save payment and clear cart items                 |
| `GET`    | `/payments/:email`       | Authenticated | Retrieve a user's payment history                 |
| `GET`    | `/admin-stats`           | Admin         | Retrieve dashboard metrics and category analytics |
| `POST`   | `/send-email`            | Public        | Submit the validated contact form                 |

`*` Cart and checkout routes are used by the authenticated frontend, but some of these route handlers should be hardened with JWT verification and ownership checks before production use.

## Database Collections

The MongoDB database name is `bistroDB`.

| Collection | Typical fields                                                                           |
| ---------- | ---------------------------------------------------------------------------------------- |
| `menu`     | `_id`, `name`, `recipe`, `image`, `category`, `price`                                    |
| `users`    | `_id`, `name`, `email`, `photoURL`, `role`                                               |
| `carts`    | `_id`, `itemId`, `userEmail`, `recipeName`, `recipe`, `image`, `price`                   |
| `payments` | `_id`, `email`, `name`, `transactionId`, `price`, `date`, `cartIds`, `menuIds`, `status` |
| `reviews`  | Customer review documents when the review workflow is implemented                        |

## Project Structure

```text
bistro-boss/
|-- Bistro-boss-client/
|   |-- public/
|   |-- src/
|   |   |-- assets/
|   |   |-- components/
|   |   |-- firebase/
|   |   |-- hooks/
|   |   |-- layouts/
|   |   |-- pages/
|   |   |-- providers/
|   |   `-- routes/
|   |-- .env.local
|   |-- firebase.json
|   |-- vite.config.js
|   `-- package.json
|-- Bistro-boss-server/
|   |-- index.js
|   |-- .env
|   |-- vercel.json
|   `-- package.json
|-- bistro-boss-restaurant-resources/
|   |-- menu.json
|   |-- reviews.json
|   `-- landing-structure.png
`-- README.md
```

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm
- MongoDB Atlas account or local MongoDB instance
- Firebase project
- Stripe test account
- ImgBB API key
- SMTP credentials or an email provider API key

## Environment Variables

### Client: `Bistro-boss-client/.env.local`

```env
VITE_apiKey=
VITE_authDomain=
VITE_projectId=
VITE_storageBucket=
VITE_messagingSenderId=
VITE_appId=
VITE_BASE_API_URL=http://localhost:3000
VITE_IMAGE_HOSTING_KEY=
VITE_PAYMENT_GATEWAY_PK=
```

### Server: `Bistro-boss-server/.env`

```env
PORT=3000
DB_USER=
DB_PASS=
JWT_SECRET=
STRIPE_SECRET_KEY=
MAIL_USER=
MAIL_PASS=
CONTACT_RECEIVER=
CLIENT_URL=http://localhost:5173
RESEND_API_KEY=
```

Never commit real credentials. Rotate keys if an environment file or repository has ever exposed secret values.

## Running Locally

### 1. Clone the repository

```bash
git clone <repository-url>
cd bistro-boss
```

### 2. Configure and start the API

```bash
cd Bistro-boss-server
npm install
npm start
```

The API should listen on `http://localhost:3000`.

### 3. Configure and start the client

Open a second terminal:

```bash
cd Bistro-boss-client
npm install
npm run dev
```

Vite commonly serves the client at `http://localhost:5173`.

### 4. Create an admin

1. Register a user through the application.
2. Open MongoDB and find the user's document in `bistroDB.users`.
3. Set `role` to `admin`.
4. Refresh or log in again to load the role-specific dashboard.

The server accepts `JWT_SECRET` values when creating and verifying tokens. Use a strong random secret in every deployed environment.

## Deployment

The repository includes `vercel.json` files for both applications and `firebase.json` for Firebase Hosting in the client.

Before deploying:

- Replace local API and client URLs with production URLs.
- Add all environment variables to the hosting provider.
- Restrict CORS to trusted production and local origins.
- Add the Firebase authorized domain to the Firebase project.
- Configure the production MongoDB database and network access.
- Replace Stripe test keys with the intended test or live keys.
- Configure the server's payment, email, and SMTP credentials.

Client build command:

```bash
cd Bistro-boss-client
npm run build
npm run preview
```

The generated production files are written to `Bistro-boss-client/dist`.

## Security

The project includes several security and reliability measures:

- Firebase identity authentication.
- JWT-protected API operations.
- Server-side admin role verification.
- 401/403 response interception on the client.
- CAPTCHA and form validation on account login.
- Contact-form input validation and HTML escaping.
- Honeypot detection for automated contact submissions.
- Contact endpoint rate limiting.
- Stripe PaymentIntents instead of trusting browser-side payment totals.

Before production launch, recommended hardening includes:

- Restricting cart and payment routes with JWT and user-ownership checks.
- Using Stripe metadata, webhooks, and server-side order verification.
- Moving from `localStorage` JWT storage to a safer session strategy if supported.
- Replacing the hardcoded payment receipt recipient with the authenticated customer or a verified business sender.
- Applying server-side validation for every menu, cart, payment, and contact payload.
- Returning consistent JSON error responses.
- Limiting MongoDB and API network exposure.
- Removing debug logging and commented development code.

## Current Project Status

The core menu, authentication, cart, payment, user management, menu administration, and analytics workflows are implemented.

The following dashboard routes exist in the current codebase but are still placeholders and can be extended with MongoDB collections and API routes:

- Reservation / table booking
- Add review
- My bookings
- Manage bookings
- Manage orders

The review API and booking API are not currently implemented in `Bistro-boss-server/index.js`.

## Scripts

### Client

```bash
npm run dev      # Start Vite development server
npm run build    # Build production assets
npm run preview  # Preview the production build
npm run lint     # Run ESLint
```

### Server

```bash
npm start        # Start Express with Node.js
npm run dev      # Start with nodemon, if configured in your shell
```

The server package currently does not include an automated test suite. Add unit and integration tests for authentication, authorization, cart ownership, payment verification, menu CRUD, and contact-form validation before release.

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a descriptive feature branch.
3. Keep client and server changes focused.
4. Add or update environment documentation.
5. Run lint and production build checks.
6. Open a pull request with a clear summary and test plan.

## License

No license is currently declared in the repository. Add a `LICENSE` file if the project is intended for open-source distribution.
