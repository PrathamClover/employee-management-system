package com.employeemanagement.controller;

import com.employeemanagement.dto.EmailRequest;
import com.employeemanagement.dto.EmailSendResponse;
import com.employeemanagement.service.EmailService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.MailException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/email")
@CrossOrigin(origins = "http://localhost:3000")
public class EmailController {

    private static final Logger logger = LoggerFactory.getLogger(EmailController.class);
    private final EmailService emailService;

    public EmailController(EmailService emailService) {
        this.emailService = emailService;
    }

    @PostMapping("/send")
    public ResponseEntity<EmailSendResponse> sendEmail(@Valid @RequestBody EmailRequest request) {
        List<String> recipients = request.getTo();
        logger.info("Sending email to {} recipients", recipients.size());

        List<String> success = new ArrayList<>();
        Map<String, String> failures = new HashMap<>();
        for (String recipient : recipients) {
            try {
                emailService.sendSimpleMailWithRetry(recipient, request.getSubject(), request.getBody(), 3);
                success.add(recipient);
            } catch (MailException ex) {
                failures.put(recipient, ex.getMessage());
            }
        }

        EmailSendResponse response = new EmailSendResponse(
            recipients.size(),
            success.size(),
            failures.size(),
            success,
            failures
        );

        return ResponseEntity.ok(response);
    }
}
