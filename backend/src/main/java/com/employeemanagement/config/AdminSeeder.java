package com.employeemanagement.config;

import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.employeemanagement.model.User;
import com.employeemanagement.repository.UserRepository;
import com.employeemanagement.util.EmailMaskUtil;

@Configuration
public class AdminSeeder {

    @Bean
    public CommandLineRunner seedAdminUser(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.username:admin}") String username,
            @Value("${app.admin.email:admin@example.com}") String email,
            @Value("${app.admin.password:Admin@123}") String password,
            @Value("${app.admin.full-name:System Admin}") String fullName) {
        return args -> {
            boolean usernameExists = userRepository.existsByUsername(username);
            String maskedEmail = EmailMaskUtil.maskEmail(email);
            boolean emailExists = userRepository.existsByEmail(maskedEmail);

            if (!usernameExists && !emailExists) {
                User admin = new User();
                admin.setUsername(username);
                admin.setEmail(maskedEmail);
                admin.setPassword(passwordEncoder.encode(password));
                admin.setFullName(fullName);
                admin.setRole("ADMIN");
                admin.setCreatedAt(LocalDateTime.now());
                userRepository.save(admin);
            }
        };
    }
}
