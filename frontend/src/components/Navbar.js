import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar as BootstrapNavbar, Nav, Container, Button } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <BootstrapNavbar bg="dark" variant="dark" expand="lg" style={{ backgroundColor: '#bb5fae' }}>
      <Container fluid>
        <BootstrapNavbar.Brand as={Link} to="/" className="fw-bold">
          <span style={{ color: '#f80606' }}>Axis</span>
          <span style={{ color: '#f80606' }}> Employee</span>
          <span style={{ color: '#f80606' }}> Management</span>
        </BootstrapNavbar.Brand>
        <BootstrapNavbar.Toggle aria-controls="basic-navbar-nav" />
        <BootstrapNavbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/">Dashboard</Nav.Link>
            {user && (
              <Nav.Link as={Link} to="/employees">Employees</Nav.Link>
            )}
          </Nav>
          <Nav>
            {user ? (
              <>
                <span className="navbar-text me-3" style={{ color: '#FFD166' }}>
                  Welcome, {user.username}{user.role ? ` (${user.role})` : ''}!
                </span>
                <Button variant="outline-light" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button 
                  variant="outline-light" 
                  as={Link} 
                  to="/login" 
                  className="me-2"
                  style={{ borderColor: '#FF6B6B', color: '#FF6B6B' }}
                >
                  Login
                </Button>
                <Button 
                  variant="warning" 
                  as={Link} 
                  to="/register"
                  style={{ backgroundColor: '#4ECDC4', borderColor: '#4ECDC4' }}
                >
                  Register
                </Button>
              </>
            )}
          </Nav>
        </BootstrapNavbar.Collapse>
      </Container>
    </BootstrapNavbar>
  );
};

export default Navbar;
