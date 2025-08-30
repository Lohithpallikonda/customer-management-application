import React, { useState, useEffect } from 'react';

function AddressForm({ initialData = {}, onSubmit, onCancel, isEditing }) {
  const [formData, setFormData] = useState({
    address_details: '',
    city: '',
    state: '',
    pin_code: ''
  });

  useEffect(() => {
    if (isEditing && initialData) {
      setFormData({
        address_details: initialData.address_details || '',
        city: initialData.city || '',
        state: initialData.state || '',
        pin_code: initialData.pin_code || ''
      });
    } else {
      // Reset form when adding a new address
      setFormData({ address_details: '', city: '', state: '', pin_code: '' });
    }
  }, [initialData, isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="address-form">
      <h4>{isEditing ? 'Edit Address' : 'Add New Address'}</h4>
      <textarea
        name="address_details"
        placeholder="Address Details (Street, Building)"
        value={formData.address_details}
        onChange={handleChange}
        required
      />
      <input
        type="text"
        name="city"
        placeholder="City"
        value={formData.city}
        onChange={handleChange}
        required
      />
      <input
        type="text"
        name="state"
        placeholder="State"
        value={formData.state}
        onChange={handleChange}
        required
      />
      <input
        type="text"
        name="pin_code"
        placeholder="Pin Code"
        value={formData.pin_code}
        onChange={handleChange}
        required
      />
      <div className="form-buttons">
        <button type="submit">{isEditing ? 'Update' : 'Save'}</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default AddressForm;