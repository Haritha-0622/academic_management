package com.academic.controller;

import com.academic.model.Role;
import com.academic.model.User;
import com.academic.model.UserStatus;
import com.academic.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admins")
public class AdminController {

    @Autowired
    private UserService userService;

    private User getAuthenticatedUser() {
        String email = (String) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userService.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found."));
    }

    @GetMapping
    public ResponseEntity<List<User>> getAdmins() {
        List<User> admins = userService.getAdmins();
        return ResponseEntity.ok(admins);
    }

    @PostMapping
    public ResponseEntity<?> createAdmin(@RequestBody Map<String, String> payload) {
        User actor = getAuthenticatedUser();

        try {
            String email = payload.get("email");
            String password = payload.get("password");
            String fullName = payload.get("fullName");
            String statusStr = payload.get("status");

            User newAdmin = new User(email, password, fullName, Role.ADMIN, 
                    UserStatus.valueOf(statusStr.toUpperCase()));

            User savedAdmin = userService.createUser(newAdmin, actor.getEmail());
            return ResponseEntity.status(HttpStatus.CREATED).body(savedAdmin);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateAdmin(
            @PathVariable Long id,
            @RequestBody Map<String, String> payload) {
        
        User actor = getAuthenticatedUser();
        
        try {
            User updateData = new User();
            if (payload.containsKey("fullName")) updateData.setFullName(payload.get("fullName"));
            if (payload.containsKey("email")) updateData.setEmail(payload.get("email"));
            if (payload.containsKey("status")) updateData.setStatus(UserStatus.valueOf(payload.get("status").toUpperCase()));

            String newPassword = payload.get("password");

            User updatedAdmin = userService.updateUser(id, updateData, newPassword, actor.getEmail());
            return ResponseEntity.ok(updatedAdmin);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}
