package com.talentiq.platform.repository;

import com.talentiq.platform.entity.CandidateProfile;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CandidateProfileRepository extends JpaRepository<CandidateProfile, Long> {
    Optional<CandidateProfile> findByUserEmailIgnoreCase(String email);
    Optional<CandidateProfile> findByUserId(Long userId);
}
