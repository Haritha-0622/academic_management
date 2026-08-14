package com.academic.repository;

import com.academic.model.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    List<AuditLog> findAllByOrderByTimestampDesc();

    // Query for standard Admins: hides Super Admin modifications and system boots
    @Query("SELECT l FROM AuditLog l WHERE " +
           "LOWER(l.details) NOT LIKE '%super_admin%' AND " +
           "LOWER(l.details) NOT LIKE '%administrator account%' AND " +
           "LOWER(l.action) != 'system_init' " +
           "ORDER BY l.timestamp DESC")
    List<AuditLog> findRestrictedLogs();
}
