# 🎨 Qwipo Customer Hub - A Doodle-Style App

Welcome to the Qwipo Customer Hub! This is a complete full-stack web application built to manage customer and address information, all wrapped in a fun, whimsical, hand-drawn "doodle" theme.

This project demonstrates a full range of web development skills, from building a robust backend API with a database to creating a dynamic, responsive, and beautifully styled frontend.



---

## ✨ Core Features

* **Full Customer Management (CRUD):** Create, read, update, and delete customer profiles with ease.
* **Multiple Address Support:** Each customer can have one or more addresses associated with their profile, with full CRUD functionality for addresses.
* **Advanced Search & Filtering:** Quickly find customers by searching their name or filtering the entire list by the city they have an address in.
* **Server-Side Pagination:** The app efficiently handles large amounts of data by loading customers one page at a time.
* **Responsive Doodle Design:** The unique, hand-drawn interface looks and works great on all devices, from desktops to mobile phones.
* **Robust Error Handling:** User-friendly error messages and confirmation dialogs prevent accidental data loss and guide the user.

---

## 🛠️ Tech Stack

This project was built with a modern, efficient, and scalable tech stack:

* **Frontend:** ⚛️ React JS & React Router
* **Backend:** 🌐 Node.js & Express.js
* **Database:** 💾 SQLite
* **Styling:** 🎨 Custom CSS with a unique "Doodle" theme

---

## 🚀 Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

Make sure you have Node.js and npm installed on your machine.
* You can download them here: [https://nodejs.org/](https://nodejs.org/)

### Installation & Setup

1.  **Clone the repository to your local machine:**
    ```bash
    git clone [https://github.com/Lohithpallikonda/customer-management-application.git](https://github.com/Lohithpallikonda/customer-management-application.git)
    cd customer-management-application
    ```

2.  **Set up the Backend Server:** (You'll need one terminal window for this)
    ```bash
    # Navigate to the server folder
    cd server

    # Install the necessary packages
    npm install

    # Start the server (It will run on http://localhost:5000)
    node index.js
    ```
    The server will automatically create and set up the `database.db` file for you!

3.  **Set up the Frontend App:** (Open a **new, separate** terminal window for this)
    ```bash
    # Navigate to the client folder from the root directory
    cd client

    # Install the necessary packages
    npm install

    # Start the React application (It will open in your browser at http://localhost:3000)
    npm start
    ```

You should now have the application running and fully functional on your local machine!

---
## 📝 API Endpoints

The backend server provides the following RESTful API endpoints:

#### Customer Routes
* `POST /api/customers` - Create a new customer.
* `GET /api/customers` - Get all customers (with search, filter, sort, and pagination).
* `GET /api/customers/:id` - Get a single customer.
* `PUT /api/customers/:id` - Update a customer.
* `DELETE /api/customers/:id` - Delete a customer.

#### Address Routes
* `POST /api/customers/:id/addresses` - Add an address for a customer.
* `GET /api/customers/:id/addresses` - Get all addresses for a customer.
* `PUT /api/addresses/:addressId` - Update a specific address.
* `DELETE /api/addresses/:addressId` - Delete a specific address.

---

## 📄 License

This project is licensed under the MIT License. See the `LICENSE` file for details.
