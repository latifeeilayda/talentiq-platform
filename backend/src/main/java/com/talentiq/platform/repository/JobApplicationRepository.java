package com.talentiq.platform.repository;

import com.talentiq.platform.entity.ApplicationStatus;
import com.talentiq.platform.entity.JobApplication;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {
    boolean existsByCandidateIdAndJobPostId(Long candidateId, Long jobId);
    List<JobApplication> findAllByCandidateUserEmailIgnoreCaseOrderByAppliedAtDesc(String email);
    List<JobApplication> findAllByJobPostIdOrderByMatchScoreDesc(Long jobId);
    List<JobApplication> findAllByJobPostCreatedByEmailIgnoreCaseOrderByAppliedAtDesc(String email);
    long countByStatus(ApplicationStatus status);
}
