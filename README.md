# Bistro Boss Client

A modern restaurant web application built with React and Vite. Bistro Boss lets customers explore restaurant menu categories, add dishes to a personal cart, complete Stripe payments, and manage their accounts. It also provides an authenticated, role-based dashboard for users and administrators.

**Live client:** https://bistro-boss-client-psi.vercel.app  
**Firebase deployment:** https://bistro-boss-25854.web.app

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [User Roles](#user-roles)
- [Routing](#routing)
- [State and Data Management](#state-and-data-management)
- [Authentication Flow](#authentication-flow)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [API Integration](#api-integration)
- [Payment Setup](#payment-setup)
- [Deployment](#deployment)
- [Security Considerations](#security-considerations)
- [Current Implementation Status](#current-implementation-status)
- [Browser Support](#browser-support)
- [Contributing](#contributing)
- [License](#license)

## Overview

Bistro Boss is a full-featured restaurant frontend developed as a single-page application. The interface includes a promotional landing page, categorized menu and shop experiences, account authentication, a persistent shopping cart, Stripe checkout, payment history, and separate customer and administrator dashboards.

The client communicates with a separate Express API and stores application data in MongoDB through that API. Firebase handles browser authentication, while JWT access tokens authorize protected API operations.

## Features

### Public Website

- Responsive landing page with a homepage carousel.
- Featured food categories and chef services.
- Popular dishes and recommended menu sections.
- Category-specific menu and shop views.
- Customer testimonials.
- Restaurant contact page.
- Custom 404 page.
- Loading indicators for asynchronous menu and data requests.

### Menu and Shop

- Loads menu items through TanStack React Query.
- Filters dishes into offered items, desserts, pizza, salad, soup, and drinks.
- Provides dedicated menu category sections.
- Uses tabs for switching between shop categories.
- Supports category-specific routes such as `/our-shop/salads`.
- Displays item image, name, description, and price.

### Shopping Cart

- Adds authenticated users' selected dishes to MongoDB through the API.
- Keeps cart data associated with the logged-in email.
- Calculates the number of items and total price.
- Removes individual cart items with a confirmation dialog.
- Updates the cart badge and view immediately through React Query refetching.
- Redirects unauthenticated users to login before adding cart items.

### Authentication

- Email and password registration.
- Email/password login.
- Google social login.
- Firebase user profile updates with name and photo URL.
- Password visibility controls.
- React Hook Form validation.
- Password strength requirements.
- Login CAPTCHA validation.
- Password reset or email verification hooks prepared in the authentication provider.
- Automatic JWT retrieval after Firebase authentication.

### Customer Dashboard

- Personalized dashboard home page.
- Shopping cart management.
- Stripe checkout.
- Payment history.
- Reservation route.
- Review route.
- Booking route.
- Shared dashboard navigation and logout control.

### Administrator Dashboard

- Role-based access to all admin pages.
- Sales summary for revenue, customers, menu items, and orders.
- MongoDB-backed category analytics displayed with bar and pie charts.
- Add menu items with recipe details, category, price, and an ImgBB-hosted image.
- Edit existing menu items.
- Delete menu items with confirmation.
- View all registered users.
- Promote regular users to administrator role.
- Delete registered users.
- Reserved areas for managing bookings and orders.

### Forms and Feedback

- Form validation with React Hook Form.
- Success, warning, and confirmation dialogs with SweetAlert2.
- Toast notifications with React Hot Toast.
- Loading spinner components.
- Responsive data tables.
- Axios 401 and 403 handling with automatic logout and login redirection.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| React 19 | Component-based user interface |
| Vite 7 | Development server and optimized builds |
| React Router 7 | Public, authentication, and dashboard routing |
| Tailwind CSS 4 | Utility-first responsive styling |
| daisyUI 5 | UI components and theme utilities |
| TanStack React Query 5 | Server-state caching, loading states, and refetching |
| Axios | API requests and request/response interceptors |
| Firebase Authentication | Email/password and Google authentication |
| React Hook Form | Form validation and state management |
| Stripe React / Stripe.js | Secure payment form and card confirmation |
| Recharts | Administrator bar and pie charts |
| Swiper | Carousel support |
| React Responsive Carousel | Homepage image carousel |
| React Tabs | Category tab navigation |
| React Simple CAPTCHA | Login CAPTCHA |
| SweetAlert2 | Confirmation and success dialogs |
| React Hot Toast | Toast notifications |
| React Icons | Interface icon library |
| date-fns | Payment date formatting |

## Application Architecture

```text
Browser
  |
  v
React SPA
  |
  +--> Firebase Authentication
  |
  +--> Axios Public Client
  |      |
  |      +--> Menu
  |      +--> Registration
  |      +--> ImgBB image uploads
  |
  +--> Axios Secure Client
         |
         +--> JWT Bearer token
         +--> Cart operations
         +--> Payment operations
         +--> Payment history
         +--> Protected admin operations
         |
         v
  Express API
         |
         +--> MongoDB
         +--> Stripe
         +--> Email providers
```

The application uses React Context for authentication state and React Query for server state. Axios instances separate public endpoints from secured endpoints with a JWT request interceptor.

## User Roles

### Customer

- Browse public menu content.
- Register or log in.
- Add menu items to the cart.
- Checkout through Stripe.
- View payment history.
- Access customer dashboard routes.

### Administrator

- Access the admin dashboard.
- Manage menu items.
- Manage registered users.
- Promote users to administrator.
- View revenue and order analytics.
- Access future booking and order management workflows.

The admin role is read from MongoDB by the `useAdmin` hook and must also be verified by the backend for protected operations.

## Routing

The application uses `createBrowserRouter` from React Router.

### Public Routes

| Route | Purpose |
| --- | --- |
| `/` | Main homepage |
| `/our-menu` | Full restaurant menu |
| `/our-shop/:category` | Category-based shop |
| `/contact-us` | Contact page |
| `/auth/login` | Login |
| `/auth/register` | Registration |
| `*` | Error/404 page |

### Protected Dashboard Routes

| Route | Customer feature |
| --- | --- |
| `/dashboard/userHome` | User dashboard |
| `/dashboard/cart` | Shopping cart |
| `/dashboard/payment` | Stripe checkout |
| `/dashboard/paymentHistory` | Transaction history |
| `/dashboard/reservation` | Reservation interface |
| `/dashboard/addReview` | Review interface |
| `/dashboard/myBookings` | User bookings |

### Admin Routes

| Route | Administrator feature |
| --- | --- |
| `/dashboard/adminHome` | Sales metrics and charts |
| `/dashboard/addItems` | Add menu item |
| `/dashboard/manageItems` | View, edit, and delete menu items |
| `/dashboard/updateItem/:itemId` | Update a menu item |
| `/dashboard/allUsers` | Manage users and roles |
| `/dashboard/manageOrders` | Order management |
| `/dashboard/manageBookings` | Booking management |

The dashboard layout is wrapped in `PrivateRoute`. Admin routes are additionally wrapped in `AdminRoute`.

## State and Data Management

### Authentication Context

`AuthProvider` initializes Firebase authentication and exposes:

- `user`
- `loading`
- `createUser`
- `signInUser`
- `logoutUser`
- `handleGoogleSignIn`
- `updateUserProfile`
- `verifyEmail`

### TanStack React Query

React Query manages:

- The menu cache.
- The authenticated user's cart.
- User lists.
- Payment history.
- Administrator statistics.

Mutating operations explicitly refetch or invalidate related queries when data changes.

### Custom Hooks

- `useAuth` - Accesses authentication context.
- `useAdmin` - Checks the current user's admin role.
- `useMenu` - Loads and refetches menu items.
- `useCart` - Loads the signed-in user's cart.
- `useAxiosPublic` - Provides the public API client.
- `useAxiosSecure` - Adds JWT headers and handles authorization failures.

## Authentication Flow

1. Firebase creates or identifies the user.
2. The authentication provider receives the Firebase user state.
3. The client sends the user's email to the API `/jwt` endpoint.
4. The API returns a signed access token.
5. The token is stored in `localStorage`.
6. `useAxiosSecure` adds the token to every secured request.
7. Protected API routes verify the token and, where required, the admin role.
8. If the API returns `401` or `403`, the client logs the user out and redirects to login.

## Project Structure

```text
Bistro-boss-client/
|-- public/
|-- src/
|   |-- assets/                 # Images and static visual assets
|   |-- components/
|   |   |-- CallUs/
|   |   |-- FeaturedMenu/
|   |   |-- FeaturedTitle/
|   |   |-- FoodCard/
|   |   |-- FoodCategory/
|   |   |-- Footer/
|   |   |-- Hero/
|   |   |-- MenuCategory/
|   |   |-- Navbar/
|   |   |-- OrderTab/
|   |   |-- RecommendedMenu/
|   |   |-- SocialLogin/
|   |   |-- Spinner/
|   |   `-- Testimonials/
|   |-- firebase/
|   |   `-- firebase.config.js
|   |-- hooks/
|   |   |-- useAdmin.jsx
|   |   |-- useAuth.jsx
|   |   |-- useAxiosPublic.jsx
|   |   |-- useAxiosSecure.jsx
|   |   |-- useCart.jsx
|   |   `-- useMenu.jsx
|   |-- layouts/
|   |   |-- AuthLayout.jsx
|   |   |-- DashboardLayout.jsx
|   |   `-- MainLayout.jsx
|   |-- pages/
|   |   |-- ContactUs/
|   |   |-- Dashboard/
|   |   |-- ErrorPage/
|   |   |-- Home/
|   |   |-- Login/
|   |   |-- OurMenu/
|   |   |-- OurShop/
|   |   `-- Register/
|   |-- providers/
|   |   |-- AuthContext.jsx
|   |   `-- AuthProvider.jsx
|   |-- routes/
|   |   |-- AdminRoute.jsx
|   |   |-- PrivateRoute.jsx
|   |   `-- Router.jsx
|   |-- App.css
|   |-- index.css
|   `-- main.jsx
|-- .env.local
|-- firebase.json
|-- index.html
|-- package.json
|-- vite.config.js
`-- vercel.json
```

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm
- A running Bistro Boss API
- Firebase project
- Stripe account
- ImgBB API key

### Installation

```bash
cd Bistro-boss-client
npm install
```

### Configure the Environment

Create or update `.env.local` using the variables described below.

### Run the Development Server

```bash
npm run dev
```

Vite normally starts the application at:

```text
http://localhost:5173
```

Make sure the API is running and that `VITE_BASE_API_URL` points to the correct server URL.

## Environment Variables

Create `Bistro-boss-client/.env.local`:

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

### Variable Details

| Variable | Purpose |
| --- | --- |
| `VITE_apiKey` | Firebase web API key |
| `VITE_authDomain` | Firebase authentication domain |
| `VITE_projectId` | Firebase project ID |
| `VITE_storageBucket` | Firebase storage bucket |
| `VITE_messagingSenderId` | Firebase messaging sender ID |
| `VITE_appId` | Firebase web app ID |
| `VITE_BASE_API_URL` | Express API base URL |
| `VITE_IMAGE_HOSTING_KEY` | ImgBB API key for menu images |
| `VITE_PAYMENT_GATEWAY_PK` | Stripe publishable test or live key |

Do not store Stripe secret keys or server credentials in the client environment. Vite exposes every `VITE_` variable to browser code.

## Available Scripts

```bash
npm run dev      # Start the Vite development server
npm run build    # Create the production build
npm run preview  # Preview the production build locally
npm run lint     # Run ESLint
```

The production build is written to the `dist` directory.

## API Integration

The client connects to an Express REST API through `VITE_BASE_API_URL`. Local development uses `http://localhost:3000`, while a deployed environment must use the deployed API origin.

The client separates API traffic into public and secure Axios instances.

### Public API Client

Used for operations that do not require the application's JWT:

```js
const axiosPublic = axios.create({
  baseURL: import.meta.env.VITE_BASE_API_URL,
});
```

Typical uses include menu retrieval, user registration, JWT creation, and ImgBB image uploads.

### Secure API Client

Used for authenticated and administrator operations. The secure Axios instance reads the JWT from `localStorage` and adds it to every request:

```http
Authorization: Bearer <access-token>
```

The response interceptor logs out the user and redirects to `/auth/login` when the API returns `401 Unauthorized` or `403 Forbidden`.

### Authorization Levels

| Level | Meaning |
| --- | --- |
| Public | No application JWT is required |
| Authenticated | Requires a valid JWT in the `Authorization` header |
| Admin | Requires a valid JWT and an admin role in MongoDB |

The API verifies admin access in middleware and also checks the authenticated email for user-specific payment history requests.

## API Overview

All request and response bodies use JSON unless the endpoint is uploading a multipart image file.

| Method | Endpoint | Access | Client use and response |
| --- | --- | --- | --- |
| `GET` | `/` | Public | Returns an API health message. |
| `POST` | `/jwt` | Public | Accepts `{ email }` and returns `{ token }` for an approximately one-hour session. |
| `POST` | `/users` | Public | Stores a new Firebase user. Returns MongoDB insert metadata or a duplicate-user message. |
| `GET` | `/users` | Admin | Returns an array of registered user documents. |
| `DELETE` | `/users/:id` | Admin | Deletes a MongoDB user by document ID. Returns MongoDB delete metadata. |
| `GET` | `/users/admin/:email` | Authenticated | Verifies that the requested email matches the JWT, then returns `{ isAdmin }`. |
| `PATCH` | `/users/admin/:id` | Admin | Sets a user's `role` to `"admin"` and returns MongoDB update metadata. |
| `GET` | `/menu` | Public | Returns the menu collection ordered from newest to oldest. |
| `POST` | `/menu` | Admin | Inserts a menu item and returns MongoDB insert metadata. |
| `GET` | `/menu/:id` | Public | Returns one menu item by MongoDB document ID. |
| `PATCH` | `/menu/:id` | Admin | Updates name, recipe, image, category, and price for one menu item. |
| `DELETE` | `/menu/:id` | Admin | Deletes one menu item and returns MongoDB delete metadata. |
| `GET` | `/carts?email=:email` | Public in the current implementation | Returns cart documents for the supplied user email. |
| `POST` | `/carts` | Public in the current implementation | Inserts a cart item and returns MongoDB insert metadata. |
| `DELETE` | `/carts/:id` | Public in the current implementation | Deletes a cart document and returns MongoDB delete metadata. |
| `POST` | `/create-payment-intent` | Public in the current implementation | Accepts `{ price }`, converts it to cents, and returns `{ clientSecret }`. |
| `POST` | `/payments` | Public in the current implementation | Stores payment details, removes the associated cart documents, and returns payment and deletion metadata. |
| `GET` | `/payments/:email` | Authenticated | Returns payment history for the JWT-verified user. |
| `GET` | `/admin-stats` | Admin | Returns user count, menu count, order count, total revenue, and category sales analytics. |
| `POST` | `/send-email` | Public | Validates a contact payload, applies rate limiting, and sends a contact email. |

### Common Request Payloads

**Create an access token**

```json
{
  "email": "customer@example.com"
}
```

**Register a user**

```json
{
  "name": "Customer Name",
  "email": "customer@example.com",
  "photoURL": "https://example.com/profile.jpg",
  "role": "user"
}
```

**Create or update a menu item**

```json
{
  "name": "Truffle Pizza",
  "recipe": "A description of the recipe",
  "image": "https://example.com/menu-item.jpg",
  "category": "pizza",
  "price": 18.99
}
```

**Add a cart item**

```json
{
  "itemId": "mongo-menu-document-id",
  "userEmail": "customer@example.com",
  "recipeName": "Truffle Pizza",
  "recipe": "A description of the recipe",
  "image": "https://example.com/menu-item.jpg",
  "price": 18.99
}
```

**Create a Stripe payment**

```json
{
  "price": 37.98
}
```

**Save a completed payment**

```json
{
  "email": "customer@example.com",
  "name": "Customer Name",
  "transactionId": "pi_stripe_transaction_id",
  "price": 37.98,
  "date": "2026-11-27T01:56:08.037Z",
  "cartIds": ["mongo-cart-document-id"],
  "menuIds": ["mongo-menu-document-id"],
  "status": "pending"
}
```

**Send a contact message**

```json
{
  "name": "Customer Name",
  "email": "customer@example.com",
  "message": "Hello, I would like to make an enquiry.",
  "website": ""
}
```

### Expected API Errors

| Status | Meaning |
| --- | --- |
| `400` | Invalid request payload or invalid MongoDB object ID |
| `401` | Missing or invalid authentication header |
| `403` | Valid authentication, but insufficient permissions or email mismatch |
| `429` | Contact message rate limit exceeded |
| `500` | Email, Stripe, or server operation failure |

> Before production deployment, cart, payment-intent, and payment-record routes should use JWT verification and ownership checks. The current implementation marks these routes as public or uses client-side authentication, while several protected user, menu, payment-history, and analytics routes already enforce server-side authorization.

## Payment Setup

The client uses Stripe Elements and the Stripe React package.

1. Add the Stripe publishable key to `VITE_PAYMENT_GATEWAY_PK`.
2. Wrap the checkout form with `Elements` and pass `loadStripe(...)`.
3. Load the cart total.
4. Ask the API to create a Stripe PaymentIntent.
5. Use `confirmCardPayment` with the returned `clientSecret`.
6. Save the transaction through the `/payments` endpoint.
7. Refetch the cart after successful payment.
8. Redirect the customer to payment history.

Use Stripe test card details and test keys while developing.

## Deployment

The project includes:

- `firebase.json` for Firebase Hosting configuration.
- `vercel.json` for Vercel deployment configuration.

### Vercel

```bash
npm run build
```

Configure the production environment variables in the Vercel project and set `VITE_BASE_API_URL` to the deployed Express API.

### Firebase Hosting

```bash
npm run build
firebase deploy
```

Before deployment:

- Build the latest client changes.
- Configure production Firebase domains.
- Use a production or test-specific API URL.
- Configure environment variables in the hosting provider.
- Replace local CORS origins with deployed origins.
- Ensure the Firebase authentication authorized domain is configured.

## Security Considerations

The client currently implements:

- Firebase authentication.
- CAPTCHA validation on login.
- Password-strength validation.
- JWT Bearer request headers.
- Automatic secure-route logout on `401` or `403`.
- Route guards for private and admin areas.
- Confirmation dialogs for destructive actions.
- Stripe-hosted card field collection.

Before production:

- Treat `localStorage` JWT storage as XSS-sensitive and consider a stronger session strategy.
- Verify every admin operation on the API rather than relying only on route guards.
- Verify cart ownership and payment ownership in the API.
- Validate all form and API payloads on the server.
- Avoid exposing secret keys in `VITE_` variables.
- Confirm that Stripe webhooks and server-side PaymentIntent verification are implemented.
- Remove development console logging.
- Complete the placeholder reservation, review, booking, and order workflows.

## Current Implementation Status

Implemented in the client:

- Public landing page.
- Menu and category shop.
- Firebase authentication.
- Google login.
- Customer cart.
- Stripe checkout.
- Payment history.
- Protected dashboard navigation.
- Admin dashboard analytics.
- Menu CRUD interface.
- User list and role management.

Placeholder routes remain for:

- Reservations.
- Review submission.
- My bookings.
- Booking management.
- Order management.

These placeholders should be connected to API endpoints and database collections before a complete production release.

## Browser Support

The project uses modern JavaScript and browser APIs through Vite and React 19. It is suitable for current releases of:

- Google Chrome
- Microsoft Edge
- Mozilla Firefox
- Safari

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Follow the existing component, hook, and routing conventions.
4. Keep API behavior documented in this README.
5. Run `npm run lint`.
6. Run `npm run build`.
7. Open a pull request with a clear summary and testing notes.

## License

No license is currently declared in this repository. Add a `LICENSE` file if the project is intended for open-source distribution.
