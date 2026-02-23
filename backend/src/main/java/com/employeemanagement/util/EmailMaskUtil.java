package com.employeemanagement.util;

public final class EmailMaskUtil {
    private EmailMaskUtil() {}

    public static String maskEmail(String email) {
        if (email == null) {
            return null;
        }
        String trimmed = email.trim();
        int atIndex = trimmed.indexOf('@');
        if (atIndex <= 0 || atIndex == trimmed.length() - 1) {
            return trimmed;
        }
        String local = trimmed.substring(0, atIndex);
        String domain = trimmed.substring(atIndex);

        if (local.length() == 1) {
            return "*" + domain;
        }
        if (local.length() == 2) {
            return local.charAt(0) + "*" + domain;
        }

        return local.charAt(0) + "***" + local.charAt(local.length() - 1) + domain;
    }
}
