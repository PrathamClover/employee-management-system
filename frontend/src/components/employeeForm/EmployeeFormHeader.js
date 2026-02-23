import React from 'react';
import { Card } from 'react-bootstrap';
import { FaUser } from 'react-icons/fa';

const EmployeeFormHeader = ({ isEditMode }) => {
  return (
    <Card.Header className="form-section">
      <div className="d-flex align-items-center">
        <div className="rounded-circle bg-white p-3 me-3" style={{ width: '60px', height: '60px' }}>
          <FaUser size={24} color="#667eea" />
        </div>
        <div>
          <h3 className="mb-0">{isEditMode ? 'Edit Employee' : 'Add New Employee'}</h3>
          <p className="mb-0 opacity-75">Fill in all required fields marked with *</p>
        </div>
      </div>
    </Card.Header>
  );
};

export default EmployeeFormHeader;
