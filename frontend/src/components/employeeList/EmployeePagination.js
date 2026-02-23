import React from 'react';
import { Pagination } from 'react-bootstrap';

const EmployeePagination = ({
  filteredCount,
  employeesPerPage,
  indexOfFirstEmployee,
  indexOfLastEmployee,
  totalPages,
  currentPage,
  onPrev,
  onNext,
  getPaginationItems
}) => {
  if (filteredCount <= employeesPerPage) {
    return null;
  }

  return (
    <div className="d-flex justify-content-between align-items-center mt-4">
      <div className="text-muted">
        Showing <strong>{indexOfFirstEmployee + 1}</strong> to <strong>{Math.min(indexOfLastEmployee, filteredCount)}</strong> of{' '}
        <strong>{filteredCount}</strong> employees
      </div>
      <Pagination className="pagination-custom mb-0">
        <Pagination.Prev 
          onClick={onPrev}
          disabled={currentPage === 1}
        />
        {getPaginationItems()}
        <Pagination.Next 
          onClick={onNext}
          disabled={currentPage === totalPages}
        />
      </Pagination>
    </div>
  );
};

export default EmployeePagination;
