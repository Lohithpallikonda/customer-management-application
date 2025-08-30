import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import CustomerForm from '../components/CustomerForm';

function CustomerFormPage() {
    const { id } = useParams(); // Gets the 'id' from the URL, e.g., /edit/1
    const navigate = useNavigate();
    const isEditing = !!id; // Converts the id to a boolean: true if id exists, false if not

    const [error, setError] = useState(null);
    const [initialData, setInitialData] = useState(null);
    const [loading, setLoading] = useState(isEditing); // Only load if we are editing

    useEffect(() => {
        if (isEditing) {
            // Fetch existing customer data for editing
            axios.get(`http://localhost:5000/api/customers/${id}`)
                .then(response => {
                    setInitialData(response.data.data);
                    setLoading(false);
                })
                .catch(error => {
                    console.error('Error fetching customer data!', error);
                    setLoading(false);
                });
        }
    }, [id, isEditing]);

    const handleFormSubmit = async (formData) => {
        try {
            if (isEditing) {
                // Update existing customer
                await axios.put(`http://localhost:5000/api/customers/${id}`, formData);
            } else {
                // Create new customer
                await axios.post('http://localhost:5000/api/customers', formData);
            }
            navigate('/'); // Redirect to customer list on success
        } catch (error) {
            console.error('Error saving customer data!', error);
            const message = error.response?.data?.error || 'Failed to save customer.';
            setError(message); 
        }
    };

    // Show loading message while fetching data for editing
    if (isEditing && loading) {
        return <p>Loading customer data...</p>;
    }

    return (
        <div className="page-container">
            <h1>{isEditing ? 'Edit Customer' : 'Add New Customer'}</h1>
            {error && <p className="error-message">{error}</p>}
            <CustomerForm
                onSubmit={handleFormSubmit}
                initialData={initialData}
                isEditing={isEditing}
            />
        </div>
    );
}

export default CustomerFormPage;