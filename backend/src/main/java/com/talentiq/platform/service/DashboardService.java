package com.talentiq.platform.service;

import com.talentiq.platform.dto.application.ApplicationResponse;
import com.talentiq.platform.dto.dashboard.DashboardSummaryResponse;
import com.talentiq.platform.entity.ApplicationStatus;
import com.talentiq.platform.entity.CandidateProfile;
import com.talentiq.platform.entity.JobApplication;
import com.talentiq.platform.entity.Role;
import com.talentiq.platform.entity.User;
import com.talentiq.platform.exception.NotFoundException;
import com.talentiq.platform.repository.JobApplicationRepository;
import com.talentiq.platform.repository.JobPostRepository;
import com.talentiq.platform.repository.UserRepository;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private final UserRepository userRepository;
    private final JobPostRepository jobRepository;
    private final JobApplicationRepository applicationRepository;
    private final CandidateService candidateService;
    private final ApplicationService applicationService;

    public DashboardService(UserRepository userRepository, JobPostRepository jobRepository,
                            JobApplicationRepository applicationRepository, CandidateService candidateService,
                            ApplicationService applicationService) {
        this.userRepository = userRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.candidateService = candidateService;
        this.applicationService = applicationService;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse summary(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new NotFoundException("User not found"));
        return user.getRole() == Role.CANDIDATE ? candidateSummary(email) : recruiterSummary(email);
    }

    private DashboardSummaryResponse candidateSummary(String email) {
        CandidateProfile candidate = candidateService.findMine(email);
        List<JobApplication> applications = applicationRepository
                .findAllByCandidateUserEmailIgnoreCaseOrderByAppliedAtDesc(email);
        double average = applications.stream().mapToDouble(JobApplication::getMatchScore).average().orElse(0.0);
        Map<String, Object> metrics = new LinkedHashMap<>();
        metrics.put("profileCompletion", candidateService.toResponse(candidate).profileCompletion());
        metrics.put("availableJobs", jobRepository.countByActiveTrue());
        metrics.put("applications", applications.size());
        metrics.put("averageMatchScore", round(average));
        metrics.put("recentApplications", applications.stream().limit(5)
                .map(applicationService::toResponse).toList());
        return new DashboardSummaryResponse("CANDIDATE", metrics);
    }

    private DashboardSummaryResponse recruiterSummary(String email) {
        List<JobApplication> applications = applicationRepository
                .findAllByJobPostCreatedByEmailIgnoreCaseOrderByAppliedAtDesc(email);
        Map<String, Long> distribution = new LinkedHashMap<>();
        Arrays.stream(ApplicationStatus.values()).forEach(status -> distribution.put(status.name(),
                applications.stream().filter(application -> application.getStatus() == status).count()));
        double average = applications.stream().mapToDouble(JobApplication::getMatchScore).average().orElse(0.0);
        long activeJobs = jobRepository.findAllByCreatedByEmailIgnoreCaseOrderByCreatedAtDesc(email)
                .stream().filter(job -> job.isActive()).count();
        Map<String, Object> metrics = new LinkedHashMap<>();
        metrics.put("activeJobs", activeJobs);
        metrics.put("totalApplications", applications.size());
        metrics.put("shortlisted", distribution.get(ApplicationStatus.SHORTLISTED.name()));
        metrics.put("hired", distribution.get(ApplicationStatus.HIRED.name()));
        metrics.put("averageMatchScore", round(average));
        metrics.put("statusDistribution", distribution);
        metrics.put("recentApplications", applications.stream().limit(8)
                .map(applicationService::toResponse).toList());
        return new DashboardSummaryResponse("RECRUITER", metrics);
    }

    private double round(double value) { return Math.round(value * 10.0) / 10.0; }
}
