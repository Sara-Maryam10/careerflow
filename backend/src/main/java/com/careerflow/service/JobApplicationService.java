package com.careerflow.service;

import com.careerflow.dto.JobApplicationRequest;
import com.careerflow.dto.JobApplicationResponse;
import com.careerflow.dto.PageResponse;
import com.careerflow.entity.JobApplication;
import com.careerflow.entity.User;
import com.careerflow.enums.ApplicationStatus;
import com.careerflow.enums.EmploymentType;
import com.careerflow.repository.JobApplicationRepository;
import com.careerflow.repository.JobApplicationSpecification;
import com.careerflow.repository.UserRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@Service
public class JobApplicationService {

    private final JobApplicationRepository applicationRepository;
    private final UserRepository userRepository;

    public JobApplicationService(
            JobApplicationRepository applicationRepository,
            UserRepository userRepository
    ) {
        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public JobApplicationResponse create(
            UUID userId,
            JobApplicationRequest request
    ) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        JobApplication application = new JobApplication();
        application.setUser(user);

        applyRequest(application, request);

        return toResponse(applicationRepository.save(application));
    }

    @Transactional(readOnly = true)
    public PageResponse<JobApplicationResponse> findAll(
            UUID userId,
            String search,
            ApplicationStatus status,
            EmploymentType employmentType,
            Pageable pageable
    ) {
        Page<JobApplication> result = applicationRepository.findAll(
                JobApplicationSpecification.filter(
                        search, status, employmentType, userId
                ),
                pageable
        );

        return new PageResponse<>(
                result.getContent().stream()
                        .map(this::toResponse)
                        .toList(),
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages(),
                result.isFirst(),
                result.isLast()
        );
    }

    @Transactional(readOnly = true)
    public JobApplicationResponse findById(UUID userId, UUID id) {
        return toResponse(getOwnedApplication(userId, id));
    }

    @Transactional
    public JobApplicationResponse update(
            UUID userId,
            UUID id,
            JobApplicationRequest request
    ) {
        JobApplication application = getOwnedApplication(userId, id);
        applyRequest(application, request);

        return toResponse(applicationRepository.save(application));
    }

    @Transactional
    public void delete(UUID userId, UUID id) {
        JobApplication application = getOwnedApplication(userId, id);
        applicationRepository.delete(application);
    }

    private JobApplication getOwnedApplication(UUID userId, UUID id) {
        return applicationRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Application not found"
                ));
    }

    private void applyRequest(
            JobApplication application,
            JobApplicationRequest request
    ) {
        application.setCompanyName(request.companyName().trim());
        application.setJobTitle(request.jobTitle().trim());
        application.setJobDescription(request.jobDescription());
        application.setLocation(request.location());
        application.setEmploymentType(request.employmentType());
        application.setWorkArrangement(request.workArrangement());
        application.setApplicationDate(request.applicationDate());
        application.setJobUrl(request.jobUrl());
        application.setSalaryExpectation(request.salaryExpectation());
        application.setNotes(request.notes());
    }

    private JobApplicationResponse toResponse(JobApplication app) {
        return new JobApplicationResponse(
                app.getId(),
                app.getCompanyName(),
                app.getJobTitle(),
                app.getJobDescription(),
                app.getLocation(),
                app.getEmploymentType(),
                app.getWorkArrangement(),
                app.getApplicationDate(),
                app.getJobUrl(),
                app.getSalaryExpectation(),
                app.getStatus(),
                app.getNotes(),
                app.getCreatedAt(),
                app.getUpdatedAt()
        );
    }
}