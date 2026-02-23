package com.employeemanagement.util;

import javax.crypto.Cipher;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Base64;

public final class AesCbcUtil {
    private AesCbcUtil() {}

    public static String decryptBase64(String base64CipherText, String base64Iv, String key) {
        try {
            byte[] ivBytes = Base64.getDecoder().decode(base64Iv);
            byte[] cipherBytes = Base64.getDecoder().decode(base64CipherText);
            IvParameterSpec iv = new IvParameterSpec(ivBytes);
            SecretKeySpec keySpec = new SecretKeySpec(normalizeKey(key), "AES");
            Cipher cipher = Cipher.getInstance("AES/CBC/PKCS5Padding");
            cipher.init(Cipher.DECRYPT_MODE, keySpec, iv);
            byte[] plainBytes = cipher.doFinal(cipherBytes);
            return new String(plainBytes, StandardCharsets.UTF_8);
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid encrypted payload", e);
        }
    }

    private static byte[] normalizeKey(String key) {
        byte[] keyBytes = key.getBytes(StandardCharsets.UTF_8);
        if (keyBytes.length == 16 || keyBytes.length == 24 || keyBytes.length == 32) {
            return keyBytes;
        }
        // Pad or truncate to 32 bytes for AES-256
        byte[] normalized = new byte[32];
        int copyLen = Math.min(keyBytes.length, normalized.length);
        System.arraycopy(keyBytes, 0, normalized, 0, copyLen);
        return normalized;
    }
}
