package com.employeemanagement.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.Period;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.employeemanagement.dto.EmployeeDTO;
import com.employeemanagement.exception.ResourceNotFoundException;
import com.employeemanagement.model.Employee;
import com.employeemanagement.repository.EmployeeRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class EmployeeService {
    
    private static final Logger logger = LoggerFactory.getLogger(EmployeeService.class);
    private final EmployeeRepository employeeRepository;
    
    @Value("${file.upload-dir}")
    private String uploadDir;
    
    public EmployeeService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }
    
    public List<Employee> getAllEmployees() {
        logger.info("Service: get all employees");
        return employeeRepository.findAll();
    }
    
    public Employee getEmployeeById(Long id) {
        logger.info("Service: get employee by id: {}", id);
        return employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
    }
    
    public Employee createEmployee(EmployeeDTO employeeDTO) throws IOException {
        logger.info("Service: create employee");
        validateEmployeeAge(employeeDTO.getBirthdate());
        
        if (employeeRepository.existsByPan(employeeDTO.getPan())) {
            logger.warn("Service: PAN already exists: {}", employeeDTO.getPan());
            throw new IllegalArgumentException("PAN already exists");
        }
        
        Employee employee = new Employee();
        mapDTOToEmployee(employeeDTO, employee);
        
        if (employeeDTO.getProfilePic() != null && !employeeDTO.getProfilePic().isEmpty()) {
            String profilePicPath = saveFile(employeeDTO.getProfilePic(), "profile");
            employee.setProfilePicPath(profilePicPath);
            logger.info("Service: saved profile picture: {}", profilePicPath);
        }
        
        if (employeeDTO.getAddressProof() != null && !employeeDTO.getAddressProof().isEmpty()) {
            String addressProofPath = saveFile(employeeDTO.getAddressProof(), "address_proof");
            employee.setAddressProofPath(addressProofPath);
            logger.info("Service: saved address proof: {}", addressProofPath);
        }
        
        return employeeRepository.save(employee);
    }
    
    public Employee updateEmployee(Long id, EmployeeDTO employeeDTO) throws IOException {
        logger.info("Service: update employee id: {}", id);
        Employee employee = getEmployeeById(id);
        validateEmployeeAge(employeeDTO.getBirthdate());
        
        mapDTOToEmployee(employeeDTO, employee);
        
        if (employeeDTO.getProfilePic() != null && !employeeDTO.getProfilePic().isEmpty()) {
            if (employee.getProfilePicPath() != null) {
                deleteFile(employee.getProfilePicPath());
                logger.info("Service: deleted old profile picture: {}", employee.getProfilePicPath());
            }
            String profilePicPath = saveFile(employeeDTO.getProfilePic(), "profile");
            employee.setProfilePicPath(profilePicPath);
            logger.info("Service: saved profile picture: {}", profilePicPath);
        }
        
        if (employeeDTO.getAddressProof() != null && !employeeDTO.getAddressProof().isEmpty()) {
            if (employee.getAddressProofPath() != null) {
                deleteFile(employee.getAddressProofPath());
                logger.info("Service: deleted old address proof: {}", employee.getAddressProofPath());
            }
            String addressProofPath = saveFile(employeeDTO.getAddressProof(), "address_proof");
            employee.setAddressProofPath(addressProofPath);
            logger.info("Service: saved address proof: {}", addressProofPath);
        }
        
        return employeeRepository.save(employee);
    }
    
    public void deleteEmployee(Long id) {
        logger.info("Service: delete employee id: {}", id);
        Employee employee = getEmployeeById(id);
        
        if (employee.getProfilePicPath() != null) {
            deleteFile(employee.getProfilePicPath());
            logger.info("Service: deleted profile picture: {}", employee.getProfilePicPath());
        }
        
        if (employee.getAddressProofPath() != null) {
            deleteFile(employee.getAddressProofPath());
            logger.info("Service: deleted address proof: {}", employee.getAddressProofPath());
        }
        
        employeeRepository.delete(employee);
    }
    
    private void validateEmployeeAge(LocalDate birthdate) {
        int age = Period.between(birthdate, LocalDate.now()).getYears();
        if (age < 18) {
            logger.warn("Service: invalid age calculated: {}", age);
            throw new IllegalArgumentException("Employee must be at least 18 years old");
        }
    }
    
    private void mapDTOToEmployee(EmployeeDTO dto, Employee employee) {
        employee.setEmployeeName(dto.getEmployeeName());
        employee.setBirthdate(dto.getBirthdate());
        employee.setGender(dto.getGender());
        employee.setHobbies(dto.getHobbies());
        employee.setPan(dto.getPan());
        employee.setAddressProofType(dto.getAddressProofType());
        
        // Create and set address
        com.employeemanagement.model.Address address = new com.employeemanagement.model.Address();
        address.setAddr1(dto.getAddr1());
        address.setAddr2(dto.getAddr2());
        address.setCity(dto.getCity());
        address.setState(dto.getState());
        address.setPin(dto.getPin());
        employee.setAddress(address);
    }
    
    private String saveFile(MultipartFile file, String type) throws IOException {
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
            logger.info("Service: created upload directory: {}", uploadPath);
        }
        
        String originalFilename = file.getOriginalFilename();
        String fileExtension = originalFilename.substring(originalFilename.lastIndexOf("."));
        String filename = type + "_" + System.currentTimeMillis() + fileExtension;
        Path filePath = uploadPath.resolve(filename);
        
        Files.copy(file.getInputStream(), filePath);
        logger.info("Service: file saved to: {}", filePath);
        return filename;
    }
    
    private void deleteFile(String filename) {
        try {
            Path filePath = Paths.get(uploadDir).resolve(filename);
            Files.deleteIfExists(filePath);
            logger.info("Service: file deleted: {}", filePath);
        } catch (IOException e) {
            logger.error("Service: failed to delete file: {}", filename, e);
            throw new RuntimeException("Failed to delete file: " + filename, e);
        }
    }
}
