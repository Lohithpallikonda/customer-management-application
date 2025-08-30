import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function CustomerListPage() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // State for filters and pagination
    const [search, setSearch] = useState('');
    const [city, setCity] = useState('');
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState(null);

    const fetchCustomers = useCallback(async () => {
        try {
            setLoading(true);
            // Build the query string from state
            const params = new URLSearchParams({
                search,
                city,
                page,
                limit: 10, // Or make this configurable
                sort: 'first_name',
                order: 'ASC'
            });

            const response = await axios.get(`http://localhost:5000/api/customers?${params.toString()}`);

            setCustomers(response.data.data);
            setPagination(response.data.pagination);
            setError(null);
        } catch (err) {
            setError('Failed to fetch customers.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [search, city, page]); // Re-run effect when these change

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchCustomers();
        }, 500); // Debounce API calls
        return () => clearTimeout(timer);
    }, [fetchCustomers]);

    const handleSearchChange = (e) => {
        setSearch(e.target.value);
        setPage(1); // Reset to first page on new search
    };

    const handleCityChange = (e) => {
        setCity(e.target.value);
        setPage(1); // Reset to first page on new filter
    };

    const clearFilters = () => {
        setSearch('');
        setCity('');
        setPage(1);
    };
    // Inside the CustomerListPage function, before the 'return' statement

    const handleDeleteCustomer = async (id) => {
        if (window.confirm('Are you sure you want to delete this customer and all their addresses?')) {
            try {
                await axios.delete(`http://localhost:5000/api/customers/${id}`);
                // After deleting, refresh the list to show the change immediately
                fetchCustomers();
            } catch (err) {
                console.error('Failed to delete customer', err);
                setError('Could not delete the customer. They might have linked transactions.');
            }
        }
    };
    return (
        <div className="page-container">
            <h1>Customer List</h1>

            <div className="filters">
                <input
                    type="text"
                    placeholder="Search by name..."
                    value={search}
                    onChange={handleSearchChange}
                />
                <input
                    type="text"
                    placeholder="Filter by city..."
                    value={city}
                    onChange={handleCityChange}
                />
                <button onClick={clearFilters}>Clear Filters</button>
            </div>

            {loading ? <p>Loading customers...</p> : error ? <p style={{ color: 'red' }}>{error}</p> : (
                <>
                    <table className="customer-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Phone Number</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {customers.length > 0 ? (
                                customers.map(customer => (
                                    <tr key={customer.id}>
                                        <td data-label="Name">{customer.first_name} {customer.last_name}</td>
                                        <td data-label="Phone">{customer.phone_number}</td>
                                        <td data-label="Actions">
                                            <div className="customer-actions">
                                                <Link to={`/customer/${customer.id}`} className="action-link">Details</Link>
                                                <Link to={`/edit/${customer.id}`} className="action-link">Edit</Link>
                                                <button onClick={() => handleDeleteCustomer(customer.id)} className="action-button-delete">Delete</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="3" className="no-customers-cell">No customers found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    {pagination && pagination.totalPages > 1 && (
                        <div className="pagination">
                            <button onClick={() => setPage(p => p - 1)} disabled={page === 1}>
                                &larr; Previous
                            </button>
                            <span>Page {pagination.page} of {pagination.totalPages}</span>
                            <button onClick={() => setPage(p => p + 1)} disabled={page === pagination.totalPages}>
                                Next &rarr;
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default CustomerListPage;