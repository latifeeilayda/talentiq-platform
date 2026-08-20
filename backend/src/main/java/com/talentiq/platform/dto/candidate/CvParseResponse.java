package com.talentiq.platform.dto.candidate;

import java.util.Set;

public record CvParseResponse(
        String fileName,
        String detectedEmail,
        String detectedPhone,
        Set<String> detectedSkills,
        int extractedCharacterCount,
        String message
) {}
