import React from 'react';
import { Modal, Button, Form, Alert, Spinner } from 'react-bootstrap';

const SendEmailModal = ({
  show,
  onHide,
  onSubmit,
  formData,
  onChange,
  isSending,
  status
}) => {
  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton className="border-0">
        <Modal.Title>Send Email</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {status?.type && (
          <Alert variant={status.type === 'success' ? 'success' : 'danger'}>
            {status.message}
          </Alert>
        )}

        <Form onSubmit={onSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>To</Form.Label>
            <Form.Control
              type="text"
              name="to"
              value={formData.to}
              onChange={onChange}
              placeholder="recipient1@example.com, recipient2@example.com"
              required
            />
            <Form.Text className="text-muted">
              Separate multiple emails with commas.
            </Form.Text>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Subject</Form.Label>
            <Form.Control
              type="text"
              name="subject"
              value={formData.subject}
              onChange={onChange}
              placeholder="Subject"
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Message</Form.Label>
            <Form.Control
              as="textarea"
              rows={5}
              name="body"
              value={formData.body}
              onChange={onChange}
              placeholder="Write your message..."
              required
            />
          </Form.Group>
        </Form>
      </Modal.Body>
      <Modal.Footer className="border-0">
        <Button variant="light" onClick={onHide} disabled={isSending}>
          Cancel
        </Button>
        <Button variant="primary" onClick={onSubmit} disabled={isSending}>
          {isSending ? (
            <>
              <Spinner animation="border" size="sm" className="me-2" />
              Sending...
            </>
          ) : (
            'Send'
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default SendEmailModal;
