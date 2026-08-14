package com.academic.service;

import com.academic.model.Role;
import com.academic.model.User;
import com.academic.model.UserStatus;
import com.academic.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuditLogService auditLogService;

    public User authenticate(String email, String password) {
        User user = userRepository.findByEmailAndDeletedFalse(email)
                .orElseThrow(() -> new RuntimeException("Invalid email or password."));

        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new RuntimeException("Your account is currently inactive. Contact your administrator.");
        }

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid email or password.");
        }

        return user;
    }

    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmailAndDeletedFalse(email);
    }

    public Optional<User> findById(Long id) {
        return userRepository.findById(id).filter(u -> !u.isDeleted());
    }

    public List<User> searchUsers(String query, String statusStr) {
        UserStatus status = null;
        if (statusStr != null && !statusStr.trim().isEmpty()) {
            try {
                status = UserStatus.valueOf(statusStr.toUpperCase());
            } catch (IllegalArgumentException e) {
                // ignore invalid status
            }
        }
        
        String cleanQuery = (query != null && !query.trim().isEmpty()) ? query.trim() : null;
        
        // Exclude SUPER_ADMIN from normal search lists
        return userRepository.searchUsers(Role.SUPER_ADMIN, status, cleanQuery);
    }

    public List<User> getAdmins() {
        return userRepository.findByRoleAndDeletedFalse(Role.ADMIN);
    }

    @Transactional
    public User createUser(User user, String actorEmail) {
        if (userRepository.findByEmailAndDeletedFalse(user.getEmail()).isPresent()) {
            throw new RuntimeException("A user with this email address already exists.");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setDeleted(false);
        
        User savedUser = userRepository.save(user);

        auditLogService.log(
                actorEmail,
                user.getRole() == Role.ADMIN ? "CREATE_ADMIN" : "CREATE_USER",
                "Created account for " + savedUser.getFullName() + " (" + savedUser.getEmail() + ") with role " + savedUser.getRole()
        );

        return savedUser;
    }

    @Transactional
    public User updateUser(Long id, User updateData, String newPassword, String actorEmail) {
        User user = userRepository.findById(id)
                .filter(u -> !u.isDeleted())
                .orElseThrow(() -> new RuntimeException("User not found."));

        // Email uniqueness validation
        if (updateData.getEmail() != null && !updateData.getEmail().equalsIgnoreCase(user.getEmail())) {
            if (userRepository.findByEmailAndDeletedFalse(updateData.getEmail()).isPresent()) {
                throw new RuntimeException("A user with this email address already exists.");
            }
            user.setEmail(updateData.getEmail());
        }

        if (updateData.getFullName() != null) {
            user.setFullName(updateData.getFullName());
        }

        if (updateData.getRole() != null) {
            user.setRole(updateData.getRole());
        }

        if (updateData.getStatus() != null) {
            user.setStatus(updateData.getStatus());
        }

        if (newPassword != null && !newPassword.trim().isEmpty()) {
            user.setPassword(passwordEncoder.encode(newPassword));
        }

        user.setUpdatedAt(LocalDateTime.now());
        User savedUser = userRepository.save(user);

        auditLogService.log(
                actorEmail,
                user.getRole() == Role.ADMIN ? "UPDATE_ADMIN" : "UPDATE_USER",
                "Updated details for " + savedUser.getFullName() + " (" + savedUser.getEmail() + ")"
        );

        return savedUser;
    }

    @Transactional
    public void deleteUser(Long id, String actorEmail) {
        User user = userRepository.findById(id)
                .filter(u -> !u.isDeleted())
                .orElseThrow(() -> new RuntimeException("User not found."));

        user.setDeleted(true);
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);

        auditLogService.log(
                actorEmail,
                "DELETE_USER",
                "Soft deleted account for " + user.getFullName() + " (" + user.getEmail() + ")"
        );
    }
}
