import React from 'react';
import { Table, Card, Badge, Image, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { 
  FaUser, 
  FaCalendarAlt, 
  FaMapMarkerAlt, 
  FaEdit, 
  FaTrash, 
  FaSort
} from 'react-icons/fa';

const EmployeeTable = ({
  currentEmployees,
  sortConfig,
  requestSort,
  getProfilePicUrl,
  handleImageClick,
  getDocumentIcon,
  getDocumentName,
  handleDeleteClick,
  isAdmin,
  tableColumnCount
}) => {
  const maskPan = (pan) => {
    if (!pan) return '';
    const panString = String(pan);
    if (panString.length <= 4) {
      return '*'.repeat(panString.length);
    }
    const start = panString.slice(0, 2);
    const end = panString.slice(-2);
    return `${start}${'*'.repeat(panString.length - 4)}${end}`;
  };

  return (
    <Card className="employee-table border-0">
      <div className="table-responsive">
        <Table hover className="mb-0">
          <thead className="table-header">
            <tr>
              <th>
                <div className="d-flex align-items-center">
                  Photo
                </div>
              </th>
              <th>
                <div className="d-flex align-items-center" style={{ cursor: 'pointer' }} onClick={() => requestSort('name')}>
                  Employee Name
                  <FaSort className={`sort-icon ${sortConfig.key === 'name' ? 'active' : ''}`} />
                </div>
              </th>
              <th>
                <div className="d-flex align-items-center" style={{ cursor: 'pointer' }} onClick={() => requestSort('gender')}>
                  Gender
                  <FaSort className={`sort-icon ${sortConfig.key === 'gender' ? 'active' : ''}`} />
                </div>
              </th>
              <th>
                <div className="d-flex align-items-center" style={{ cursor: 'pointer' }} onClick={() => requestSort('age')}>
                  Age
                  <FaSort className={`sortIcon ${sortConfig.key === 'age' ? 'active' : ''}`} />
                </div>
              </th>
              <th>Hobbies</th>
              <th>PAN</th>
              <th>
                <div className="d-flex align-items-center">
                  <FaMapMarkerAlt className="me-2" />
                  Address
                </div>
              </th>
              <th>Document</th>
              {isAdmin && <th className="text-center">Actions</th>}
            </tr>
          </thead>
          <tbody className="table-body">
            {currentEmployees.length === 0 ? (
              <tr>
                <td colSpan={tableColumnCount} className="text-center py-5">
                  <div className="text-muted">
                    <FaUser size={48} className="mb-3" />
                    <h5>No employees found</h5>
                    <p>Try adjusting your search or add a new employee</p>
                  </div>
                </td>
              </tr>
            ) : (
              currentEmployees.map((employee) => {
                const age = new Date().getFullYear() - new Date(employee.birthdate).getFullYear();
                const fullAddress = `${employee.address?.addr1 || ''}${employee.address?.addr2 ? ', ' + employee.address.addr2 : ''}, ${employee.address?.city || ''}, ${employee.address?.state || ''} - ${employee.address?.pin || ''}`;
                
                return (
                  <tr key={employee.id}>
                    <td>
                      <Image 
                        src={getProfilePicUrl(employee.profilePicPath)} 
                        roundedCircle 
                        className="profile-image"
                        alt={employee.employeeName}
                        onClick={() => handleImageClick(employee.profilePicPath)}
                      />
                    </td>
                    <td>
                      <div className="employee-name">{employee.employeeName}</div>
                      <div className="employee-details">
                        <FaCalendarAlt className="me-1" />
                        {new Date(employee.birthdate).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </div>
                    </td>
                    <td>
                      <Badge className={`badge-custom ${
                        employee.gender === 'MALE' ? 'badge-male' :
                        employee.gender === 'FEMALE' ? 'badge-female' : 'badge-other'
                      }`}>
                        {employee.gender}
                      </Badge>
                    </td>
                    <td>
                      <div className="fw-semibold">{age} years</div>
                    </td>
                    <td>
                      <div style={{ maxWidth: '150px' }}>
                        {employee.hobbies && employee.hobbies.slice(0, 3).map((hobby, index) => (
                          <span key={index} className="hobby-badge">
                            {hobby}
                          </span>
                        ))}
                        {employee.hobbies && employee.hobbies.length > 3 && (
                          <Badge bg="light" text="dark" className="ms-1">
                            +{employee.hobbies.length - 3}
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="pan-number">{maskPan(employee.pan)}</div>
                    </td>
                    <td>
                      <div className="address-text">
                        {fullAddress.length > 60 ? fullAddress.substring(0, 60) + '...' : fullAddress}
                      </div>
                    </td>
                    <td>
                      {employee.addressProofPath ? (
                        <a 
                          href={`http://localhost:8080/api/uploads/${employee.addressProofPath}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="document-link d-flex align-items-center"
                        >
                          {getDocumentIcon(employee.addressProofPath)}
                          <div className="ms-2">
                            <div className="small fw-semibold">{employee.addressProofType}</div>
                            <small className="text-muted">{getDocumentName(employee.addressProofPath)}</small>
                          </div>
                        </a>
                      ) : (
                        <span className="text-muted">No document</span>
                      )}
                    </td>
                    {isAdmin && (
                      <td className="action-buttons">
                        <div className="d-flex justify-content-center">
                          <Button
                            as={Link}
                            to={`/employees/edit/${employee.id}`}
                            variant="outline-primary"
                            size="sm"
                            className="me-2 d-flex align-items-center"
                          >
                            <FaEdit className="me-1" />
                            Edit
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            className="d-flex align-items-center"
                            onClick={() => handleDeleteClick(employee)}
                          >
                            <FaTrash className="me-1" />
                            Delete
                          </Button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </Table>
      </div>
    </Card>
  );
};

export default EmployeeTable;
