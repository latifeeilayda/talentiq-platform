package com.talentiq.platform.dto.application;

import com.talentiq.platform.entity.ApplicationStatus;
import java.time.Instant;
import java.util.Set;

public record ApplicationResponse(
        Long id,
        Long jobId,
        String jobTitle,
        String companyName,
        Long candidateId,
        String candidateName,
        String candidateEmail,
        ApplicationStatus status,
        double matchScore,
        String insight,
        Set<String> candidateSkills,
        Instant appliedAt,
        Instant updatedAt
) {}
