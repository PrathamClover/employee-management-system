package com.employeemanagement.dto;

public class AuthResponse {
    private String token;
    private String username;
    private String role;
    private String message;
    private boolean success;
    
    // Constructors
    public AuthResponse() {}
    
    public AuthResponse(String token, String username, boolean success) {
        this.token = token;
        this.username = username;
        this.success = success;
    }
    
    public AuthResponse(String token, String username, String message, boolean success) {
        this.token = token;
        this.username = username;
        this.message = message;
        this.success = success;
    }

    public AuthResponse(String token, String username, String role, String message, boolean success) {
        this.token = token;
        this.username = username;
        this.role = role;
        this.message = message;
        this.success = success;
    }
    
    // Getters and Setters
    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    
    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }
}
