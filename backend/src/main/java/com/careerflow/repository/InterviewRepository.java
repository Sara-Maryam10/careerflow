package com.careerflow.repository;

import com.careerflow.entity.Interview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface InterviewRepository extends JpaRepository<Interview, UUID> {

    @Query("""
        SELECT i FROM Interview i
        WHERE i.id = :interviewId
        AND i.application.user.id = :userId
    """)
    Optional<Interview> findOwnedInterview(
            @Param("interviewId") UUID interviewId,
            @Param("userId") UUID userId
    );

    @Query("""
        SELECT i FROM Interview i
        WHERE i.application.user.id = :userId
        ORDER BY i.interviewDateTime ASC
    """)
    List<Interview> findAllForUser(@Param("userId") UUID userId);

    @Query("""
        SELECT i FROM Interview i
        WHERE i.application.user.id = :userId
        AND i.interviewDateTime >= :now
        ORDER BY i.interviewDateTime ASC
    """)
    List<Interview> findUpcomingForUser(
            @Param("userId") UUID userId,
            @Param("now") Instant now
    );

    @Query("""
    SELECT COUNT(i) FROM Interview i
    WHERE i.application.user.id = :userId
    AND i.interviewDateTime >= :now
""")
    long countUpcomingForUser(
            @Param("userId") UUID userId,
            @Param("now") Instant now
    );
}