import React from 'react';
import { Form, Row, Col, InputGroup, Image } from 'react-bootstrap';
import { 
  FaAddressCard, 
  FaFileAlt, 
  FaImage 
} from 'react-icons/fa';

const EmployeeFormRightColumn = ({
  formik,
  handlePinChange,
  getProfilePicUrl,
  getDocumentName,
  getDocumentIcon,
  isEditMode,
  employeeData
}) => {
  return (
    <>
      <div className="d-flex align-items-center mb-4">
        <div className="rounded-circle bg-gradient p-3 me-3" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
          <FaAddressCard size={24} color="white" />
        </div>
        <h5 className="mb-0">Address Details</h5>
      </div>

      <Form.Group className="form-group-enhanced">
        <Form.Label>Address Line 1 *</Form.Label>
        <Form.Control
          type="text"
          name="addr1"
          value={formik.values.addr1}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          isInvalid={formik.touched.addr1 && formik.errors.addr1}
          isValid={formik.touched.addr1 && !formik.errors.addr1}
          className="form-input"
          placeholder="Street address, P.O. box"
        />
        <Form.Control.Feedback type="invalid">
          {formik.errors.addr1}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="form-group-enhanced">
        <Form.Label>Address Line 2</Form.Label>
        <Form.Control
          type="text"
          name="addr2"
          value={formik.values.addr2}
          onChange={formik.handleChange}
          className="form-input"
          placeholder="Apartment, suite, unit, building, floor, etc."
        />
      </Form.Group>

      <Row>
        <Col md={6}>
          <Form.Group className="form-group-enhanced">
            <Form.Label>City *</Form.Label>
            <Form.Control
              type="text"
              name="city"
              value={formik.values.city}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              isInvalid={formik.touched.city && formik.errors.city}
              isValid={formik.touched.city && !formik.errors.city}
              className="form-input"
              placeholder="Enter city"
            />
            <Form.Control.Feedback type="invalid">
              {formik.errors.city}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="form-group-enhanced">
            <Form.Label>State *</Form.Label>
            <Form.Control
              type="text"
              name="state"
              value={formik.values.state}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              isInvalid={formik.touched.state && formik.errors.state}
              isValid={formik.touched.state && !formik.errors.state}
              className="form-input"
              placeholder="Enter state"
            />
            <Form.Control.Feedback type="invalid">
              {formik.errors.state}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Form.Group className="form-group-enhanced">
        <Form.Label>PIN Code *</Form.Label>
        <InputGroup>
          <InputGroup.Text style={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            border: '2px solid #667eea',
            borderRight: 'none'
          }}>
            PIN
          </InputGroup.Text>
          <Form.Control
            type="text"
            name="pin"
            value={formik.values.pin}
            onChange={handlePinChange}
            onBlur={formik.handleBlur}
            isInvalid={formik.touched.pin && formik.errors.pin}
            isValid={formik.touched.pin && !formik.errors.pin}
            className="form-input"
            placeholder="6-digit code"
            maxLength="6"
            style={{ 
              borderLeft: 'none',
              borderTopLeftRadius: '0',
              borderBottomLeftRadius: '0'
            }}
          />
        </InputGroup>
        <Form.Control.Feedback type="invalid">
          {formik.errors.pin}
        </Form.Control.Feedback>
        <div className="char-counter">
          {formik.values.pin.length}/6
        </div>
      </Form.Group>

      <Form.Group className="form-group-enhanced">
        <Form.Label>Profile Picture</Form.Label>
        <div 
          className="file-upload-box"
          onClick={() => document.getElementById('profilePicInput').click()}
        >
          <div className="profile-pic-container">
            <Image 
              src={getProfilePicUrl()} 
              roundedCircle 
              className="profile-pic"
              alt="Profile Preview"
            />
            <div className="position-absolute bottom-0 end-0 bg-primary rounded-circle p-2">
              <FaImage color="white" size={16} />
            </div>
          </div>
          <p className="mb-2">
            <FaImage className="me-2" />
            Click to upload profile picture
          </p>
          <small className="text-muted">JPG, PNG up to 5MB</small>
          <Form.Control
            id="profilePicInput"
            type="file"
            name="profilePic"
            accept="image/jpeg,image/png,image/jpg"
            onChange={(event) => {
              formik.setFieldValue('profilePic', event.currentTarget.files[0]);
            }}
            className="d-none"
          />
        </div>
        {isEditMode && employeeData?.profilePicPath && (
          <div className="text-muted small mt-2">
            Current: {employeeData.profilePicPath.split('/').pop()}
          </div>
        )}
      </Form.Group>

      <Row>
        <Col md={6}>
          <Form.Group className="form-group-enhanced">
            <Form.Label>Address Proof Type</Form.Label>
            <div className="input-with-icon">
              <FaFileAlt className="form-icon" />
              <Form.Select
                name="addressProofType"
                value={formik.values.addressProofType}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="form-input"
                style={{ paddingLeft: '45px' }}
              >
                <option value="">Select proof type</option>
                <option value="AADHAAR">Aadhaar Card</option>
                <option value="PASSPORT">Passport</option>
                <option value="DRIVING_LICENSE">Driving License</option>
                <option value="VOTER_ID">Voter ID</option>
              </Form.Select>
            </div>
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="form-group-enhanced">
            <Form.Label>Address Proof Document</Form.Label>
            <div 
              className="file-upload-box"
              onClick={() => document.getElementById('addressProofInput').click()}
            >
              <FaFileAlt size={40} className="mb-3 text-primary" />
              <p className="mb-2">Upload document</p>
              <small className="text-muted">PDF, JPG, PNG up to 10MB</small>
              <Form.Control
                id="addressProofInput"
                type="file"
                name="addressProof"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={(event) => {
                  formik.setFieldValue('addressProof', event.currentTarget.files[0]);
                }}
                className="d-none"
              />
            </div>
            {getDocumentName() && (
              <div className="document-preview mt-3">
                <strong>{getDocumentIcon()}</strong>
                <br />
                <small>{getDocumentName()}</small>
              </div>
            )}
            {isEditMode && employeeData?.addressProofPath && (
              <div className="text-muted small mt-2">
                Current: {employeeData.addressProofPath.split('/').pop()}
              </div>
            )}
          </Form.Group>
        </Col>
      </Row>
    </>
  );
};

export default EmployeeFormRightColumn;
