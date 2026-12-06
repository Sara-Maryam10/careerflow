package com.careerflow.dto;

import com.careerflow.enums.EmploymentType;
import com.careerflow.enums.WorkArrangement;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

public record JobApplicationRequest(

        @NotBlank
        @Size(max = 150)
        String companyName,

        @NotBlank
        @Size(max = 150)
        String jobTitle,

        String jobDescription,

        @Size(max = 150)
        String location,

        EmploymentType employmentType,

        WorkArrangement workArrangement,

        @NotNull
        @PastOrPresent
        LocalDate applicationDate,

        @Size(max = 2048)
        String jobUrl,

        @DecimalMin("0.0")
        @Digits(integer = 10, fraction = 2)
        BigDecimal salaryExpectation,

        String notes
) {}