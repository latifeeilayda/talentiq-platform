package com.talentiq.platform.service;

import com.talentiq.platform.dto.matching.MatchResponse;
import com.talentiq.platform.entity.CandidateProfile;
import com.talentiq.platform.entity.JobPost;
import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.Set;
import org.springframework.stereotype.Service;

@Service
public class MatchingService {

    private static final double REQUIRED_WEIGHT = 45.0;
    private static final double PREFERRED_WEIGHT = 15.0;
    private static final double EXPERIENCE_WEIGHT = 15.0;
    private static final double EDUCATION_WEIGHT = 10.0;
    private static final double LANGUAGE_WEIGHT = 5.0;
    private static final double WORK_PREFERENCE_WEIGHT = 10.0;

    public MatchResponse calculate(CandidateProfile candidate, JobPost job) {
        Set<String> candidateSkills = normalized(candidate.getSkills());
        Set<String> required = normalized(job.getRequiredSkills());
        Set<String> preferred = normalized(job.getPreferredSkills());

        Set<String> matchedRequired = intersection(candidateSkills, required);
        Set<String> matchedPreferred = intersection(candidateSkills, preferred);
        Set<String> missingRequired = new LinkedHashSet<>(required);
        missingRequired.removeAll(candidateSkills);

        double requiredScore = ratio(matchedRequired.size(), required.size()) * REQUIRED_WEIGHT;
        double preferredScore = ratio(matchedPreferred.size(), preferred.size()) * PREFERRED_WEIGHT;
        double experienceScore = job.getMinYearsExperience() == 0
                ? EXPERIENCE_WEIGHT
                : Math.min(1.0, candidate.getYearsExperience() / (double) job.getMinYearsExperience()) * EXPERIENCE_WEIGHT;
        double educationScore = educationMatches(candidate.getEducationLevel(), job.getMinimumEducation())
                ? EDUCATION_WEIGHT : 0.0;
        double languageScore = languageMatches(candidate, job.getRequiredLanguage()) ? LANGUAGE_WEIGHT : 0.0;
        double preferenceScore = workPreferenceMatches(candidate, job) ? WORK_PREFERENCE_WEIGHT : 0.0;

        double score = round(requiredScore + preferredScore + experienceScore + educationScore
                + languageScore + preferenceScore);
        LinkedHashSet<String> allMatched = new LinkedHashSet<>(matchedRequired);
        allMatched.addAll(matchedPreferred);
        String insight = insight(score, matchedRequired.size(), required.size(), missingRequired);

        return new MatchResponse(job.getId(), candidate.getId(), score, round(requiredScore),
                round(preferredScore), round(experienceScore), round(educationScore), round(languageScore),
                round(preferenceScore), allMatched, missingRequired, insight);
    }

    private String insight(double score, int matchedRequired, int totalRequired, Set<String> missing) {
        String strength = score >= 80 ? "Strong match" : score >= 60 ? "Potential match" : "Developing match";
        String coverage = totalRequired == 0 ? "No mandatory skills were specified."
                : "Matches " + matchedRequired + " of " + totalRequired + " required skills.";
        String gap = missing.isEmpty() ? " No critical skill gaps were detected."
                : " Main gaps: " + String.join(", ", missing.stream().limit(3).toList()) + ".";
        return strength + ". " + coverage + gap;
    }

    private boolean educationMatches(String candidateEducation, String requiredEducation) {
        if (!hasText(requiredEducation)) return true;
        if (!hasText(candidateEducation)) return false;
        return educationRank(candidateEducation) >= educationRank(requiredEducation);
    }

    private int educationRank(String value) {
        String normalized = value.toLowerCase(Locale.ROOT);
        if (normalized.contains("phd") || normalized.contains("doctor")) return 5;
        if (normalized.contains("master") || normalized.contains("yüksek")) return 4;
        if (normalized.contains("bachelor") || normalized.contains("lisans")) return 3;
        if (normalized.contains("associate") || normalized.contains("ön lisans")) return 2;
        if (normalized.contains("high school") || normalized.contains("lise")) return 1;
        return 0;
    }

    private boolean languageMatches(CandidateProfile candidate, String requiredLanguage) {
        if (!hasText(requiredLanguage)) return true;
        String required = requiredLanguage.toLowerCase(Locale.ROOT);
        if (required.contains("english") || required.contains("ingiliz")) {
            return hasText(candidate.getEnglishLevel())
                    && !candidate.getEnglishLevel().equalsIgnoreCase("beginner");
        }
        return candidate.getLanguages().stream().anyMatch(language -> language.equalsIgnoreCase(requiredLanguage));
    }

    private boolean workPreferenceMatches(CandidateProfile candidate, JobPost job) {
        if (!job.isRemoteAllowed()) return true;
        return candidate.isRemotePreferred() || !hasText(candidate.getLocation()) || !hasText(job.getLocation())
                || candidate.getLocation().equalsIgnoreCase(job.getLocation());
    }

    private double ratio(int match, int total) { return total == 0 ? 1.0 : match / (double) total; }
    private double round(double value) { return Math.round(value * 10.0) / 10.0; }
    private boolean hasText(String value) { return value != null && !value.isBlank(); }

    private Set<String> normalized(Set<String> values) {
        LinkedHashSet<String> result = new LinkedHashSet<>();
        if (values != null) values.stream().filter(this::hasText)
                .map(value -> value.trim().toLowerCase(Locale.ROOT)).forEach(result::add);
        return result;
    }

    private Set<String> intersection(Set<String> left, Set<String> right) {
        LinkedHashSet<String> result = new LinkedHashSet<>(left);
        result.retainAll(right);
        return result;
    }
}
