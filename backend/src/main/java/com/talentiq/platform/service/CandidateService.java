package com.talentiq.platform.service;

import com.talentiq.platform.dto.candidate.CandidateProfileRequest;
import com.talentiq.platform.dto.candidate.CandidateProfileResponse;
import com.talentiq.platform.entity.CandidateProfile;
import com.talentiq.platform.entity.CvDocument;
import com.talentiq.platform.exception.NotFoundException;
import com.talentiq.platform.repository.CandidateProfileRepository;
import com.talentiq.platform.repository.CvDocumentRepository;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CandidateService {

    private final CandidateProfileRepository candidateRepository;
    private final CvDocumentRepository cvRepository;
    private final AssessmentService assessmentService;

    public CandidateService(CandidateProfileRepository candidateRepository, CvDocumentRepository cvRepository,
                            AssessmentService assessmentService) {
        this.candidateRepository = candidateRepository;
        this.cvRepository = cvRepository;
        this.assessmentService = assessmentService;
    }

    @Transactional(readOnly = true)
    public CandidateProfileResponse getMine(String email) {
        return toResponse(findMine(email));
    }

    @Transactional(readOnly = true)
    public CandidateProfileResponse getById(Long id) {
        return toResponse(findById(id));
    }

    @Transactional(readOnly = true)
    public List<CandidateProfileResponse> getAll() {
        return candidateRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional
    public CandidateProfileResponse updateMine(String email, CandidateProfileRequest request) {
        CandidateProfile profile = findMine(email);
        profile.setHeadline(clean(request.headline()));
        profile.setSummary(clean(request.summary()));
        profile.setLocation(clean(request.location()));
        profile.setYearsExperience(request.yearsExperience());
        profile.setEducationLevel(clean(request.educationLevel()));
        profile.setEnglishLevel(clean(request.englishLevel()));
        profile.setRemotePreferred(request.remotePreferred());
        profile.setSkills(normalizeSet(request.skills()));
        profile.setLanguages(normalizeSet(request.languages()));
        profile.setCertifications(cleanSet(request.certifications()));
        return toResponse(candidateRepository.save(profile));
    }

    CandidateProfile findMine(String email) {
        return candidateRepository.findByUserEmailIgnoreCase(email)
                .orElseThrow(() -> new NotFoundException("Candidate profile not found"));
    }

    CandidateProfile findById(Long id) {
        return candidateRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Candidate profile not found"));
    }

    public CandidateProfileResponse toResponse(CandidateProfile profile) {
        CvDocument cv = cvRepository.findByCandidateId(profile.getId()).orElse(null);
        return new CandidateProfileResponse(profile.getId(), profile.getUser().getId(),
                profile.getUser().getFullName(), profile.getUser().getEmail(), profile.getHeadline(),
                profile.getSummary(), profile.getLocation(), profile.getYearsExperience(),
                profile.getEducationLevel(), profile.getEnglishLevel(), profile.isRemotePreferred(),
                profile.getSkills(), profile.getLanguages(), profile.getCertifications(), cv != null,
                cv == null ? null : cv.getOriginalFileName(), completion(profile, cv != null),
                profile.getUpdatedAt(), assessmentService.findOptional(profile.getId()));
    }

    private int completion(CandidateProfile profile, boolean hasCv) {
        int points = 10;
        if (hasText(profile.getHeadline())) points += 10;
        if (hasText(profile.getSummary())) points += 15;
        if (hasText(profile.getLocation())) points += 10;
        if (profile.getYearsExperience() > 0) points += 10;
        if (hasText(profile.getEducationLevel())) points += 10;
        if (hasText(profile.getEnglishLevel())) points += 10;
        if (!profile.getSkills().isEmpty()) points += 15;
        if (hasCv) points += 10;
        return Math.min(points, 100);
    }

    static Set<String> normalizeSet(Set<String> values) {
        LinkedHashSet<String> normalized = new LinkedHashSet<>();
        if (values == null) return normalized;
        values.stream().filter(CandidateService::hasText).map(String::trim)
                .map(value -> value.toLowerCase(Locale.ROOT)).forEach(normalized::add);
        return normalized;
    }

    static Set<String> cleanSet(Set<String> values) {
        LinkedHashSet<String> cleaned = new LinkedHashSet<>();
        if (values == null) return cleaned;
        values.stream().filter(CandidateService::hasText).map(String::trim).forEach(cleaned::add);
        return cleaned;
    }

    private static String clean(String value) { return value == null ? null : value.trim(); }
    private static boolean hasText(String value) { return value != null && !value.isBlank(); }
}
