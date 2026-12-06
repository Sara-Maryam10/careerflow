package com.careerflow.controller;

import com.careerflow.dto.InterviewRequest;
import com.careerflow.dto.InterviewResponse;
import com.careerflow.entity.User;
import com.careerflow.exception.ResourceNotFoundException;
import com.careerflow.repository.UserRepository;
import com.careerflow.service.InterviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class InterviewController {

    private final InterviewService interviewService;
    private final UserRepository userRepository;

    public InterviewController(
            InterviewService interviewService,
            UserRepository userRepository
    ) {
        this.interviewService = interviewService;
        this.userRepository = userRepository;
    }

    @PostMapping("/applications/{applicationId}/interviews")
    public ResponseEntity<InterviewResponse> create(
            @PathVariable UUID applicationId,
            @Valid @RequestBody InterviewRequest request,
            Authentication authentication
    ) {
        UUID userId = getCurrentUserId(authentication);

        InterviewResponse response = interviewService.create(
                applicationId,
                userId,
                request
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/interviews")
    public ResponseEntity<List<InterviewResponse>> findAll(
            Authentication authentication
    ) {
        UUID userId = getCurrentUserId(authentication);

        return ResponseEntity.ok(interviewService.findAll(userId));
    }

    @GetMapping("/interviews/upcoming")
    public ResponseEntity<List<InterviewResponse>> findUpcoming(
            Authentication authentication
    ) {
        UUID userId = getCurrentUserId(authentication);

        return ResponseEntity.ok(interviewService.findUpcoming(userId));
    }

    @GetMapping("/interviews/{interviewId}")
    public ResponseEntity<InterviewResponse> findById(
            @PathVariable UUID interviewId,
            Authentication authentication
    ) {
        UUID userId = getCurrentUserId(authentication);

        return ResponseEntity.ok(
                interviewService.findById(interviewId, userId)
        );
    }

    @PutMapping("/interviews/{interviewId}")
    public ResponseEntity<InterviewResponse> update(
            @PathVariable UUID interviewId,
            @Valid @RequestBody InterviewRequest request,
            Authentication authentication
    ) {
        UUID userId = getCurrentUserId(authentication);

        return ResponseEntity.ok(
                interviewService.update(interviewId, userId, request)
        );
    }

    @DeleteMapping("/interviews/{interviewId}")
    public ResponseEntity<Void> delete(
            @PathVariable UUID interviewId,
            Authentication authentication
    ) {
        UUID userId = getCurrentUserId(authentication);

        interviewService.delete(interviewId, userId);

        return ResponseEntity.noContent().build();
    }

    private UUID getCurrentUserId(Authentication authentication) {
        User user = userRepository.findByEmailIgnoreCase(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Authenticated user not found"
                ));

        return user.getId();
    }
}