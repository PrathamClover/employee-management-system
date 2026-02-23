import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { 
  Form, 
  Container, 
  Card, 
  Row, 
  Col, 
  Alert
} from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import "react-datepicker/dist/react-datepicker.css";
import { useAuth } from '../context/AuthContext';
import EmployeeFormHeader from '../components/employeeForm/EmployeeFormHeader';
import EmployeeFormLeftColumn from '../components/employeeForm/EmployeeFormLeftColumn';
import EmployeeFormRightColumn from '../components/employeeForm/EmployeeFormRightColumn';
import EmployeeFormActions from '../components/employeeForm/EmployeeFormActions';

const EmployeeForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [employeeData, setEmployeeData] = useState(null);
  const [customHobbyInput, setCustomHobbyInput] = useState('');
  const [showCustomHobbyInput, setShowCustomHobbyInput] = useState(false);
  const [initialValues, setInitialValues] = useState({
    firstName: '',
    lastName: '',
    birthdate: null,
    gender: '',
    hobbies: [],
    addr1: '',
    addr2: '',
    city: '',
    state: '',
    pin: '',
    pan: '',
    profilePic: null,
    addressProof: null,
    addressProofType: ''
  });

  const hobbiesOptions = ['Reading', 'Sports', 'Music', 'Traveling', 'Cooking', 'Gaming', 'Photography', 'Gardening', 'Dancing', 'Painting'];

  // Calculate min date (18 years ago) and max date (100 years ago)
  const calculateMinDate = () => {
    const date = new Date();
    date.setFullYear(date.getFullYear() - 18);
    return date;
  };

  const calculateMaxDate = () => {
    const date = new Date();
    date.setFullYear(date.getFullYear() - 100);
    return date;
  };

  const validationSchema = Yup.object({
    firstName: Yup.string()
      .min(2, 'First name must be at least 2 characters')
      .max(20, 'First name must not exceed 20 characters')
      .required('First name is required')
      .matches(/^[a-zA-Z\s]*$/, 'First name can only contain letters'),
    lastName: Yup.string()
      .min(1, 'Last name is required')
      .max(20, 'Last name must not exceed 20 characters')
      .required('Last name is required')
      .matches(/^[a-zA-Z\s]*$/, 'Last name can only contain letters'),
    birthdate: Yup.date()
      .required('Birthdate is required')
      .max(calculateMinDate(), 'Employee must be at least 18 years old')
      .min(calculateMaxDate(), 'Employee age cannot exceed 100 years'),
    gender: Yup.string()
      .oneOf(['MALE', 'FEMALE', 'OTHER'], 'Invalid gender')
      .required('Gender is required'),
    addr1: Yup.string()
      .required('Address line 1 is required')
      .max(100, 'Address must not exceed 100 characters'),
    city: Yup.string()
      .required('City is required')
      .max(50, 'City must not exceed 50 characters'),
    state: Yup.string()
      .required('State is required')
      .max(50, 'State must not exceed 50 characters'),
    pin: Yup.string()
      .matches(/^[1-9][0-9]{5}$/, 'PIN must be 6 digits')
      .required('PIN is required'),
    pan: Yup.string()
      .matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format')
      .required('PAN is required'),
    addressProofType: Yup.string().nullable()
  });

  useEffect(() => {
    if (id) {
      setIsEditMode(true);
      fetchEmployee();
    }
  }, [id]);

  useEffect(() => {
    if (user && !isAdmin) {
      navigate('/employees');
    }
  }, [user, isAdmin, navigate]);

  const fetchEmployee = async () => {
    try {
      const response = await axios.get(`http://localhost:8080/api/employees/${id}`);
      const employee = response.data;
      setEmployeeData(employee);
      
      // Split employeeName into firstName and lastName
      const nameParts = employee.employeeName ? employee.employeeName.split(' ') : ['', ''];
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';
      
      setInitialValues({
        firstName: firstName,
        lastName: lastName,
        birthdate: new Date(employee.birthdate),
        gender: employee.gender,
        hobbies: employee.hobbies || [],
        addr1: employee.address?.addr1 || '',
        addr2: employee.address?.addr2 || '',
        city: employee.address?.city || '',
        state: employee.address?.state || '',
        pin: employee.address?.pin || '',
        pan: employee.pan,
        profilePic: null,
        addressProof: null,
        addressProofType: employee.addressProofType || ''
      });
    } catch (error) {
      setError('Failed to fetch employee data');
    }
  };

  const formik = useFormik({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      setLoading(true);
      setError('');

      const formData = new FormData();
      
      // Combine firstName and lastName into employeeName
      const fullName = `${values.firstName} ${values.lastName}`.trim();
      formData.append('employeeName', fullName);
      
      // Add other fields
      formData.append('birthdate', values.birthdate?.toISOString().split('T')[0]);
      formData.append('gender', values.gender);
      formData.append('addr1', values.addr1);
      formData.append('addr2', values.addr2 || '');
      formData.append('city', values.city);
      formData.append('state', values.state);
      formData.append('pin', values.pin);
      formData.append('pan', values.pan.toUpperCase());
      formData.append('addressProofType', values.addressProofType || '');
      
      // Add hobbies as array
      values.hobbies.forEach(hobby => {
        formData.append('hobbies', hobby);
      });

      // Add files if they exist
      if (values.profilePic) {
        formData.append('profilePic', values.profilePic);
      }
      
      if (values.addressProof) {
        formData.append('addressProof', values.addressProof);
      }

      try {
        if (isEditMode) {
          await axios.put(`http://localhost:8080/api/employees/${id}`, formData, {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          });
        } else {
          await axios.post('http://localhost:8080/api/employees', formData, {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          });
        }
        navigate('/employees');
      } catch (error) {
        if (error.response?.data) {
          setError(JSON.stringify(error.response.data));
        } else {
          setError('Failed to save employee');
        }
      } finally {
        setLoading(false);
      }
    }
  });

  const handleHobbyChange = (hobby) => {
    const currentHobbies = [...formik.values.hobbies];
    if (currentHobbies.includes(hobby)) {
      formik.setFieldValue('hobbies', currentHobbies.filter(h => h !== hobby));
    } else {
      formik.setFieldValue('hobbies', [...currentHobbies, hobby]);
    }
  };

  const addCustomHobby = () => {
    const customHobby = customHobbyInput.trim();
    if (customHobby && customHobby.length > 0) {
      // Check if hobby already exists
      if (!formik.values.hobbies.includes(customHobby)) {
        formik.setFieldValue('hobbies', [...formik.values.hobbies, customHobby]);
      }
      setCustomHobbyInput('');
      setShowCustomHobbyInput(false);
    }
  };

  const removeHobby = (hobby) => {
    formik.setFieldValue('hobbies', formik.values.hobbies.filter(h => h !== hobby));
  };

  // Function to handle PAN input with uppercase and max length
  const handlePanChange = (e) => {
    let value = e.target.value.toUpperCase();
    // Remove any non-alphanumeric characters
    value = value.replace(/[^A-Z0-9]/g, '');
    // Limit to 10 characters
    if (value.length <= 10) {
      formik.setFieldValue('pan', value);
    }
  };

  // Function to handle PIN input with numbers only and max length
  const handlePinChange = (e) => {
    let value = e.target.value;
    // Remove any non-digit characters
    value = value.replace(/\D/g, '');
    // Limit to 6 digits
    if (value.length <= 6) {
      formik.setFieldValue('pin', value);
    }
  };

  const getProfilePicUrl = () => {
    if (formik.values.profilePic) {
      return URL.createObjectURL(formik.values.profilePic);
    }
    if (employeeData?.profilePicPath) {
      return `http://localhost:8080/api/uploads/${employeeData.profilePicPath}`;
    }
    return 'https://via.placeholder.com/150';
  };

  const getDocumentName = () => {
    if (formik.values.addressProof) {
      return formik.values.addressProof.name;
    }
    if (employeeData?.addressProofPath) {
      return employeeData.addressProofPath.split('/').pop();
    }
    return null;
  };

  const getDocumentIcon = () => {
    const doc = getDocumentName();
    if (!doc) return '📄';
    const ext = doc.split('.').pop().toLowerCase();
    if (ext === 'pdf') return '📕 PDF';
    if (['jpg', 'jpeg', 'png'].includes(ext)) return `🖼️ ${ext.toUpperCase()}`;
    return '📄 Document';
  };

  // Calculate total name length
  const getTotalNameLength = () => {
    return formik.values.firstName.length + formik.values.lastName.length + 1;
  };

  return (
    <Container className="py-4">
      <style>
        {`
          .form-section {
            background: linear-gradient(135deg, #f6a5cb 0%, #764ba2 100%);
            color: white;
            border-radius: 15px 15px 0 0;
            padding: 20px;
          }
          
          .form-card {
            border: none;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
            overflow: hidden;
          }
          
          .form-input {
            border-radius: 8px;
            border: 2px solid #e0e0e0;
            padding: 12px 15px;
            transition: all 0.3s ease;
          }
          
          .form-input:focus {
            border-color: #667eea;
            box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
          }
          
          .form-input.is-invalid {
            border-color: #dc3545;
          }
          
          .form-input.is-valid {
            border-color: #28a745;
          }
          
          .form-label {
            font-weight: 600;
            color: #333;
            margin-bottom: 8px;
          }
          
          .form-icon {
            position: absolute;
            left: 15px;
            top: 50%;
            transform: translateY(-50%);
            color: #667eea;
            z-index: 4;
          }
          
          .input-with-icon {
            position: relative;
          }
          
          .input-with-icon .form-control {
            padding-left: 45px;
          }
          
          .hobby-badge {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            padding: 8px 15px;
            border-radius: 20px;
            font-weight: 500;
            margin: 5px;
            display: inline-flex;
            align-items: center;
            transition: all 0.3s ease;
          }
          
          .hobby-badge.custom {
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          }
          
          .hobby-badge:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
          }
          
          .hobby-badge.custom:hover {
            box-shadow: 0 5px 15px rgba(245, 87, 108, 0.4);
          }
          
          .hobby-badge .remove-icon {
            margin-left: 8px;
            cursor: pointer;
            font-weight: bold;
            opacity: 0.8;
          }
          
          .hobby-badge .remove-icon:hover {
            opacity: 1;
          }
          
          .file-upload-box {
            border: 2px dashed #667eea;
            border-radius: 10px;
            padding: 20px;
            text-align: center;
            background: rgba(102, 126, 234, 0.05);
            cursor: pointer;
            transition: all 0.3s ease;
          }
          
          .file-upload-box:hover {
            background: rgba(102, 126, 234, 0.1);
            border-color: #764ba2;
          }
          
          .profile-pic-container {
            position: relative;
            width: 150px;
            height: 150px;
            margin: 0 auto 20px;
          }
          
          .profile-pic {
            width: 100%;
            height: 100%;
            object-fit: cover;
            border: 4px solid white;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
            transition: all 0.3s ease;
          }
          
          .profile-pic:hover {
            transform: scale(1.05);
          }
          
          .document-preview {
            background: white;
            border-radius: 10px;
            padding: 15px;
            box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);
            margin-top: 10px;
          }
          
          .char-counter {
            font-size: 0.85rem;
            color: #666;
            text-align: right;
            margin-top: 5px;
          }
          
          .char-counter.warning {
            color: #ff9800;
          }
          
          .char-counter.error {
            color: #f44336;
          }
          
          .form-group-enhanced {
            margin-bottom: 25px;
          }
          
          .gender-radio-group .form-check {
            display: inline-flex;
            align-items: center;
            margin-right: 20px;
          }
          
          .gender-radio-group .form-check-input {
            width: 20px;
            height: 20px;
            margin-right: 8px;
          }
          
          .gender-radio-group .form-check-label {
            font-size: 16px;
            color: #333;
          }
          
          .submit-btn {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border: none;
            padding: 12px 30px;
            font-weight: 600;
            border-radius: 25px;
            transition: all 0.3s ease;
          }
          
          .submit-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 7px 20px rgba(102, 126, 234, 0.4);
          }
          
          .submit-btn:disabled {
            opacity: 0.7;
            transform: none;
            box-shadow: none;
          }
          
          .cancel-btn {
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
            border: none;
            padding: 12px 30px;
            font-weight: 600;
            border-radius: 25px;
            transition: all 0.3s ease;
          }
          
          .cancel-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 7px 20px rgba(245, 87, 108, 0.4);
          }
          
          .datepicker-wrapper .react-datepicker__input-container input {
            width: 100%;
            padding: 12px 15px 12px 45px;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            transition: all 0.3s ease;
          }
          
          .datepicker-wrapper .react-datepicker__input-container input:focus {
            border-color: #667eea;
            box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
          }
          
          .add-custom-hobby-btn {
            background: transparent;
            border: 2px dashed #667eea;
            color: #667eea;
            padding: 10px 15px;
            border-radius: 20px;
            font-weight: 500;
            margin: 5px;
            display: inline-flex;
            align-items: center;
            transition: all 0.3s ease;
          }
          
          .add-custom-hobby-btn:hover {
            background: rgba(102, 126, 234, 0.1);
            transform: translateY(-2px);
          }
        `}
      </style>
      
      <Card className="form-card">
        <EmployeeFormHeader isEditMode={isEditMode} />
        <Card.Body className="p-4">
          {error && <Alert variant="danger" className="border-0 shadow-sm">{error}</Alert>}
          
          <Form onSubmit={formik.handleSubmit}>
            <Row>
              <Col md={6}>
                <EmployeeFormLeftColumn
                  formik={formik}
                  hobbiesOptions={hobbiesOptions}
                  handleHobbyChange={handleHobbyChange}
                  removeHobby={removeHobby}
                  addCustomHobby={addCustomHobby}
                  customHobbyInput={customHobbyInput}
                  onCustomHobbyChange={(e) => setCustomHobbyInput(e.target.value)}
                  showCustomHobbyInput={showCustomHobbyInput}
                  onShowCustomHobbyInput={() => setShowCustomHobbyInput(true)}
                  onHideCustomHobbyInput={() => {
                    setShowCustomHobbyInput(false);
                    setCustomHobbyInput('');
                  }}
                  handlePanChange={handlePanChange}
                  calculateMinDate={calculateMinDate}
                  calculateMaxDate={calculateMaxDate}
                />
              </Col>

              <Col md={6}>
                <EmployeeFormRightColumn
                  formik={formik}
                  handlePinChange={handlePinChange}
                  getProfilePicUrl={getProfilePicUrl}
                  getDocumentName={getDocumentName}
                  getDocumentIcon={getDocumentIcon}
                  isEditMode={isEditMode}
                  employeeData={employeeData}
                />
              </Col>
            </Row>

            <EmployeeFormActions
              loading={loading}
              isEditMode={isEditMode}
              isValid={formik.isValid}
              onCancel={() => navigate('/employees')}
            />
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default EmployeeForm;




