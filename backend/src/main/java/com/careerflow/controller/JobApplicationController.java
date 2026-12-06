package com.careerflow.controller;

import com.careerflow.dto.JobApplicationRequest;
import com.careerflow.dto.JobApplicationResponse;
import com.careerflow.dto.PageResponse;
import com.careerflow.enums.ApplicationStatus;
import com.careerflow.enums.EmploymentType;
import com.careerflow.repository.UserRepository;
import com.careerflow.service.JobApplicationService;

import jakarta.validation.Valid;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/applications")
public class JobApplicationController {

    private static final Set<String> ALLOWED_SORT_FIELDS =
            Set.of("applicationDate", "companyName", "createdAt");

    private final JobApplicationService applicationService;
    private final UserRepository userRepository;

    public JobApplicationController(
            JobApplicationService applicationService,
            UserRepository userRepository
    ) {
        this.applicationService = applicationService;
        this.userRepository = userRepository;
    }

    private UUID getCurrentUserId(Authentication authentication) {
        return userRepository.findByEmailIgnoreCase(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Authenticated user not found"
                ))
                .getId();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public JobApplicationResponse create(
            @Valid @RequestBody JobApplicationRequest request,
            Authentication authentication
    ) {
        return applicationService.create(
                getCurrentUserId(authentication), request
        );
    }

    @GetMapping
    public PageResponse<JobApplicationResponse> findAll(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) ApplicationStatus status,
            @RequestParam(required = false) EmploymentType employmentType,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "applicationDate") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction,
            Authentication authentication
    ) {
        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid pagination parameters"
            );
        }

        if (!ALLOWED_SORT_FIELDS.contains(sortBy)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Unsupported sort field"
            );
        }

        PageRequest pageable = PageRequest.of(
                page,
                size,
                Sort.by(direction, sortBy)
        );

        return applicationService.findAll(
                getCurrentUserId(authentication),
                search,
                status,
                employmentType,
                pageable
        );
    }

    @GetMapping("/{id}")
    public JobApplicationResponse findById(
            @PathVariable UUID id,
            Authentication authentication
    ) {
        return applicationService.findById(
                getCurrentUserId(authentication), id
        );
    }

    @PutMapping("/{id}")
    public JobApplicationResponse update(
            @PathVariable UUID id,
            @Valid @RequestBody JobApplicationRequest request,
            Authentication authentication
    ) {
        return applicationService.update(
                getCurrentUserId(authentication), id, request
        );
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @PathVariable UUID id,
            Authentication authentication
    ) {
        applicationService.delete(
                getCurrentUserId(authentication), id
        );
    }
}