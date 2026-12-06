package com.careerflow.repository;

import com.careerflow.entity.JobApplication;
import com.careerflow.enums.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.time.LocalDate;

public interface JobApplicationRepository
        extends JpaRepository<JobApplication, UUID>,
        JpaSpecificationExecutor<JobApplication> {

    Optional<JobApplication> findByIdAndUserId(UUID id, UUID userId);

    List<JobApplication> findAllByUserId(UUID userId);

    long countByUserId(UUID userId);

    long countByUserIdAndStatus(UUID userId, ApplicationStatus status);

    long countByUserIdAndApplicationDateBetween(
            UUID userId,
            LocalDate startDate,
            LocalDate endDate
    );
    List<JobApplication> findTop5ByUserIdOrderByCreatedAtDesc(UUID userId);
}