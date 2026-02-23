import React from 'react';
import { Alert } from 'react-bootstrap';

const DashboardWelcome = () => {
  return (
    <Alert variant="info" className="text-center">
      <h4>Welcome to Axis Employee Management System</h4>
      <p>Please login or register to manage employees</p>
    </Alert>
  );
};

export default DashboardWelcome;
