package com.careerflow.dto;

import com.careerflow.enums.ApplicationStatus;

import java.util.List;
import java.util.Map;

public record DashboardSummaryResponse(
        long totalApplications,
        Map<ApplicationStatus, Long> applicationsByStatus,
        long upcomingInterviews,
        List<MonthlyApplicationCount> monthlyApplications,
        List<JobApplicationResponse> recentApplications
) {}