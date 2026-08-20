package com.talentiq.platform.repository;

import com.talentiq.platform.entity.CvDocument;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CvDocumentRepository extends JpaRepository<CvDocument, Long> {
    Optional<CvDocument> findByCandidateId(Long candidateId);
    boolean existsByCandidateId(Long candidateId);
}
