package com.careerflow.repository;

import com.careerflow.entity.JobApplication;
import com.careerflow.enums.ApplicationStatus;
import com.careerflow.enums.EmploymentType;

import org.springframework.data.jpa.domain.Specification;

public class JobApplicationSpecification {

    public static Specification<JobApplication> filter(
            String search,
            ApplicationStatus status,
            EmploymentType employmentType,
            java.util.UUID userId
    ) {
        return (root, query, cb) -> {

            var predicate = cb.equal(
                    root.get("user").get("id"), userId
            );

            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";

                var company = cb.like(
                        cb.lower(root.get("companyName")), pattern
                );

                var title = cb.like(
                        cb.lower(root.get("jobTitle")), pattern
                );

                predicate = cb.and(
                        predicate,
                        cb.or(company, title)
                );
            }

            if (status != null) {
                predicate = cb.and(
                        predicate,
                        cb.equal(root.get("status"), status)
                );
            }

            if (employmentType != null) {
                predicate = cb.and(
                        predicate,
                        cb.equal(root.get("employmentType"), employmentType)
                );
            }

            return predicate;
        };
    }
}