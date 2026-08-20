package com.talentiq.platform.service;

import com.talentiq.platform.dto.application.ApplicationResponse;
import com.talentiq.platform.dto.matching.MatchResponse;
import com.talentiq.platform.entity.ApplicationStatus;
import com.talentiq.platform.entity.CandidateProfile;
import com.talentiq.platform.entity.JobApplication;
import com.talentiq.platform.entity.JobPost;
import com.talentiq.platform.exception.BadRequestException;
import com.talentiq.platform.exception.NotFoundException;
import com.talentiq.platform.repository.JobApplicationRepository;
import java.util.List;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ApplicationService {

    private final JobApplicationRepository applicationRepository;
    private final CandidateService candidateService;
    private final JobService jobService;
    private final MatchingService matchingService;

    public ApplicationService(JobApplicationRepository applicationRepository, CandidateService candidateService,
                              JobService jobService, MatchingService matchingService) {
        this.applicationRepository = applicationRepository;
        this.candidateService = candidateService;
        this.jobService = jobService;
        this.matchingService = matchingService;
    }

    @Transactional
    public ApplicationResponse apply(String email, Long jobId) {
        CandidateProfile candidate = candidateService.findMine(email);
        JobPost job = jobService.findById(jobId);
        if (!job.isActive()) throw new BadRequestException("This job is no longer accepting applications");
        if (applicationRepository.existsByCandidateIdAndJobPostId(candidate.getId(), jobId)) {
            throw new BadRequestException("You have already applied to this job");
        }
        MatchResponse match = matchingService.calculate(candidate, job);
        JobApplication application = new JobApplication();
        application.setCandidate(candidate);
        application.setJobPost(job);
        application.setStatus(ApplicationStatus.APPLIED);
        application.setMatchScore(match.score());
        application.setInsight(match.insight());
        return toResponse(applicationRepository.save(application));
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> getMine(String email) {
        return applicationRepository.findAllByCandidateUserEmailIgnoreCaseOrderByAppliedAtDesc(email)
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> getForJob(String recruiterEmail, Long jobId) {
        JobPost job = jobService.findById(jobId);
        verifyOwner(recruiterEmail, job);
        return applicationRepository.findAllByJobPostIdOrderByMatchScoreDesc(jobId)
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> getRecruiterApplications(String recruiterEmail) {
        return applicationRepository.findAllByJobPostCreatedByEmailIgnoreCaseOrderByAppliedAtDesc(recruiterEmail)
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public ApplicationResponse updateStatus(String recruiterEmail, Long applicationId, ApplicationStatus status) {
        JobApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new NotFoundException("Application not found"));
        verifyOwner(recruiterEmail, application.getJobPost());
        application.setStatus(status);
        return toResponse(applicationRepository.save(application));
    }

    @Transactional(readOnly = true)
    public MatchResponse preview(String email, Long jobId) {
        return matchingService.calculate(candidateService.findMine(email), jobService.findById(jobId));
    }

    private void verifyOwner(String email, JobPost job) {
        if (!job.getCreatedBy().getEmail().equalsIgnoreCase(email)) {
            throw new AccessDeniedException("You can only manage applications for your own jobs");
        }
    }

    public ApplicationResponse toResponse(JobApplication application) {
        return new ApplicationResponse(application.getId(), application.getJobPost().getId(),
                application.getJobPost().getTitle(), application.getJobPost().getCompanyName(),
                application.getCandidate().getId(), application.getCandidate().getUser().getFullName(),
                application.getCandidate().getUser().getEmail(), application.getStatus(),
                application.getMatchScore(), application.getInsight(), application.getCandidate().getSkills(),
                application.getAppliedAt(), application.getUpdatedAt());
    }
}
