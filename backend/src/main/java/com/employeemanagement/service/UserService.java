package com.employeemanagement.service;

import com.employeemanagement.model.User;
import com.employeemanagement.repository.UserRepository;
import com.employeemanagement.util.EmailMaskUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class UserService {
    
    private static final Logger logger = LoggerFactory.getLogger(UserService.class);

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    public Optional<User> findByUsername(String username) {
        logger.info("Service: find user by username: {}", username);
        return userRepository.findByUsername(username);
    }
    
    public Optional<User> findByEmail(String email) {
        String maskedEmail = EmailMaskUtil.maskEmail(email);
        logger.info("Service: find user by email: {}", maskedEmail);
        return userRepository.findByEmail(maskedEmail);
    }
    
    public boolean existsByUsername(String username) {
        logger.info("Service: check username exists: {}", username);
        return userRepository.existsByUsername(username);
    }
    
    public boolean existsByEmail(String email) {
        String maskedEmail = EmailMaskUtil.maskEmail(email);
        logger.info("Service: check email exists: {}", maskedEmail);
        return userRepository.existsByEmail(maskedEmail);
    }
    
    @Transactional
    public User saveUser(User user) {
        logger.info("Service: save user: {}", user.getUsername());
        user.setEmail(EmailMaskUtil.maskEmail(user.getEmail()));
        return userRepository.save(user);
    }
    
    @Transactional
    public User registerUser(String username, String email, String password, String fullName) {
        logger.info("Service: register user: {}", username);
        User user = new User();
        user.setUsername(username);
        user.setEmail(EmailMaskUtil.maskEmail(email));
        user.setPassword(passwordEncoder.encode(password));
        user.setFullName(fullName);
        user.setCreatedAt(LocalDateTime.now());
        return userRepository.save(user);
    }
    
    public boolean validatePassword(String rawPassword, String encodedPassword) {
        logger.info("Service: validate password");
        return passwordEncoder.matches(rawPassword, encodedPassword);
    }
}
