package com.academic.controller;

import com.academic.config.JwtTokenProvider;
import com.academic.model.User;
import com.academic.service.AuditLogService;
import com.academic.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Autowired
    private AuditLogService auditLogService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String password = request.get("password");

        try {
            User user = userService.authenticate(email, password);
            String token = tokenProvider.generateToken(user.getEmail(), user.getRole().name());

            auditLogService.log(user.getEmail(), "LOGIN", "User successfully authenticated as " + user.getRole());

            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            response.put("user", user);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        String email = (String) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (email != null && !email.equals("anonymousUser")) {
            auditLogService.log(email, "LOGOUT", "User logged out.");
        }
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        String email = (String) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (email == null || email.equals("anonymousUser")) {
            return ResponseEntity.status(401).body(Map.of("message", "Unauthenticated"));
        }

        User user = userService.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok(user);
    }
}
