package com.example;

import java.util.HashMap;
import java.util.Map;

public class UserService {
    private final Map<String, String> userDb = new HashMap<>();

    public UserService() {
        // Seed users
        userDb.put("admin@complycode.com", "secureHashPassword123");
    }

    /**
     * Authenticates users using email and passwords.
     * REQ-001: User Login
     */
    public boolean authenticateUser(String email, String password) {
        if (email == null || password == null) {
            return false;
        }
        
        String storedHash = userDb.get(email.toLowerCase());
        if (storedHash == null) {
            return false;
        }
        
        // Simple hash comparison for demonstration
        return storedHash.equals(password);
    }
}
