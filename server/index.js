const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// --- Database Connection ---
const db = new sqlite3.Database('./database.db', (err) => {
    if (err) {
        console.error("Error connecting to the database:", err.message);
    } else {
        console.log('✅ Connected to the SQLite database.');
        db.serialize(() => {
            db.run(`CREATE TABLE IF NOT EXISTS customers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                first_name TEXT NOT NULL,
                last_name TEXT NOT NULL,
                phone_number TEXT NOT NULL UNIQUE
            )`, (err) => {
                if (err) console.error("Error creating customers table:", err.message);
                else console.log("Customers table is ready.");
            });

            db.run(`CREATE TABLE IF NOT EXISTS addresses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                customer_id INTEGER,
                address_details TEXT NOT NULL,
                city TEXT NOT NULL,
                state TEXT NOT NULL,
                pin_code TEXT NOT NULL,
                FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
            )`, (err) => {
                if (err) console.error("Error creating addresses table:", err.message);
                else console.log("Addresses table is ready.");
            });
        });
    }
});

// --- Basic Root Endpoint ---
app.get('/', (req, res) => {
    res.json({ message: "Welcome to the Customer Management API!" });
});

// =================================================================
// --- CUSTOMER API ENDPOINTS ---
// =================================================================

// 1. CREATE a new customer
app.post('/api/customers', (req, res) => {
    const { first_name, last_name, phone_number } = req.body;
    if (!first_name || !last_name || !phone_number) {
        return res.status(400).json({ error: "All fields are required." });
    }
    const sql = `INSERT INTO customers (first_name, last_name, phone_number) VALUES (?, ?, ?)`;
    db.run(sql, [first_name, last_name, phone_number], function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.status(201).json({ message: "Customer created successfully", customerId: this.lastID });
    });
});


// 2. READ all customers (with search, sort, and pagination)
app.get('/api/customers', (req, res) => {
    // Destructure query parameters with default values
    const { search = '', city = '', sort = 'id', order = 'ASC', page = 1, limit = 10 } = req.query;

    const offset = (page - 1) * limit;
    const params = [];
    const countParams = [];

    // Base query
    let sql = `
        SELECT DISTINCT c.id, c.first_name, c.last_name, c.phone_number 
        FROM customers c
    `;
    let countSql = `SELECT COUNT(DISTINCT c.id) as total FROM customers c`;

    // Join with addresses table if filtering by city
    if (city) {
        sql += ` LEFT JOIN addresses a ON c.id = a.customer_id`;
        countSql += ` LEFT JOIN addresses a ON c.id = a.customer_id`;
    }

    // Build WHERE clause for search and city
    const whereClauses = [];
    if (search) {
        whereClauses.push(`(c.first_name LIKE ? OR c.last_name LIKE ?)`);
        params.push(`%${search}%`, `%${search}%`);
        countParams.push(`%${search}%`, `%${search}%`);
    }
    if (city) {
        whereClauses.push(`a.city LIKE ?`);
        params.push(`%${city}%`);
        countParams.push(`%${city}%`);
    }
    if (whereClauses.length > 0) {
        sql += ` WHERE ` + whereClauses.join(' AND ');
        countSql += ` WHERE ` + whereClauses.join(' AND ');
    }

    // Add sorting (whitelisting columns to prevent SQL injection)
    const allowedSortColumns = ['id', 'first_name', 'last_name'];
    if (allowedSortColumns.includes(sort)) {
        sql += ` ORDER BY c.${sort} ${order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC'}`;
    }

    // Add pagination
    sql += ` LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    // First, get the total count
    db.get(countSql, countParams, (err, countRow) => {
        if (err) return res.status(500).json({ error: err.message });
        
        const totalCustomers = countRow.total;

        // Then, get the paginated data
        db.all(sql, params, (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            
            res.json({
                message: "success",
                data: rows,
                pagination: {
                    total: totalCustomers,
                    page: parseInt(page),
                    limit: parseInt(limit),
                    totalPages: Math.ceil(totalCustomers / limit)
                }
            });
        });
    });
});

// 3. READ a single customer by ID
app.get('/api/customers/:id', (req, res) => {
    const sql = "SELECT * FROM customers WHERE id = ?";
    db.get(sql, [req.params.id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (row) res.json({ message: "success", data: row });
        else res.status(404).json({ error: "Customer not found" });
    });
});

// 4. UPDATE a customer's information
app.put('/api/customers/:id', (req, res) => {
    const { first_name, last_name, phone_number } = req.body;
    const sql = `UPDATE customers SET first_name = ?, last_name = ?, phone_number = ? WHERE id = ?`;
    db.run(sql, [first_name, last_name, phone_number, req.params.id], function(err) {
        if (err) return res.status(400).json({ error: err.message });
        if (this.changes > 0) res.json({ message: `Customer with ID ${req.params.id} updated.` });
        else res.status(404).json({ error: "Customer not found" });
    });
});

// 5. DELETE a customer
app.delete('/api/customers/:id', (req, res) => {
    const sql = 'DELETE FROM customers WHERE id = ?';
    db.run(sql, [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes > 0) res.json({ message: `Customer with ID ${req.params.id} deleted` });
        else res.status(404).json({ error: "Customer not found" });
    });
});

// =================================================================
// --- ADDRESS API ENDPOINTS ---
// =================================================================

// 1. CREATE a new address for a customer
app.post('/api/customers/:id/addresses', (req, res) => {
    const customer_id = req.params.id;
    const { address_details, city, state, pin_code } = req.body;
    if (!address_details || !city || !state || !pin_code) {
        return res.status(400).json({ error: "All address fields are required." });
    }
    const sql = `INSERT INTO addresses (customer_id, address_details, city, state, pin_code) VALUES (?, ?, ?, ?, ?)`;
    db.run(sql, [customer_id, address_details, city, state, pin_code], function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.status(201).json({ message: "Address added successfully", addressId: this.lastID });
    });
});

// 2. READ all addresses for a specific customer
app.get('/api/customers/:id/addresses', (req, res) => {
    const sql = "SELECT * FROM addresses WHERE customer_id = ?";
    db.all(sql, [req.params.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "success", data: rows });
    });
});

// 3. UPDATE a specific address
app.put('/api/addresses/:addressId', (req, res) => {
    const { address_details, city, state, pin_code } = req.body;
    const sql = `UPDATE addresses SET address_details = ?, city = ?, state = ?, pin_code = ? WHERE id = ?`;
    db.run(sql, [address_details, city, state, pin_code, req.params.addressId], function(err) {
        if (err) return res.status(400).json({ error: err.message });
        if (this.changes > 0) res.json({ message: `Address with ID ${req.params.addressId} updated.` });
        else res.status(404).json({ error: "Address not found" });
    });
});

// 4. DELETE a specific address
app.delete('/api/addresses/:addressId', (req, res) => {
    const sql = 'DELETE FROM addresses WHERE id = ?';
    db.run(sql, [req.params.addressId], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes > 0) res.json({ message: `Address with ID ${req.params.addressId} deleted` });
        else res.status(404).json({ error: "Address not found" });
    });
});

// --- Start the Server ---
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
});