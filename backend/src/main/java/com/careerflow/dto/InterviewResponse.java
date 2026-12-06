package com.careerflow.dto;

import com.careerflow.enums.InterviewType;

import java.time.Instant;
import java.util.UUID;

public record InterviewResponse(
        UUID id,
        UUID applicationId,
        String companyName,
        String jobTitle,
        String interviewRound,
        Instant interviewDateTime,
        InterviewType interviewType,
        String meetingUrl,
        String location,
        String notes,
        Instant createdAt
) {}