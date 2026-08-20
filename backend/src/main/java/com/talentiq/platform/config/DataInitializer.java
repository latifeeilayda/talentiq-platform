package com.talentiq.platform.config;

import com.talentiq.platform.dto.matching.MatchResponse;
import com.talentiq.platform.entity.ApplicationStatus;
import com.talentiq.platform.entity.AssessmentResult;
import com.talentiq.platform.entity.CandidateProfile;
import com.talentiq.platform.entity.EmploymentType;
import com.talentiq.platform.entity.JobApplication;
import com.talentiq.platform.entity.JobPost;
import com.talentiq.platform.entity.Role;
import com.talentiq.platform.entity.User;
import com.talentiq.platform.repository.AssessmentResultRepository;
import com.talentiq.platform.repository.CandidateProfileRepository;
import com.talentiq.platform.repository.JobApplicationRepository;
import com.talentiq.platform.repository.JobPostRepository;
import com.talentiq.platform.repository.UserRepository;
import com.talentiq.platform.service.MatchingService;
import java.util.LinkedHashSet;
import java.util.Set;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateRepository;
    private final JobPostRepository jobRepository;
    private final JobApplicationRepository applicationRepository;
    private final AssessmentResultRepository assessmentRepository;
    private final PasswordEncoder passwordEncoder;
    private final MatchingService matchingService;
    private final boolean enabled;

    public DataInitializer(UserRepository userRepository, CandidateProfileRepository candidateRepository,
                           JobPostRepository jobRepository, JobApplicationRepository applicationRepository,
                           AssessmentResultRepository assessmentRepository, PasswordEncoder passwordEncoder,
                           MatchingService matchingService, @Value("${app.seed.enabled:true}") boolean enabled) {
        this.userRepository = userRepository;
        this.candidateRepository = candidateRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.assessmentRepository = assessmentRepository;
        this.passwordEncoder = passwordEncoder;
        this.matchingService = matchingService;
        this.enabled = enabled;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!enabled || userRepository.count() > 0) return;

        User recruiter = user("Demo Recruiter", "recruiter@talentiq.dev", "Recruiter123!", Role.RECRUITER);
        User candidateUser = user("İlayda Işın", "candidate@talentiq.dev", "Candidate123!", Role.CANDIDATE);
        User secondUser = user("Selin Aras", "selin@talentiq.dev", "Candidate123!", Role.CANDIDATE);

        CandidateProfile candidate = candidate(candidateUser, "Java & IoT Security Researcher",
                "Antalya", 3, "Master's Degree", "Advanced", true,
                Set.of("java", "spring boot", "react", "docker", "postgresql", "python", "machine learning"));
        CandidateProfile second = candidate(secondUser, "Frontend Product Developer",
                "Istanbul", 4, "Bachelor's Degree", "Upper Intermediate", true,
                Set.of("react", "typescript", "javascript", "figma", "tailwind css", "git"));

        JobPost backend = job(recruiter, "Java Backend Developer", "Nova People Labs",
                "Build secure HR technology services and candidate intelligence APIs.", "Istanbul",
                true, 2, Set.of("java", "spring boot", "postgresql", "docker"),
                Set.of("react", "microservices", "redis"));
        JobPost fullstack = job(recruiter, "Full-Stack Product Engineer", "Nova People Labs",
                "Develop recruiter workflows, matching experiences and analytics dashboards.", "Remote",
                true, 3, Set.of("react", "typescript", "java"), Set.of("docker", "figma", "sql"));
        job(recruiter, "Data & ML Intern", "Nova People Labs",
                "Explore candidate-job matching features and transparent talent analytics.", "Ankara",
                true, 0, Set.of("python", "sql"), Set.of("machine learning", "pandas", "power bi"));

        apply(candidate, backend, ApplicationStatus.SHORTLISTED);
        apply(candidate, fullstack, ApplicationStatus.SCREENING);
        apply(second, fullstack, ApplicationStatus.INTERVIEW);
        assessment(candidate, 90, 80, 80, 100, 70, 90);
        assessment(second, 75, 90, 85, 85, 75, 80);
    }

    private User user(String name, String email, String password, Role role) {
        User user = new User();
        user.setFullName(name);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(role);
        return userRepository.save(user);
    }

    private CandidateProfile candidate(User user, String headline, String location, int years,
                                       String education, String english, boolean remote, Set<String> skills) {
        CandidateProfile profile = new CandidateProfile();
        profile.setUser(user);
        profile.setHeadline(headline);
        profile.setSummary("Curious, delivery-focused professional interested in responsible talent technology.");
        profile.setLocation(location);
        profile.setYearsExperience(years);
        profile.setEducationLevel(education);
        profile.setEnglishLevel(english);
        profile.setRemotePreferred(remote);
        profile.setSkills(new LinkedHashSet<>(skills));
        profile.setLanguages(new LinkedHashSet<>(Set.of("English", "Turkish")));
        return candidateRepository.save(profile);
    }

    private JobPost job(User recruiter, String title, String company, String description, String location,
                        boolean remote, int years, Set<String> required, Set<String> preferred) {
        JobPost job = new JobPost();
        job.setTitle(title);
        job.setCompanyName(company);
        job.setDescription(description);
        job.setLocation(location);
        job.setEmploymentType(EmploymentType.FULL_TIME);
        job.setRemoteAllowed(remote);
        job.setMinYearsExperience(years);
        job.setMinimumEducation("Bachelor's Degree");
        job.setRequiredLanguage("English");
        job.setActive(true);
        job.setRequiredSkills(new LinkedHashSet<>(required));
        job.setPreferredSkills(new LinkedHashSet<>(preferred));
        job.setCreatedBy(recruiter);
        return jobRepository.save(job);
    }

    private void apply(CandidateProfile candidate, JobPost job, ApplicationStatus status) {
        MatchResponse match = matchingService.calculate(candidate, job);
        JobApplication application = new JobApplication();
        application.setCandidate(candidate);
        application.setJobPost(job);
        application.setStatus(status);
        application.setMatchScore(match.score());
        application.setInsight(match.insight());
        applicationRepository.save(application);
    }

    private void assessment(CandidateProfile candidate, int problemSolving, int teamwork, int communication,
                            int adaptability, int leadership, int learningAgility) {
        AssessmentResult result = new AssessmentResult();
        result.setCandidate(candidate);
        result.setProblemSolving(problemSolving);
        result.setTeamwork(teamwork);
        result.setCommunication(communication);
        result.setAdaptability(adaptability);
        result.setLeadership(leadership);
        result.setLearningAgility(learningAgility);
        assessmentRepository.save(result);
    }
}
