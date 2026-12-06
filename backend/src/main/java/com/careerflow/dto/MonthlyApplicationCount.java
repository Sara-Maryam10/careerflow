package com.careerflow.dto;

public record MonthlyApplicationCount(
        int year,
        int month,
        String label,
        long count
) {}