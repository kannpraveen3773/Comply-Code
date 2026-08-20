package com.example;

import org.junit.Test;
import static org.junit.Assert.*;

public class UserServiceTest {

    @Test
    public void testUserAuthenticationFlow() {
        UserService service = new UserService();
        
        // REQ-001: Verifies standard username and password login matches
        boolean success = service.authenticateUser("admin@complycode.com", "secureHashPassword123");
        assertTrue(success);

        // Verifies wrong credentials rejection
        boolean failed = service.authenticateUser("admin@complycode.com", "wrongpass");
        assertFalse(failed);
    }
}
