package com.academic.controller;

import com.academic.model.AuditLog;
import com.academic.model.Role;
import com.academic.model.User;
import com.academic.service.AuditLogService;
import com.academic.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/audit-logs")
public class AuditLogController {

    @Autowired
    private AuditLogService auditLogService;

    @Autowired
    private UserService userService;

    private User getAuthenticatedUser() {
        String email = (String) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userService.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found."));
    }

    @GetMapping
    public ResponseEntity<?> getAuditLogs() {
        User actor = getAuthenticatedUser();

        // Enforce RBAC: Regular Users cannot read audit logs
        if (actor.getRole() == Role.USER) {
            return ResponseEntity.status(403).body(Map.of("message", "Access denied."));
        }

        List<AuditLog> logs;
        if (actor.getRole() == Role.SUPER_ADMIN) {
            logs = auditLogService.getAllLogs();
        } else {
            logs = auditLogService.getRestrictedLogs();
        }

        return ResponseEntity.ok(logs);
    }
}
