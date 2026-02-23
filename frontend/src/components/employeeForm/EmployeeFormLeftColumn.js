import React from 'react';
import { Form, FormCheck, Button } from 'react-bootstrap';
import DatePicker from 'react-datepicker';
import { 
  FaUser, 
  FaCalendarAlt, 
  FaIdCard, 
  FaPlus, 
  FaTimes 
} from 'react-icons/fa';

const EmployeeFormLeftColumn = ({
  formik,
  hobbiesOptions,
  handleHobbyChange,
  removeHobby,
  addCustomHobby,
  customHobbyInput,
  onCustomHobbyChange,
  showCustomHobbyInput,
  onShowCustomHobbyInput,
  onHideCustomHobbyInput,
  handlePanChange,
  calculateMinDate,
  calculateMaxDate
}) => {
  return (
    <>
      <Form.Group className="form-group-enhanced">
        <Form.Label className="d-flex justify-content-between">
          <span>First Name *</span>
          <span className={`char-counter ${formik.values.firstName.length >= 18 ? 'warning' : ''} ${formik.values.firstName.length === 20 ? 'error' : ''}`}>
            {formik.values.firstName.length}/20
          </span>
        </Form.Label>
        <div className="input-with-icon">
          <FaUser className="form-icon" />
          <Form.Control
            type="text"
            name="firstName"
            value={formik.values.firstName}
            onChange={(e) => {
              let value = e.target.value;
              value = value.replace(/[^a-zA-Z\s]/g, '');
              if (value.length <= 20) {
                formik.setFieldValue('firstName', value);
              }
            }}
            onBlur={formik.handleBlur}
            isInvalid={formik.touched.firstName && formik.errors.firstName}
            isValid={formik.touched.firstName && !formik.errors.firstName}
            className="form-input"
            placeholder="Enter first name"
          />
        </div>
        <Form.Control.Feedback type="invalid">
          {formik.errors.firstName}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="form-group-enhanced">
        <Form.Label className="d-flex justify-content-between">
          <span>Last Name *</span>
          <span className={`char-counter ${formik.values.lastName.length >= 18 ? 'warning' : ''} ${formik.values.lastName.length === 20 ? 'error' : ''}`}>
            {formik.values.lastName.length}/20
          </span>
        </Form.Label>
        <div className="input-with-icon">
          <FaUser className="form-icon" />
          <Form.Control
            type="text"
            name="lastName"
            value={formik.values.lastName}
            onChange={(e) => {
              let value = e.target.value;
              value = value.replace(/[^a-zA-Z\s]/g, '');
              if (value.length <= 20) {
                formik.setFieldValue('lastName', value);
              }
            }}
            onBlur={formik.handleBlur}
            isInvalid={formik.touched.lastName && formik.errors.lastName}
            isValid={formik.touched.lastName && !formik.errors.lastName}
            className="form-input"
            placeholder="Enter last name"
          />
        </div>
        <Form.Control.Feedback type="invalid">
          {formik.errors.lastName}
        </Form.Control.Feedback>
      </Form.Group>

      <div className="mb-3">
        <small className="text-muted">
          Full Name: <strong>{`${formik.values.firstName} ${formik.values.lastName}`.trim()}</strong>
        </small>
      </div>

      <Form.Group className="form-group-enhanced datepicker-wrapper">
        <Form.Label>Birthdate *</Form.Label>
        <div className="input-with-icon">
          <FaCalendarAlt className="form-icon" />
          <DatePicker
            selected={formik.values.birthdate}
            onChange={(date) => formik.setFieldValue('birthdate', date)}
            onBlur={formik.handleBlur}
            dateFormat="dd/MM/yyyy"
            className="form-control"
            minDate={calculateMaxDate()}
            maxDate={calculateMinDate()}
            showYearDropdown
            scrollableYearDropdown
            yearDropdownItemNumber={82}
            placeholderText="DD/MM/YYYY (Must be 18+ years)"
            wrapperClassName="w-100"
          />
        </div>
        {formik.touched.birthdate && formik.errors.birthdate && (
          <div className="text-danger small mt-1">{formik.errors.birthdate}</div>
        )}
        <div className="text-muted small mt-1">
          Employee must be between 18 and 100 years old
        </div>
      </Form.Group>

      <Form.Group className="form-group-enhanced">
        <Form.Label>Gender *</Form.Label>
        <div className="gender-radio-group">
          <FormCheck
            type="radio"
            id="gender-male"
            label="Male"
            name="gender"
            value="MALE"
            checked={formik.values.gender === 'MALE'}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className="me-3"
          />
          <FormCheck
            type="radio"
            id="gender-female"
            label="Female"
            name="gender"
            value="FEMALE"
            checked={formik.values.gender === 'FEMALE'}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className="me-3"
          />
          <FormCheck
            type="radio"
            id="gender-other"
            label="Other"
            name="gender"
            value="OTHER"
            checked={formik.values.gender === 'OTHER'}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />
        </div>
        {formik.touched.gender && formik.errors.gender && (
          <div className="text-danger small mt-1">{formik.errors.gender}</div>
        )}
      </Form.Group>

      <Form.Group className="form-group-enhanced">
        <Form.Label>Hobbies</Form.Label>
        
        <div className="mb-3">
          {formik.values.hobbies.map((hobby, index) => (
            <span 
              key={index} 
              className={`hobby-badge ${!hobbiesOptions.includes(hobby) ? 'custom' : ''}`}
            >
              {hobby}
              <span 
                className="remove-icon"
                onClick={() => removeHobby(hobby)}
              >
                <FaTimes />
              </span>
            </span>
          ))}
          
          {!showCustomHobbyInput && (
            <button
              type="button"
              className="add-custom-hobby-btn"
              onClick={onShowCustomHobbyInput}
            >
              <FaPlus className="me-2" />
              Add Custom Hobby
            </button>
          )}
        </div>

        {showCustomHobbyInput && (
          <div className="mb-3 p-3 border rounded bg-light">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <small className="text-muted">Add Custom Hobby</small>
              <Button
                variant="link"
                size="sm"
                className="text-danger p-0"
                onClick={onHideCustomHobbyInput}
              >
                <FaTimes />
              </Button>
            </div>
            <div className="d-flex gap-2">
              <Form.Control
                type="text"
                value={customHobbyInput}
                onChange={onCustomHobbyChange}
                placeholder="Enter custom hobby"
                className="form-input"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomHobby();
                  }
                }}
              />
              <Button
                variant="primary"
                onClick={addCustomHobby}
                disabled={!customHobbyInput.trim()}
              >
                Add
              </Button>
            </div>
            <small className="text-muted mt-2 d-block">
              Press Enter or click Add to include custom hobby
            </small>
          </div>
        )}

        <div className="row">
          {hobbiesOptions.map(hobby => (
            <div key={hobby} className="col-6 mb-2">
              <FormCheck
                type="checkbox"
                id={`hobby-${hobby}`}
                label={hobby}
                checked={formik.values.hobbies.includes(hobby)}
                onChange={() => handleHobbyChange(hobby)}
              />
            </div>
          ))}
        </div>
      </Form.Group>

      <Form.Group className="form-group-enhanced">
        <Form.Label>PAN Number *</Form.Label>
        <div className="input-with-icon">
          <FaIdCard className="form-icon" />
          <Form.Control
            type="text"
            name="pan"
            value={formik.values.pan}
            onChange={handlePanChange}
            onBlur={formik.handleBlur}
            isInvalid={formik.touched.pan && formik.errors.pan}
            isValid={formik.touched.pan && !formik.errors.pan}
            className="form-input text-uppercase"
            placeholder="ABCDE1234F"
            maxLength="10"
          />
        </div>
        <Form.Control.Feedback type="invalid">
          {formik.errors.pan}
        </Form.Control.Feedback>
        <Form.Text className="text-muted small">
          Format: 5 letters, 4 numbers, 1 letter (e.g., ABCDE1234F)
        </Form.Text>
        <div className="char-counter">
          {formik.values.pan.length}/10
        </div>
      </Form.Group>
    </>
  );
};

export default EmployeeFormLeftColumn;
