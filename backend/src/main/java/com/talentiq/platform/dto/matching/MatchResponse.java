package com.talentiq.platform.dto.matching;

import java.util.Set;

public record MatchResponse(
        Long jobId,
        Long candidateId,
        double score,
        double requiredSkillsScore,
        double preferredSkillsScore,
        double experienceScore,
        double educationScore,
        double languageScore,
        double workPreferenceScore,
        Set<String> matchedSkills,
        Set<String> missingRequiredSkills,
        String insight
) {}
