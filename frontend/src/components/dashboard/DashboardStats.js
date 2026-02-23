import React from 'react';
import { Card, Row, Col } from 'react-bootstrap';

const DashboardStats = ({ stats }) => {
  return (
    <Row className="mb-4">
      <Col md={4}>
        <Card className="text-center" style={{ backgroundColor: '#FF6B6B', color: 'white' }}>
          <Card.Body>
            <Card.Title>Total Employees</Card.Title>
            <h2>{stats.totalEmployees}</h2>
          </Card.Body>
        </Card>
      </Col>
      <Col md={4}>
        <Card className="text-center" style={{ backgroundColor: '#4ECDC4', color: 'white' }}>
          <Card.Body>
            <Card.Title>Male Employees</Card.Title>
            <h2>{stats.maleCount}</h2>
          </Card.Body>
        </Card>
      </Col>
      <Col md={4}>
        <Card className="text-center" style={{ backgroundColor: '#FFD166', color: 'white' }}>
          <Card.Body>
            <Card.Title>Female Employees</Card.Title>
            <h2>{stats.femaleCount}</h2>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};

export default DashboardStats;
