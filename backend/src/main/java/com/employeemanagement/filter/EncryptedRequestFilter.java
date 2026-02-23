package com.employeemanagement.filter;

import com.employeemanagement.util.AesCbcUtil;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletInputStream;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;

@Component
public class EncryptedRequestFilter extends OncePerRequestFilter {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${app.crypto.request-key:change-this-key-32-chars-min}")
    private String requestKey;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        if (!requiresDecryption(request)) {
            filterChain.doFilter(request, response);
            return;
        }

        byte[] bodyBytes = request.getInputStream().readAllBytes();
        if (bodyBytes.length == 0) {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST, "Encrypted payload required");
            return;
        }

        JsonNode root;
        try {
            root = objectMapper.readTree(bodyBytes);
        } catch (Exception e) {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST, "Invalid encrypted payload");
            return;
        }

        JsonNode ivNode = root.get("iv");
        JsonNode dataNode = root.get("data");
        if (ivNode == null || dataNode == null || ivNode.isNull() || dataNode.isNull()) {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST, "Encrypted payload required");
            return;
        }

        String decryptedJson;
        try {
            decryptedJson = AesCbcUtil.decryptBase64(
                dataNode.asText(),
                ivNode.asText(),
                requestKey
            );
        } catch (Exception e) {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST, "Invalid encrypted payload");
            return;
        }

        byte[] decryptedBytes = decryptedJson.getBytes(StandardCharsets.UTF_8);
        HttpServletRequest wrapped = new DecryptedBodyRequestWrapper(request, decryptedBytes);
        filterChain.doFilter(wrapped, response);
    }

    private boolean requiresDecryption(HttpServletRequest request) {
        String path = request.getRequestURI();
        if (path != null && path.startsWith("/api/email")) {
            return false;
        }

        String method = request.getMethod();
        if (!("POST".equalsIgnoreCase(method) || "PUT".equalsIgnoreCase(method)
            || "PATCH".equalsIgnoreCase(method) || "DELETE".equalsIgnoreCase(method))) {
            return false;
        }

        String contentType = request.getContentType();
        if (contentType == null) {
            return false;
        }
        return contentType.toLowerCase().startsWith(MediaType.APPLICATION_JSON_VALUE);
    }

    private static class DecryptedBodyRequestWrapper extends HttpServletRequestWrapper {
        private final byte[] body;

        DecryptedBodyRequestWrapper(HttpServletRequest request, byte[] body) {
            super(request);
            this.body = body;
        }

        @Override
        public ServletInputStream getInputStream() {
            ByteArrayInputStream byteStream = new ByteArrayInputStream(body);
            return new ServletInputStream() {
                @Override
                public int read() {
                    return byteStream.read();
                }

                @Override
                public boolean isFinished() {
                    return byteStream.available() == 0;
                }

                @Override
                public boolean isReady() {
                    return true;
                }

                @Override
                public void setReadListener(jakarta.servlet.ReadListener readListener) {
                    // Not used
                }
            };
        }

        @Override
        public BufferedReader getReader() {
            return new BufferedReader(new InputStreamReader(getInputStream(), StandardCharsets.UTF_8));
        }

        @Override
        public int getContentLength() {
            return body.length;
        }

        @Override
        public long getContentLengthLong() {
            return body.length;
        }

        @Override
        public String getContentType() {
            return MediaType.APPLICATION_JSON_VALUE;
        }
    }
}
