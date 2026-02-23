package com.employeemanagement.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendSimpleMail(String to, String subject, String body) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject(subject);
        message.setText(body);
        mailSender.send(message);
    }

    public void sendSimpleMailWithRetry(String to, String subject, String body, int maxAttempts) {
        MailException lastException = null;
        for (int attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                sendSimpleMail(to, subject, body);
                return;
            } catch (MailException ex) {
                lastException = ex;
            }
        }
        if (lastException != null) {
            throw lastException;
        }
    }
}
