package com.talentiq.platform.service;

import com.talentiq.platform.dto.job.JobRequest;
import com.talentiq.platform.dto.job.JobResponse;
import com.talentiq.platform.entity.JobPost;
import com.talentiq.platform.entity.User;
import com.talentiq.platform.exception.NotFoundException;
import com.talentiq.platform.repository.JobPostRepository;
import com.talentiq.platform.repository.UserRepository;
import java.util.List;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class JobService {

    private final JobPostRepository jobRepository;
    private final UserRepository userRepository;

    public JobService(JobPostRepository jobRepository, UserRepository userRepository) {
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<JobResponse> getActiveJobs() {
        return jobRepository.findAllByActiveTrueOrderByCreatedAtDesc().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<JobResponse> getRecruiterJobs(String email) {
        return jobRepository.findAllByCreatedByEmailIgnoreCaseOrderByCreatedAtDesc(email)
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public JobResponse getById(Long id) { return toResponse(findById(id)); }

    @Transactional
    public JobResponse create(String email, JobRequest request) {
        User creator = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new NotFoundException("Recruiter not found"));
        JobPost job = new JobPost();
        apply(job, request);
        job.setCreatedBy(creator);
        return toResponse(jobRepository.save(job));
    }

    @Transactional
    public JobResponse update(String email, Long id, JobRequest request) {
        JobPost job = findOwned(email, id);
        apply(job, request);
        return toResponse(jobRepository.save(job));
    }

    @Transactional
    public JobResponse setActive(String email, Long id, boolean active) {
        JobPost job = findOwned(email, id);
        job.setActive(active);
        return toResponse(jobRepository.save(job));
    }

    JobPost findById(Long id) {
        return jobRepository.findById(id).orElseThrow(() -> new NotFoundException("Job post not found"));
    }

    private JobPost findOwned(String email, Long id) {
        JobPost job = findById(id);
        if (!job.getCreatedBy().getEmail().equalsIgnoreCase(email)) {
            throw new AccessDeniedException("Only the job owner can update this job");
        }
        return job;
    }

    private void apply(JobPost job, JobRequest request) {
        job.setTitle(request.title().trim());
        job.setCompanyName(request.companyName().trim());
        job.setDescription(request.description().trim());
        job.setLocation(clean(request.location()));
        job.setEmploymentType(request.employmentType());
        job.setRemoteAllowed(request.remoteAllowed());
        job.setMinYearsExperience(request.minYearsExperience());
        job.setMinimumEducation(clean(request.minimumEducation()));
        job.setRequiredLanguage(clean(request.requiredLanguage()));
        job.setActive(request.active());
        job.setRequiredSkills(CandidateService.normalizeSet(request.requiredSkills()));
        job.setPreferredSkills(CandidateService.normalizeSet(request.preferredSkills()));
    }

    public JobResponse toResponse(JobPost job) {
        return new JobResponse(job.getId(), job.getTitle(), job.getCompanyName(), job.getDescription(),
                job.getLocation(), job.getEmploymentType(), job.isRemoteAllowed(), job.getMinYearsExperience(),
                job.getMinimumEducation(), job.getRequiredLanguage(), job.isActive(), job.getRequiredSkills(),
                job.getPreferredSkills(), job.getCreatedBy().getFullName(), job.getCreatedAt());
    }

    private String clean(String value) { return value == null ? null : value.trim(); }
}
