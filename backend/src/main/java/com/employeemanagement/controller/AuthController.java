package com.employeemanagement.controller;

import com.employeemanagement.dto.AuthRequest;
import com.employeemanagement.dto.AuthResponse;
import com.employeemanagement.model.User;
import com.employeemanagement.service.UserService;
import com.employeemanagement.util.JwtUtil;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {
    
    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);
    @Autowired
    private UserService userService;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @Autowired
    private PasswordEncoder passwordEncoder;

    
    // Add a welcome endpoint
    @GetMapping("/welcome")
    public ResponseEntity<?> welcome() {
        return ResponseEntity.ok(Map.of(
            "message", "Welcome to Employee Management API",
            "status", "active",
            "timestamp", LocalDateTime.now().toString()
        ));
    }
    
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody AuthRequest authRequest) {
        logger.info("Login attempt for username: {}", authRequest.getUsername());
        Optional<User> userOptional = userService.findByUsername(authRequest.getUsername());
        
        if (userOptional.isEmpty()) {
            logger.warn("Login failed: user not found for username: {}", authRequest.getUsername());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new AuthResponse(null, null, "Invalid username or password", false));
        }
        
        User user = userOptional.get();
        
        if (!userService.validatePassword(authRequest.getPassword(), user.getPassword())) {
            logger.warn("Login failed: invalid password for username: {}", user.getUsername());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new AuthResponse(null, null, "Invalid username or password", false));
        }
        
        String role = user.getRole() == null ? "MANAGER" : user.getRole().toUpperCase();
        String token = jwtUtil.generateToken(user.getUsername(), role);
        logger.info("Login successful for username: {} role: {}", user.getUsername(), role);
        return ResponseEntity.ok(new AuthResponse(token, user.getUsername(), role, "Login successful", true));
    }

    @PostMapping("/login-encrypted")
    public ResponseEntity<?> loginEncrypted(@Valid @RequestBody AuthRequest authRequest) {
        return login(authRequest);
    }
    
    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody com.employeemanagement.dto.RegisterRequest registerRequest) {
        logger.info("Registration attempt for username: {}", registerRequest.getUsername());
        // Check if username exists
        if (userService.existsByUsername(registerRequest.getUsername())) {
            logger.warn("Registration failed: username already exists: {}", registerRequest.getUsername());
            return ResponseEntity.badRequest().body(
                Map.of("success", false, "error", "Username already exists")
            );
        }
        
        // Check if email exists
        if (userService.existsByEmail(registerRequest.getEmail())) {
            logger.warn("Registration failed: email already exists: {}", registerRequest.getEmail());
            return ResponseEntity.badRequest().body(
                Map.of("success", false, "error", "Email already exists")
            );
        }
        
        try {
            // Create new user
            User user = new User();
            user.setUsername(registerRequest.getUsername());
            user.setEmail(registerRequest.getEmail());
            user.setPassword(passwordEncoder.encode(registerRequest.getPassword()));
            user.setFullName(registerRequest.getUsername()); // Default full name to username
            user.setRole("MANAGER");
            user.setCreatedAt(LocalDateTime.now());
            
            userService.saveUser(user);
            logger.info("Registration successful for username: {}", user.getUsername());
            
            return ResponseEntity.ok(
                Map.of("success", true, "message", "Registration successful", "username", user.getUsername())
            );
            
        } catch (Exception e) {
            logger.error("Registration failed for username: {}", registerRequest.getUsername(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("success", false, "error", "Registration failed: " + e.getMessage()));
        }
    }
    
    @PostMapping("/validate")
    public ResponseEntity<?> validateToken(@RequestHeader(value = "Authorization", required = false) String token) {
        logger.info("Token validation attempt");
        if (token == null || !token.startsWith("Bearer ")) {
            logger.warn("Token validation failed: invalid token format");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("valid", false, "message", "Invalid token format"));
        }
        
        String jwt = token.substring(7);
        boolean isValid = jwtUtil.validateToken(jwt);
        
        if (isValid) {
            String username = jwtUtil.extractUsername(jwt);
            logger.info("Token valid for username: {}", username);
            return ResponseEntity.ok(Map.of(
                "valid", true, 
                "message", "Token is valid",
                "username", username,
                "role", jwtUtil.extractRole(jwt)
            ));
        } else {
            logger.warn("Token invalid or expired");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("valid", false, "message", "Token is invalid or expired"));
        }
    }
    
    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        // Implementation for sending reset email
        return ResponseEntity.ok(Map.of("success", true, "message", "Reset email sent"));
    }
    
     

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String token = request.get("token");
        String newPassword = request.get("newPassword");
        // Implementation for resetting password
        return ResponseEntity.ok(Map.of("success", true, "message", "Password reset successful"));
    }
}
