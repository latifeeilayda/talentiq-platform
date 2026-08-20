package com.talentiq.platform.repository;

import com.talentiq.platform.entity.AssessmentResult;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AssessmentResultRepository extends JpaRepository<AssessmentResult, Long> {
    Optional<AssessmentResult> findByCandidateId(Long candidateId);
}
