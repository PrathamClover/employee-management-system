import React from 'react';
import { Modal, Button } from 'react-bootstrap';
import { FaTrash } from 'react-icons/fa';

const DeleteEmployeeModal = ({ show, onHide, selectedEmployee, onConfirm }) => {
  return (
    <Modal 
      show={show} 
      onHide={onHide}
      centered
    >
      <Modal.Header closeButton className="border-0">
        <Modal.Title className="text-danger">
          <FaTrash className="me-2" />
          Confirm Delete
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="py-4">
        <div className="text-center mb-4">
          <div className="rounded-circle bg-danger bg-opacity-10 d-inline-flex p-4 mb-3">
            <FaTrash size={32} className="text-danger" />
          </div>
          <h5>Are you sure you want to delete this employee?</h5>
          <p className="text-muted mb-0">
            <strong>{selectedEmployee?.employeeName}</strong> will be permanently removed from the system.
          </p>
          <p className="text-danger small mt-2">
            <strong>Warning:</strong> This action cannot be undone.
          </p>
        </div>
      </Modal.Body>
      <Modal.Footer className="border-0">
        <Button 
          variant="light" 
          onClick={onHide}
          className="px-4"
        >
          Cancel
        </Button>
        <Button 
          variant="danger"
          onClick={onConfirm}
          className="px-4"
          style={{
            background: 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)',
            border: 'none'
          }}
        >
          <FaTrash className="me-2" />
          Delete Employee
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default DeleteEmployeeModal;
