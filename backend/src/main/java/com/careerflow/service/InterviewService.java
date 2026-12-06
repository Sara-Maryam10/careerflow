package com.careerflow.service;

import com.careerflow.dto.InterviewRequest;
import com.careerflow.dto.InterviewResponse;
import com.careerflow.entity.Interview;
import com.careerflow.entity.JobApplication;
import com.careerflow.enums.InterviewType;
import com.careerflow.exception.ResourceNotFoundException;
import com.careerflow.repository.InterviewRepository;
import com.careerflow.repository.JobApplicationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class InterviewService {

    private final InterviewRepository interviewRepository;
    private final JobApplicationRepository applicationRepository;

    public InterviewService(
            InterviewRepository interviewRepository,
            JobApplicationRepository applicationRepository
    ) {
        this.interviewRepository = interviewRepository;
        this.applicationRepository = applicationRepository;
    }

    public InterviewResponse create(
            UUID applicationId,
            UUID userId,
            InterviewRequest request
    ) {
        JobApplication application = applicationRepository
                .findByIdAndUserId(applicationId, userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Job application not found"
                ));

        Interview interview = new Interview();
        interview.setApplication(application);

        applyRequest(interview, request);

        return toResponse(interviewRepository.save(interview));
    }

    @Transactional(readOnly = true)
    public List<InterviewResponse> findAll(UUID userId) {
        return interviewRepository.findAllForUser(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<InterviewResponse> findUpcoming(UUID userId) {
        return interviewRepository.findUpcomingForUser(userId, Instant.now())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public InterviewResponse findById(UUID interviewId, UUID userId) {
        return toResponse(getOwnedInterview(interviewId, userId));
    }

    public InterviewResponse update(
            UUID interviewId,
            UUID userId,
            InterviewRequest request
    ) {
        Interview interview = getOwnedInterview(interviewId, userId);

        applyRequest(interview, request);

        return toResponse(interviewRepository.save(interview));
    }

    public void delete(UUID interviewId, UUID userId) {
        Interview interview = getOwnedInterview(interviewId, userId);
        interviewRepository.delete(interview);
    }

    private Interview getOwnedInterview(UUID interviewId, UUID userId) {
        return interviewRepository.findOwnedInterview(interviewId, userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Interview not found"
                ));
    }

    private void applyRequest(
            Interview interview,
            InterviewRequest request
    ) {
        interview.setInterviewRound(request.interviewRound());
        interview.setInterviewDateTime(request.interviewDateTime());
        interview.setInterviewType(request.interviewType());
        interview.setMeetingUrl(request.meetingUrl());
        interview.setLocation(request.location());
        interview.setNotes(request.notes());
    }

    private InterviewResponse toResponse(Interview interview) {
        JobApplication application = interview.getApplication();

        return new InterviewResponse(
                interview.getId(),
                application.getId(),
                application.getCompanyName(),
                application.getJobTitle(),
                interview.getInterviewRound(),
                interview.getInterviewDateTime(),
                interview.getInterviewType(),
                interview.getMeetingUrl(),
                interview.getLocation(),
                interview.getNotes(),
                interview.getCreatedAt()
        );
    }
}