package com.academic.repository;

import com.academic.model.Role;
import com.academic.model.User;
import com.academic.model.UserStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmailAndDeletedFalse(String email);

    List<User> findByRoleAndDeletedFalse(Role role);

    @Query("SELECT u FROM User u WHERE u.deleted = false AND u.role != :excludedRole " +
           "AND (:status IS NULL OR u.status = :status) " +
           "AND (:query IS NULL OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(u.email) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<User> searchUsers(@Param("excludedRole") Role excludedRole,
                           @Param("status") UserStatus status,
                           @Param("query") String query);
}
