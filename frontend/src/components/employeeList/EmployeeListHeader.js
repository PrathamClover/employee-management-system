import React from 'react';
import { Card, Row, Col, Badge, InputGroup, FormControl, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaUser, FaPlus, FaSearch, FaFilter, FaEnvelope } from 'react-icons/fa';

const EmployeeListHeader = ({
  employees,
  filteredCount,
  searchTerm,
  onSearchChange,
  onClearSearch,
  isAdmin,
  canSendEmail,
  onOpenEmail
}) => {
  return (
    <div className="mb-4">
      <Row className="mb-4">
        <Col md={8}>
          <h1 className="fw-bold" style={{ color: '#2b2c2d' }}>
            <FaUser className="me-3" style={{ color: '#536de0' }} />
            Employee Management
          </h1>
          <p className="text-muted">Manage your employee database efficiently</p>
        </Col>
        <Col md={4} className="text-end">
          {canSendEmail && (
            <Button
              variant="outline-primary"
              className="px-4 py-2 me-2"
              style={{
                borderRadius: '10px',
                fontWeight: '600'
              }}
              onClick={onOpenEmail}
            >
              <FaEnvelope className="me-2" />
              Send Email
            </Button>
          )}
          {isAdmin && (
            <Button 
              as={Link} 
              to="/employees/new" 
              className="px-4 py-2"
              style={{
                background: 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)',
                border: 'none',
                borderRadius: '10px',
                fontWeight: '600'
              }}
            >
              <FaPlus className="me-2" />
              Add New Employee
            </Button>
          )}
        </Col>
      </Row>

      <Row className="mb-4 g-3">
        <Col md={3}>
          <div className="stats-card">
            <div className="stats-number">{employees.length}</div>
            <div className="stats-label">Total Employees</div>
          </div>
        </Col>
        <Col md={3}>
          <div className="stats-card" style={{ background: 'linear-gradient(135deg, #4ECDC4 0%, #44A08D 100%)' }}>
            <div className="stats-number">
              {employees.filter(e => e.gender === 'MALE').length}
            </div>
            <div className="stats-label">Male Employees</div>
          </div>
        </Col>
        <Col md={3}>
          <div className="stats-card" style={{ background: 'linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%)' }}>
            <div className="stats-number">
              {employees.filter(e => e.gender === 'FEMALE').length}
            </div>
            <div className="stats-label">Female Employees</div>
          </div>
        </Col>
        <Col md={3}>
          <div className="stats-card" style={{ background: 'linear-gradient(135deg, #FFD166 0%, #FFC145 100%)' }}>
            <div className="stats-number">
              {employees.filter(e => e.gender === 'OTHER').length}
            </div>
            <div className="stats-label">Other</div>
          </div>
        </Col>
      </Row>

      <Card className="mb-4 border-0 shadow-sm">
        <Card.Body>
          <Row className="align-items-center">
            <Col md={6}>
              <InputGroup className="search-box">
                <InputGroup.Text className="bg-transparent border-0">
                  <FaSearch className="text-muted" />
                </InputGroup.Text>
                <FormControl
                  placeholder="Search by name, PAN, city"
                  className="border-0 shadow-none"
                  value={searchTerm}
                  onChange={onSearchChange}
                />
                {searchTerm && (
                  <Button
                    variant="link"
                    className="text-muted"
                    onClick={onClearSearch}
                  >
                    Clear
                  </Button>
                )}
              </InputGroup>
            </Col>
            <Col md={6} className="text-md-end mt-2 mt-md-0">
              <Badge bg="light" text="dark" className="me-2 p-2">
                <FaFilter className="me-1" />
                Total: {filteredCount} records
              </Badge>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </div>
  );
};

export default EmployeeListHeader;
