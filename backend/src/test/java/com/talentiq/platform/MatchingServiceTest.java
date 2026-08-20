package com.talentiq.platform;

import static org.assertj.core.api.Assertions.assertThat;

import com.talentiq.platform.dto.matching.MatchResponse;
import com.talentiq.platform.entity.CandidateProfile;
import com.talentiq.platform.entity.JobPost;
import com.talentiq.platform.service.MatchingService;
import java.util.LinkedHashSet;
import java.util.Set;
import org.junit.jupiter.api.Test;

class MatchingServiceTest {

    private final MatchingService matchingService = new MatchingService();

    @Test
    void calculatesTransparentWeightedScoreAndSkillGaps() {
        CandidateProfile candidate = new CandidateProfile();
        candidate.setId(7L);
        candidate.setSkills(new LinkedHashSet<>(Set.of("java", "spring boot", "docker", "mysql")));
        candidate.setYearsExperience(3);
        candidate.setEducationLevel("Bachelor's Degree");
        candidate.setEnglishLevel("Advanced");
        candidate.setRemotePreferred(true);

        JobPost job = new JobPost();
        job.setId(12L);
        job.setRequiredSkills(new LinkedHashSet<>(Set.of("java", "spring boot", "postgresql", "docker")));
        job.setPreferredSkills(new LinkedHashSet<>(Set.of("react", "microservices")));
        job.setMinYearsExperience(2);
        job.setMinimumEducation("Bachelor's Degree");
        job.setRequiredLanguage("English");
        job.setRemoteAllowed(true);

        MatchResponse result = matchingService.calculate(candidate, job);

        assertThat(result.score()).isEqualTo(73.8);
        assertThat(result.matchedSkills()).containsExactlyInAnyOrder("java", "spring boot", "docker");
        assertThat(result.missingRequiredSkills()).containsExactly("postgresql");
        assertThat(result.insight()).contains("Potential match");
    }

    @Test
    void givesFullPointsWhenJobHasNoExplicitRequirements() {
        CandidateProfile candidate = new CandidateProfile();
        candidate.setId(1L);
        JobPost job = new JobPost();
        job.setId(2L);

        MatchResponse result = matchingService.calculate(candidate, job);

        assertThat(result.score()).isEqualTo(100.0);
        assertThat(result.missingRequiredSkills()).isEmpty();
    }
}
