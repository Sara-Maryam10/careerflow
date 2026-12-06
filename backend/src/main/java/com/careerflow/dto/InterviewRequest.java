package com.careerflow.dto;

import com.careerflow.enums.InterviewType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public record InterviewRequest(

        @NotBlank
        @Size(max = 100)
        String interviewRound,

        @NotNull
        Instant interviewDateTime,

        InterviewType interviewType,

        @Size(max = 2048)
        String meetingUrl,

        @Size(max = 255)
        String location,

        String notes
) {}