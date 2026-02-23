import React from 'react';
import { Modal, Button, Image } from 'react-bootstrap';
import { FaUser, FaEye } from 'react-icons/fa';

const ImagePreviewModal = ({ show, onHide, selectedImage }) => {
  return (
    <Modal 
      show={show} 
      onHide={onHide}
      centered
      size="lg"
    >
      <Modal.Header closeButton className="border-0">
        <Modal.Title>
          <FaUser className="me-2" />
          Profile Picture
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="text-center py-5">
        <div className="profile-image-large mb-4 mx-auto" style={{ width: '250px', height: '250px' }}>
          <Image 
            src={selectedImage} 
            roundedCircle 
            fluid
            style={{ 
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              border: '5px solid white',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)'
            }}
            alt="Profile Preview"
          />
        </div>
        <div className="mt-4">
          <Button 
            variant="secondary" 
            onClick={onHide}
            className="px-4"
          >
            Close
          </Button>
          <Button 
            variant="primary" 
            href={selectedImage}
            target="_blank"
            className="px-4 ms-2"
            style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none'
            }}
          >
            <FaEye className="me-2" />
            Open in New Tab
          </Button>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default ImagePreviewModal;
