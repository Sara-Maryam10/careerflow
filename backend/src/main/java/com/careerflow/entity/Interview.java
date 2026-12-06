package com.careerflow.entity;

import com.careerflow.enums.InterviewType;
import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
        name = "interviews",
        indexes = {
                @Index(name = "idx_interviews_application",
                        columnList = "application_id"),
                @Index(name = "idx_interviews_datetime",
                        columnList = "interview_date_time")
        }
)
public class Interview {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false)
    private JobApplication application;

    @Column(name = "interview_round", nullable = false, length = 100)
    private String interviewRound;

    @Column(name = "interview_date_time", nullable = false)
    private Instant interviewDateTime;

    @Enumerated(EnumType.STRING)
    @Column(name = "interview_type", length = 30)
    private InterviewType interviewType;

    @Column(name = "meeting_url", length = 2048)
    private String meetingUrl;

    @Column(length = 255)
    private String location;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = Instant.now();
    }

    public UUID getId() { return id; }

    public JobApplication getApplication() { return application; }
    public void setApplication(JobApplication application) {
        this.application = application;
    }

    public String getInterviewRound() { return interviewRound; }
    public void setInterviewRound(String interviewRound) {
        this.interviewRound = interviewRound;
    }

    public Instant getInterviewDateTime() { return interviewDateTime; }
    public void setInterviewDateTime(Instant interviewDateTime) {
        this.interviewDateTime = interviewDateTime;
    }

    public InterviewType getInterviewType() { return interviewType; }
    public void setInterviewType(InterviewType interviewType) {
        this.interviewType = interviewType;
    }

    public String getMeetingUrl() { return meetingUrl; }
    public void setMeetingUrl(String meetingUrl) {
        this.meetingUrl = meetingUrl;
    }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public Instant getCreatedAt() { return createdAt; }
}