import React from 'react';
import { Button } from 'react-bootstrap';

const EmployeeFormActions = ({ loading, isEditMode, isValid, onCancel }) => {
  return (
    <div className="d-flex justify-content-between mt-5 pt-4 border-top">
      <Button
        variant="light"
        onClick={onCancel}
        className="cancel-btn"
        style={{ color: 'white' }}
      >
        Cancel
      </Button>
      <div className="d-flex gap-3">
        <Button
          type="submit"
          disabled={loading || !isValid}
          className="submit-btn px-4"
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              {isEditMode ? 'Updating...' : 'Saving...'}
            </>
          ) : isEditMode ? 'Update Employee' : 'Save Employee'}
        </Button>
      </div>
    </div>
  );
};

export default EmployeeFormActions;
