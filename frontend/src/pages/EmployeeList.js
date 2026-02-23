import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Alert, 
  Spinner,
  Pagination
} from 'react-bootstrap';
import axios from 'axios';
import { 
  FaFileAlt
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import EmployeeListHeader from '../components/employeeList/EmployeeListHeader';
import EmployeeTable from '../components/employeeList/EmployeeTable';
import EmployeePagination from '../components/employeeList/EmployeePagination';
import DeleteEmployeeModal from '../components/employeeList/DeleteEmployeeModal';
import ImagePreviewModal from '../components/employeeList/ImagePreviewModal';
import SendEmailModal from '../components/employeeList/SendEmailModal';

const EmployeeList = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const canSendEmail = user?.role === 'MANAGER' || user?.role === 'ADMIN';
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailForm, setEmailForm] = useState({ to: '', subject: '', body: '' });
  const [emailStatus, setEmailStatus] = useState(null);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const employeesPerPage = 5;

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/employees');
      setEmployees(response.data);
      setLoading(false);
    } catch (error) {
      setError('Failed to fetch employees');
      setLoading(false);
    }
  };

  // Filter and sort employees
  const getFilteredAndSortedEmployees = () => {
    let filtered = employees.filter(employee => 
      employee.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.pan.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.address?.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.gender.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (sortConfig.key) {
      filtered.sort((a, b) => {
        let aValue, bValue;
        
        switch(sortConfig.key) {
          case 'name':
            aValue = a.employeeName.toLowerCase();
            bValue = b.employeeName.toLowerCase();
            break;
          case 'age':
            aValue = new Date().getFullYear() - new Date(a.birthdate).getFullYear();
            bValue = new Date().getFullYear() - new Date(b.birthdate).getFullYear();
            break;
          case 'gender':
            aValue = a.gender;
            bValue = b.gender;
            break;
          default:
            aValue = a[sortConfig.key];
            bValue = b[sortConfig.key];
        }

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  };

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleDeleteClick = (employee) => {
    setSelectedEmployee(employee);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await axios.delete(`http://localhost:8080/api/employees/${selectedEmployee.id}`);
      setShowDeleteModal(false);
      fetchEmployees();
    } catch (error) {
      setError('Failed to delete employee');
    }
  };

  const getProfilePicUrl = (profilePicPath) => {
    if (!profilePicPath) return 'https://via.placeholder.com/100/667eea/ffffff?text=EMP';
    return `http://localhost:8080/api/uploads/${profilePicPath}`;
  };

  const handleImageClick = (profilePicPath) => {
    if (profilePicPath) {
      setSelectedImage(`http://localhost:8080/api/uploads/${profilePicPath}`);
      setShowImageModal(true);
    }
  };

  const getDocumentIcon = (filePath) => {
    if (!filePath) return <FaFileAlt size={20} className="text-muted" />;
    const ext = filePath.split('.').pop().toLowerCase();
    if (ext === 'pdf') return <FaFileAlt size={20} className="text-danger" />;
    if (['jpg', 'jpeg', 'png'].includes(ext)) return <FaFileAlt size={20} className="text-primary" />;
    return <FaFileAlt size={20} className="text-secondary" />;
  };

  const getDocumentName = (filePath) => {
    if (!filePath) return 'No document';
    return filePath.split('/').pop();
  };

  const handleEmailChange = (e) => {
    const { name, value } = e.target;
    setEmailForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEmailSubmit = async (e) => {
    if (e) e.preventDefault();
    setIsSendingEmail(true);
    setEmailStatus(null);
    try {
      const recipients = emailForm.to
        .split(',')
        .map((item) => item.trim())
        .filter((item) => item.length > 0);

      if (recipients.length === 0) {
        setEmailStatus({ type: 'error', message: 'Please enter at least one valid email.' });
        return;
      }

      const response = await axios.post('http://localhost:8080/api/email/send', {
        to: recipients,
        subject: emailForm.subject.trim(),
        body: emailForm.body.trim()
      });
      const result = response.data || {};
      if (result.failed && result.failed > 0) {
        setEmailStatus({
          type: 'error',
          message: `Sent to ${result.sent || 0} recipient(s), failed for ${result.failed}.`
        });
      } else {
        setEmailStatus({ type: 'success', message: 'Email sent successfully.' });
      }
      setEmailForm({ to: '', subject: '', body: '' });
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Failed to send email.';
      setEmailStatus({ type: 'error', message: msg });
    } finally {
      setIsSendingEmail(false);
    }
  };

  const handleOpenEmailModal = () => {
    setEmailStatus(null);
    setShowEmailModal(true);
  };

  // Calculate pagination
  const filteredEmployees = getFilteredAndSortedEmployees();
  const indexOfLastEmployee = currentPage * employeesPerPage;
  const indexOfFirstEmployee = indexOfLastEmployee - employeesPerPage;
  const currentEmployees = filteredEmployees.slice(indexOfFirstEmployee, indexOfLastEmployee);
  const totalPages = Math.ceil(filteredEmployees.length / employeesPerPage);
  const tableColumnCount = isAdmin ? 9 : 8;

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const getPaginationItems = () => {
    const items = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    if (startPage > 1) {
      items.push(
        <Pagination.Item key={1} onClick={() => handlePageChange(1)}>
          1
        </Pagination.Item>
      );
      if (startPage > 2) {
        items.push(<Pagination.Ellipsis key="ellipsis-start" />);
      }
    }

    for (let number = startPage; number <= endPage; number++) {
      items.push(
        <Pagination.Item
          key={number}
          active={number === currentPage}
          onClick={() => handlePageChange(number)}
        >
          {number}
        </Pagination.Item>
      );
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        items.push(<Pagination.Ellipsis key="ellipsis-end" />);
      }
      items.push(
        <Pagination.Item key={totalPages} onClick={() => handlePageChange(totalPages)}>
          {totalPages}
        </Pagination.Item>
      );
    }

    return items;
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3 text-muted">Loading employees...</p>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <style>
        {`
          .employee-table {
            background: white;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          }
          
          .table-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
          }
          
          .table-header th {
            border: none;
            padding: 16px 12px;
            font-weight: 600;
            vertical-align: middle;
          }
          
          .table-body tr {
            transition: all 0.2s ease;
            border-bottom: 1px solid #f0f0f0;
          }
          
          .table-body tr:hover {
            background-color: #f8f9ff;
            transform: translateY(-1px);
            box-shadow: 0 2px 8px rgba(102, 126, 234, 0.1);
          }
          
          .table-body td {
            border: none;
            padding: 16px 12px;
            vertical-align: middle;
          }
          
          .profile-image {
            width: 50px;
            height: 50px;
            object-fit: cover;
            border: 3px solid white;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            transition: all 0.3s ease;
            cursor: pointer;
          }
          
          .profile-image:hover {
            transform: scale(1.1);
            box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
          }
          
          .employee-name {
            font-weight: 600;
            color: #2d3748;
            font-size: 1rem;
          }
          
          .employee-details {
            font-size: 0.85rem;
            color: #718096;
          }
          
          .badge-custom {
            padding: 6px 12px;
            font-weight: 500;
            border-radius: 20px;
            font-size: 0.85rem;
          }
          
          .badge-male {
            background: linear-gradient(135deg, #4ECDC4 0%, #44A08D 100%);
            color: white;
          }
          
          .badge-female {
            background: linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%);
            color: white;
          }
          
          .badge-other {
            background: linear-gradient(135deg, #FFD166 0%, #FFC145 100%);
            color: #2d3748;
          }
          
          .hobby-badge {
            background: rgba(102, 126, 234, 0.1);
            color: #667eea;
            border: 1px solid rgba(102, 126, 234, 0.2);
            font-size: 0.8rem;
            padding: 3px 8px;
            margin: 2px;
            border-radius: 12px;
            display: inline-block;
          }
          
          .pan-number {
            font-family: 'Courier New', monospace;
            background: #f8f9fa;
            padding: 4px 8px;
            border-radius: 6px;
            font-weight: 600;
            color: #2d3748;
            border: 1px solid #e9ecef;
          }
          
          .address-text {
            max-width: 200px;
            font-size: 0.9rem;
            color: #4a5568;
            line-height: 1.4;
          }
          
          .document-link {
            text-decoration: none;
            transition: all 0.3s ease;
          }
          
          .document-link:hover {
            transform: translateY(-2px);
          }
          
          .action-buttons .btn {
            padding: 6px 12px;
            border-radius: 8px;
            font-size: 0.85rem;
            font-weight: 500;
            transition: all 0.3s ease;
          }
          
          .action-buttons .btn-outline-primary:hover {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-color: transparent;
            color: white;
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
          }
          
          .action-buttons .btn-outline-danger:hover {
            background: linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%);
            border-color: transparent;
            color: white;
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
          }
          
          .stats-card {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border-radius: 12px;
            padding: 20px;
            text-align: center;
            box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
          }
          
          .stats-number {
            font-size: 2.5rem;
            font-weight: 700;
            margin-bottom: 5px;
          }
          
          .stats-label {
            font-size: 0.9rem;
            opacity: 0.9;
          }
          
          .search-box {
            background: white;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
            padding: 8px;
            border: 2px solid #e2e8f0;
            transition: all 0.3s ease;
          }
          
          .search-box:focus-within {
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
          }
          
          .sort-icon {
            cursor: pointer;
            opacity: 0.6;
            transition: all 0.3s ease;
            margin-left: 5px;
          }
          
          .sort-icon:hover {
            opacity: 1;
            transform: scale(1.1);
          }
          
          .sort-icon.active {
            opacity: 1;
            color: white;
          }
          
          .pagination-custom .page-item .page-link {
            border: none;
            color: #667eea;
            border-radius: 8px;
            margin: 0 2px;
            transition: all 0.3s ease;
          }
          
          .pagination-custom .page-item.active .page-link {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
          }
          
          .pagination-custom .page-item .page-link:hover {
            background: rgba(102, 126, 234, 0.1);
            transform: translateY(-2px);
          }
        `}
      </style>

      <EmployeeListHeader
        employees={employees}
        filteredCount={filteredEmployees.length}
        searchTerm={searchTerm}
        onSearchChange={(e) => {
          setSearchTerm(e.target.value);
          setCurrentPage(1);
        }}
        onClearSearch={() => setSearchTerm('')}
        isAdmin={isAdmin}
        canSendEmail={canSendEmail}
        onOpenEmail={handleOpenEmailModal}
      />

      {error && <Alert variant="danger" className="border-0 shadow-sm">{error}</Alert>}

      <EmployeeTable
        currentEmployees={currentEmployees}
        sortConfig={sortConfig}
        requestSort={requestSort}
        getProfilePicUrl={getProfilePicUrl}
        handleImageClick={handleImageClick}
        getDocumentIcon={getDocumentIcon}
        getDocumentName={getDocumentName}
        handleDeleteClick={handleDeleteClick}
        isAdmin={isAdmin}
        tableColumnCount={tableColumnCount}
      />

      <EmployeePagination
        filteredCount={filteredEmployees.length}
        employeesPerPage={employeesPerPage}
        indexOfFirstEmployee={indexOfFirstEmployee}
        indexOfLastEmployee={indexOfLastEmployee}
        totalPages={totalPages}
        currentPage={currentPage}
        onPrev={() => currentPage > 1 && setCurrentPage(currentPage - 1)}
        onNext={() => currentPage < totalPages && setCurrentPage(currentPage + 1)}
        getPaginationItems={getPaginationItems}
      />

      {isAdmin && (
        <DeleteEmployeeModal
          show={showDeleteModal}
          onHide={() => setShowDeleteModal(false)}
          selectedEmployee={selectedEmployee}
          onConfirm={handleDeleteConfirm}
        />
      )}

      <ImagePreviewModal
        show={showImageModal}
        onHide={() => setShowImageModal(false)}
        selectedImage={selectedImage}
      />

      <SendEmailModal
        show={showEmailModal}
        onHide={() => setShowEmailModal(false)}
        onSubmit={handleEmailSubmit}
        formData={emailForm}
        onChange={handleEmailChange}
        isSending={isSendingEmail}
        status={emailStatus}
      />
    </Container>
  );
};

export default EmployeeList;
