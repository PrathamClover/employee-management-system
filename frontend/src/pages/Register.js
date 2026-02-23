import React, { useState } from 'react';
import { Form, Button, Card, Container, Alert } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    employeeName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  // Email validation for both Gmail and organization emails
  const validateEmail = (email) => {
    if (!email) {
      return 'Email is required';
    }

    // Remove any whitespace
    const trimmedEmail = email.trim();
    
    // Enhanced email validation regex
    // Accepts BOTH:
    // - Gmail (gmail.com, googlemail.com)
    // - Organization emails with any valid domain
    const emailRegex = /^[a-zA-Z0-9._%+-]+@(gmail\.com|googlemail\.com|[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})$/;
    
    if (!emailRegex.test(trimmedEmail)) {
      return 'Please enter a valid email address. Accepted: Gmail (@gmail.com) or organization emails (e.g., name@company.com)';
    }

    // Additional validation for specific cases
    if (trimmedEmail.includes('..')) {
      return 'Email cannot contain consecutive dots';
    }

    if (trimmedEmail.startsWith('.') || trimmedEmail.endsWith('.')) {
      return 'Email cannot start or end with a dot';
    }

    const atCount = (trimmedEmail.match(/@/g) || []).length;
    if (atCount !== 1) {
      return 'Email must contain exactly one @ symbol';
    }

    // Validate domain length
    const domainPart = trimmedEmail.split('@')[1];
    if (domainPart.length < 4) {
      return 'Invalid domain name';
    }

    // Validate TLD (top-level domain)
    const tld = domainPart.split('.').pop();
    if (tld.length < 2) {
      return 'Invalid top-level domain';
    }

    return '';
  };

  // Password validation
  const validatePassword = (password) => {
    const errors = [];
    
    if (password.length < 6) {
      errors.push('Password must be at least 6 characters');
    }
    
    if (!/(?=.*[A-Z])/.test(password)) {
      errors.push('At least 1 uppercase letter');
    }
    
    if (!/(?=.*[a-z])/.test(password)) {
      errors.push('At least 1 lowercase letter');
    }
    
    if (!/(?=.*\d)/.test(password)) {
      errors.push('At least 1 number');
    }
    
    if (!/(?=.*[@$!%*?&])/.test(password)) {
      errors.push('At least 1 special character (@$!%*?&)');
    }
    
    return errors.length > 0 ? errors.join(', ') : '';
  };

  // Function to generate username from employee name
  const generateUsername = (fullName) => {
    if (!fullName.trim()) return '';
    
    // Split the name into parts
    const nameParts = fullName.trim().toLowerCase().split(/\s+/);
    
    if (nameParts.length === 1) {
      // If only first name, use it as is
      return nameParts[0];
    } else {
      // Combine first name and last name
      // e.g., "John Doe" becomes "john.doe"
      // e.g., "John Michael Doe" becomes "john.doe"
      const firstName = nameParts[0];
      const lastName = nameParts[nameParts.length - 1];
      return `${firstName}.${lastName}`;
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    
    if (name === 'email' && value) {
      const emailError = validateEmail(value);
      setValidationErrors(prev => ({
        ...prev,
        email: emailError
      }));
    }
    
    if (name === 'password' && value) {
      const passwordError = validatePassword(value);
      setValidationErrors(prev => ({
        ...prev,
        password: passwordError
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Clear previous errors
    setError('');
    setValidationErrors({ email: '', password: '' });
    
    // Validate employee name
    if (!formData.employeeName.trim()) {
      setError('Employee name is required');
      return;
    }

    // Validate email
    const emailError = validateEmail(formData.email);
    if (emailError) {
      setValidationErrors(prev => ({ ...prev, email: emailError }));
      return;
    }
    
    // Validate password
    const passwordError = validatePassword(formData.password);
    if (passwordError) {
      setValidationErrors(prev => ({ ...prev, password: passwordError }));
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    // Generate username if not already generated
    if (!formData.username) {
      const generatedUsername = generateUsername(formData.employeeName);
      setFormData(prev => ({ ...prev, username: generatedUsername }));
      
      // Use the generated username for registration
      const registrationData = {
        ...formData,
        username: generatedUsername
      };
      
      setLoading(true);
      const result = await register(
        registrationData.username, 
        registrationData.email, 
        registrationData.password,
        registrationData.employeeName
      );
      
      if (result.success) {
        navigate('/login');
      } else {
        setError(result.error);
      }
    } else {
      setLoading(true);
      const result = await register(
        formData.username, 
        formData.email, 
        formData.password,
        formData.employeeName
      );
      
      if (result.success) {
        navigate('/login');
      } else {
        setError(result.error);
      }
    }
    
    setLoading(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'employeeName') {
      // When employee name changes, auto-generate username
      const newUsername = generateUsername(value);
      
      setFormData({
        ...formData,
        employeeName: value,
        username: newUsername
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
    
    // Clear validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    
    // Clear general error
    if (error) {
      setError('');
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
      <Card style={{ width: '400px', borderColor: '#1E3A8A' }}>
        <Card.Header style={{ backgroundColor: '#1E3A8A', color: 'white', textAlign: 'center' }}>
          <h4>Register for Axis Employee Manager</h4>
        </Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Employee Full Name *</Form.Label>
              <Form.Control
                type="text"
                name="employeeName"
                value={formData.employeeName}
                onChange={handleChange}
                required
                minLength={3}
                placeholder="Enter your full name (e.g., John Doe)"
                isInvalid={!!error && error.includes('Employee name')}
              />
              <Form.Control.Feedback type="invalid">
                {error.includes('Employee name') ? error : ''}
              </Form.Control.Feedback>
              <Form.Text muted>Enter your first and last name</Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Username (Auto-generated)</Form.Label>
              <Form.Control
                type="text"
                name="username"
                value={formData.username}
                readOnly
                className="bg-light"
                placeholder="Will be auto-generated from your name"
              />
              <Form.Text muted>Format: firstname.lastname (automatically generated)</Form.Text>
              <div className="small text-muted mt-1">
                Example: "John Doe" → "john.doe"
              </div>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Email *</Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                required
                placeholder="Enter your email address"
                isInvalid={!!validationErrors.email}
              />
              <Form.Control.Feedback type="invalid">
                {validationErrors.email}
              </Form.Control.Feedback>
              <Form.Text muted>Accepted: Gmail (@gmail.com) or organization emails</Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Password *</Form.Label>
              <Form.Control
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                onBlur={handleBlur}
                required
                placeholder="Create a strong password"
                isInvalid={!!validationErrors.password}
              />
              <Form.Control.Feedback type="invalid">
                {validationErrors.password}
              </Form.Control.Feedback>
              <Form.Text muted>
                <strong>Password Requirements:</strong>
                <ul className="small mb-1" style={{ paddingLeft: '20px' }}>
                  <li>At least 6 characters</li>
                  <li>1 uppercase letter (A-Z)</li>
                  <li>1 lowercase letter (a-z)</li>
                  <li>1 number (0-9)</li>
                  <li>1 special character (@$!%*?&)</li>
                </ul>
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Confirm Password *</Form.Label>
              <Form.Control
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                placeholder="Re-enter your password"
                isInvalid={!!error && error.includes('Passwords do not match')}
              />
              <Form.Control.Feedback type="invalid">
                {error.includes('Passwords do not match') ? error : ''}
              </Form.Control.Feedback>
            </Form.Group>

            <Button 
              variant="primary" 
              type="submit" 
              disabled={loading || !!validationErrors.email || !!validationErrors.password || !formData.employeeName}
              className="w-100"
              style={{ backgroundColor: '#4ECDC4', borderColor: '#4ECDC4' }}
            >
              {loading ? 'Registering...' : 'Register'}
            </Button>
          </Form>

          <div className="text-center mt-3">
            <p className="mb-1">
              Already have an account?{' '}
              <Link to="/login" style={{ color: '#FF6B6B' }}>
                Login here
              </Link>
            </p>
            <p className="small text-muted mt-2">
              Your username will be automatically generated from your full name in the format: firstname.lastname
            </p>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Register;