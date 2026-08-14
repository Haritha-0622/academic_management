package com.academic.service;

import com.academic.model.AuditLog;
import com.academic.repository.AuditLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AuditLogService {

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Transactional
    public void log(String actorEmail, String action, String details) {
        AuditLog log = new AuditLog(actorEmail, action, details);
        auditLogRepository.save(log);
    }

    public List<AuditLog> getAllLogs() {
        return auditLogRepository.findAllByOrderByTimestampDesc();
    }

    public List<AuditLog> getRestrictedLogs() {
        return auditLogRepository.findRestrictedLogs();
    }
}
