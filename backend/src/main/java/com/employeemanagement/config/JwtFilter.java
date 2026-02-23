package com.employeemanagement.config;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import com.employeemanagement.model.User;
import com.employeemanagement.service.UserService;
import com.employeemanagement.util.JwtUtil;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtFilter extends OncePerRequestFilter {

    private static final Logger logger = LoggerFactory.getLogger(JwtFilter.class);
    
    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserService userService;
    
    @Value("${jwt.token-prefix:Bearer }")
    private String tokenPrefix;
    
    // List of public endpoints that don't require JWT
    private static final List<String> PUBLIC_ENDPOINTS = List.of(
        "/api/auth",
        "/api/test",
        "/api/health",
        "/api/ping",
        "/api/uploads"
    );
    
    @Override
    protected void doFilterInternal(HttpServletRequest request, 
                                    HttpServletResponse response, 
                                    FilterChain filterChain) throws ServletException, IOException {
        
        String requestURI = request.getRequestURI();

        logger.info("Incoming request: {} {}", request.getMethod(), requestURI);
        
        // Skip JWT validation for public endpoints
        if (PUBLIC_ENDPOINTS.stream().anyMatch(requestURI::startsWith)) {
            logger.info("Public endpoint access: {}", requestURI);
            filterChain.doFilter(request, response);
            return;
        }
        
        final String authorizationHeader = request.getHeader("Authorization");

        if (authorizationHeader != null && authorizationHeader.startsWith(tokenPrefix)) {
            String jwt = authorizationHeader.substring(tokenPrefix.length());
            
            if (!jwtUtil.validateToken(jwt)) {
                logger.warn("Invalid or expired token for request: {}", requestURI);
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Invalid or expired token");
                return;
            }

            String username = jwtUtil.extractUsername(jwt);
            String role = jwtUtil.extractRole(jwt);

            if (username == null || role == null) {
                logger.warn("Missing token claims for request: {}", requestURI);
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Invalid token claims");
                return;
            }

            String normalizedRole = role.toUpperCase();

            if (SecurityContextHolder.getContext().getAuthentication() == null) {
                Optional<User> userOptional = userService.findByUsername(username);
                if (userOptional.isEmpty()) {
                    logger.warn("User not found for token username: {}", username);
                    response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "User not found");
                    return;
                }

                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                    username,
                    null,
                    List.of(new SimpleGrantedAuthority("ROLE_" + normalizedRole))
                );
                SecurityContextHolder.getContext().setAuthentication(authentication);
                logger.info("Authenticated user: {} with role: {}", username, normalizedRole);
            }
        }

        filterChain.doFilter(request, response);
    }
}
