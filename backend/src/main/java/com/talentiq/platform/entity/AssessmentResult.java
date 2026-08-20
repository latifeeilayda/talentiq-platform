package com.talentiq.platform.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "assessment_results")
public class AssessmentResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "candidate_id", nullable = false, unique = true)
    private CandidateProfile candidate;

    @Column(nullable = false)
    private int problemSolving;
    @Column(nullable = false)
    private int teamwork;
    @Column(nullable = false)
    private int communication;
    @Column(nullable = false)
    private int adaptability;
    @Column(nullable = false)
    private int leadership;
    @Column(nullable = false)
    private int learningAgility;

    @Column(nullable = false)
    private Instant completedAt;

    @PrePersist
    @PreUpdate
    void onSave() { completedAt = Instant.now(); }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public CandidateProfile getCandidate() { return candidate; }
    public void setCandidate(CandidateProfile candidate) { this.candidate = candidate; }
    public int getProblemSolving() { return problemSolving; }
    public void setProblemSolving(int problemSolving) { this.problemSolving = problemSolving; }
    public int getTeamwork() { return teamwork; }
    public void setTeamwork(int teamwork) { this.teamwork = teamwork; }
    public int getCommunication() { return communication; }
    public void setCommunication(int communication) { this.communication = communication; }
    public int getAdaptability() { return adaptability; }
    public void setAdaptability(int adaptability) { this.adaptability = adaptability; }
    public int getLeadership() { return leadership; }
    public void setLeadership(int leadership) { this.leadership = leadership; }
    public int getLearningAgility() { return learningAgility; }
    public void setLearningAgility(int learningAgility) { this.learningAgility = learningAgility; }
    public Instant getCompletedAt() { return completedAt; }
}
