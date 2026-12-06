package com.careerflow.service;

import com.careerflow.dto.DashboardSummaryResponse;
import com.careerflow.dto.JobApplicationResponse;
import com.careerflow.dto.MonthlyApplicationCount;
import com.careerflow.entity.JobApplication;
import com.careerflow.enums.ApplicationStatus;
import com.careerflow.repository.InterviewRepository;
import com.careerflow.repository.JobApplicationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final JobApplicationRepository applicationRepository;
    private final InterviewRepository interviewRepository;

    public DashboardService(
            JobApplicationRepository applicationRepository,
            InterviewRepository interviewRepository
    ) {
        this.applicationRepository = applicationRepository;
        this.interviewRepository = interviewRepository;
    }

    public DashboardSummaryResponse getSummary(UUID userId) {

        long totalApplications = applicationRepository.countByUserId(userId);

        Map<ApplicationStatus, Long> statusCounts =
                new EnumMap<>(ApplicationStatus.class);

        for (ApplicationStatus status : ApplicationStatus.values()) {
            statusCounts.put(
                    status,
                    applicationRepository.countByUserIdAndStatus(userId, status)
            );
        }

        long upcomingInterviews =
                interviewRepository.countUpcomingForUser(
                        userId,
                        java.time.Instant.now()
                );

        List<JobApplication> applications =
                applicationRepository.findAllByUserId(userId);

        YearMonth currentMonth = YearMonth.now();
        YearMonth firstMonth = currentMonth.minusMonths(5);

        Map<YearMonth, Long> monthlyCounts = applications.stream()
                .filter(application -> {
                    YearMonth month = YearMonth.from(
                            application.getApplicationDate()
                    );
                    return !month.isBefore(firstMonth)
                            && !month.isAfter(currentMonth);
                })
                .collect(Collectors.groupingBy(
                        application -> YearMonth.from(
                                application.getApplicationDate()
                        ),
                        Collectors.counting()
                ));

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM");

        List<MonthlyApplicationCount> monthlyApplications =
                java.util.stream.IntStream.range(0, 6)
                        .mapToObj(i -> {
                            YearMonth month = firstMonth.plusMonths(i);

                            return new MonthlyApplicationCount(
                                    month.getYear(),
                                    month.getMonthValue(),
                                    month.format(formatter),
                                    monthlyCounts.getOrDefault(month, 0L)
                            );
                        })
                        .toList();

        List<JobApplicationResponse> recentApplications =
                applicationRepository
                        .findTop5ByUserIdOrderByCreatedAtDesc(userId)
                        .stream()
                        .map(this::toResponse)
                        .toList();

        return new DashboardSummaryResponse(
                totalApplications,
                statusCounts,
                upcomingInterviews,
                monthlyApplications,
                recentApplications
        );
    }

    private JobApplicationResponse toResponse(JobApplication application) {
        return new JobApplicationResponse(
                application.getId(),
                application.getCompanyName(),
                application.getJobTitle(),
                application.getJobDescription(),
                application.getLocation(),
                application.getEmploymentType(),
                application.getWorkArrangement(),
                application.getApplicationDate(),
                application.getJobUrl(),
                application.getSalaryExpectation(),
                application.getStatus(),
                application.getNotes(),
                application.getCreatedAt(),
                application.getUpdatedAt()
        );
    }
}