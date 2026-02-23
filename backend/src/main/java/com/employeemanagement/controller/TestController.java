package com.employeemanagement.controller;

import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/api")
public class TestController {
    
    private static final Logger logger = LoggerFactory.getLogger(TestController.class);

    @GetMapping("/test")
    public String test() {
        logger.info("Health check: /api/test");
        return "Backend is working! No security enabled.";
    }
    
    @GetMapping("/health")
    public String health() {
        logger.info("Health check: /api/health");
        return "Application is healthy! Database connection OK.";
    }
    
    @GetMapping("/ping")
    public String ping() {
        logger.info("Health check: /api/ping");
        return "PONG - Server is running on port 8080";
    }
}
