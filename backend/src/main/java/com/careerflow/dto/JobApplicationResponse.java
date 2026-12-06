package com.careerflow.dto;

import com.careerflow.enums.ApplicationStatus;
import com.careerflow.enums.EmploymentType;
import com.careerflow.enums.WorkArrangement;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record JobApplicationResponse(

        UUID id,
        String companyName,
        String jobTitle,
        String jobDescription,
        String location,
        EmploymentType employmentType,
        WorkArrangement workArrangement,
        LocalDate applicationDate,
        String jobUrl,
        BigDecimal salaryExpectation,
        ApplicationStatus status,
        String notes,
        Instant createdAt,
        Instant updatedAt

) {}