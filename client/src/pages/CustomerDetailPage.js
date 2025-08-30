import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import AddressForm from '../components/AddressForm';

function CustomerDetailPage() {
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State for managing the address form
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null); // Will hold the address object to edit

  const fetchCustomerAndAddresses = useCallback(async () => {
    try {
      setLoading(true);
      const customerPromise = axios.get(`http://localhost:5000/api/customers/${id}`);
      const addressesPromise = axios.get(`http://localhost:5000/api/customers/${id}/addresses`);
      
      const [customerResponse, addressesResponse] = await Promise.all([customerPromise, addressesPromise]);
      
      setCustomer(customerResponse.data.data);
      setAddresses(addressesResponse.data.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch data.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCustomerAndAddresses();
  }, [fetchCustomerAndAddresses]);

  const handleDeleteAddress = async (addressId) => {
    if (window.confirm('Are you sure you want to delete this address?')) {
      try {
        await axios.delete(`http://localhost:5000/api/addresses/${addressId}`);
        // Refresh the list after deleting
        setAddresses(prev => prev.filter(addr => addr.id !== addressId));
      } catch (err) {
        console.error('Failed to delete address', err);
        alert('Could not delete the address.');
      }
    }
  };

  const handleAddressFormSubmit = async (formData) => {
    try {
      if (editingAddress) {
        // Update existing address
        await axios.put(`http://localhost:5000/api/addresses/${editingAddress.id}`, formData);
      } else {
        // Create new address
        await axios.post(`http://localhost:5000/api/customers/${id}/addresses`, formData);
      }
      // Hide form and refresh data
      setShowAddressForm(false);
      setEditingAddress(null);
      fetchCustomerAndAddresses();
    } catch (err) {
      console.error('Failed to save address', err);
      alert('Could not save the address.');
    }
  };

  if (loading) return <p>Loading details...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!customer) return <p>Customer not found.</p>;

  return (
    <div className="page-container">
      <Link to="/">&larr; Back to Customer List</Link>
      <div className="customer-details-card">
        <h2>{customer.first_name} {customer.last_name}</h2>
        <p><strong>Phone:</strong> {customer.phone_number}</p>
      </div>

      <div className="addresses-section">
        <h3>Addresses</h3>
        {!showAddressForm && (
          <button onClick={() => { setEditingAddress(null); setShowAddressForm(true); }}>Add New Address</button>
        )}
        
        {showAddressForm && (
          <AddressForm
            initialData={editingAddress || {}}
            onSubmit={handleAddressFormSubmit}
            onCancel={() => { setShowAddressForm(false); setEditingAddress(null); }}
            isEditing={!!editingAddress}
          />
        )}

        <div className="address-list">
          {addresses.length > 0 ? (
            addresses.map(addr => (
              <div key={addr.id} className="address-card">
                <p>{addr.address_details}</p>
                <p>{addr.city}, {addr.state} - {addr.pin_code}</p>
                <div className="address-actions">
                  <button onClick={() => { setEditingAddress(addr); setShowAddressForm(true); }}>Edit</button>
                  <button onClick={() => handleDeleteAddress(addr.id)}>Delete</button>
                </div>
              </div>
            ))
          ) : (
            <p>No addresses found for this customer.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default CustomerDetailPage;