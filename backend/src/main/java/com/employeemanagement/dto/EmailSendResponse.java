package com.employeemanagement.dto;

import java.util.List;
import java.util.Map;

public class EmailSendResponse {

    private int total;
    private int sent;
    private int failed;
    private List<String> success;
    private Map<String, String> failures;

    public EmailSendResponse(int total, int sent, int failed, List<String> success, Map<String, String> failures) {
        this.total = total;
        this.sent = sent;
        this.failed = failed;
        this.success = success;
        this.failures = failures;
    }

    public int getTotal() {
        return total;
    }

    public int getSent() {
        return sent;
    }

    public int getFailed() {
        return failed;
    }

    public List<String> getSuccess() {
        return success;
    }

    public Map<String, String> getFailures() {
        return failures;
    }
}
