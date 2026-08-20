package com.talentiq.platform.service;

import com.talentiq.platform.dto.assessment.AssessmentAnswer;
import com.talentiq.platform.dto.assessment.AssessmentQuestion;
import com.talentiq.platform.dto.assessment.AssessmentResponse;
import com.talentiq.platform.dto.assessment.AssessmentSubmitRequest;
import com.talentiq.platform.entity.AssessmentResult;
import com.talentiq.platform.entity.CandidateProfile;
import com.talentiq.platform.exception.BadRequestException;
import com.talentiq.platform.exception.NotFoundException;
import com.talentiq.platform.repository.AssessmentResultRepository;
import com.talentiq.platform.repository.CandidateProfileRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AssessmentService {

    public static final String PROBLEM_SOLVING = "problemSolving";
    public static final String TEAMWORK = "teamwork";
    public static final String COMMUNICATION = "communication";
    public static final String ADAPTABILITY = "adaptability";
    public static final String LEADERSHIP = "leadership";
    public static final String LEARNING_AGILITY = "learningAgility";

    private final AssessmentResultRepository resultRepository;
    private final CandidateProfileRepository candidateRepository;

    public AssessmentService(AssessmentResultRepository resultRepository,
                             CandidateProfileRepository candidateRepository) {
        this.resultRepository = resultRepository;
        this.candidateRepository = candidateRepository;
    }

    public List<AssessmentQuestion> questions() {
        return List.of(
                new AssessmentQuestion(PROBLEM_SOLVING, "Problem solving",
                        "I break complex problems into smaller, testable steps."),
                new AssessmentQuestion(TEAMWORK, "Teamwork",
                        "I actively support teammates and share information."),
                new AssessmentQuestion(COMMUNICATION, "Communication",
                        "I adapt my message to the audience and communicate clearly."),
                new AssessmentQuestion(ADAPTABILITY, "Adaptability",
                        "I remain effective when priorities or conditions change."),
                new AssessmentQuestion(LEADERSHIP, "Leadership",
                        "I take ownership and help others move toward a shared goal."),
                new AssessmentQuestion(LEARNING_AGILITY, "Learning agility",
                        "I quickly apply lessons from new experiences and feedback."));
    }

    @Transactional
    public AssessmentResponse submit(String email, AssessmentSubmitRequest request) {
        CandidateProfile candidate = candidateRepository.findByUserEmailIgnoreCase(email)
                .orElseThrow(() -> new NotFoundException("Candidate profile not found"));
        Map<String, Integer> answers = new LinkedHashMap<>();
        for (AssessmentAnswer answer : request.answers()) {
            answers.put(normalizeCategory(answer.category()), answer.score());
        }
        List<String> required = List.of(PROBLEM_SOLVING, TEAMWORK, COMMUNICATION,
                ADAPTABILITY, LEADERSHIP, LEARNING_AGILITY);
        if (!answers.keySet().containsAll(required)) {
            throw new BadRequestException("All six assessment questions must be answered");
        }

        AssessmentResult result = resultRepository.findByCandidateId(candidate.getId())
                .orElseGet(AssessmentResult::new);
        result.setCandidate(candidate);
        result.setProblemSolving(toPercent(answers.get(PROBLEM_SOLVING)));
        result.setTeamwork(toPercent(answers.get(TEAMWORK)));
        result.setCommunication(toPercent(answers.get(COMMUNICATION)));
        result.setAdaptability(toPercent(answers.get(ADAPTABILITY)));
        result.setLeadership(toPercent(answers.get(LEADERSHIP)));
        result.setLearningAgility(toPercent(answers.get(LEARNING_AGILITY)));
        return toResponse(resultRepository.save(result));
    }

    @Transactional(readOnly = true)
    public AssessmentResponse getMine(String email) {
        CandidateProfile candidate = candidateRepository.findByUserEmailIgnoreCase(email)
                .orElseThrow(() -> new NotFoundException("Candidate profile not found"));
        return resultRepository.findByCandidateId(candidate.getId()).map(this::toResponse).orElse(null);
    }

    @Transactional(readOnly = true)
    public AssessmentResponse getForCandidate(Long candidateId) {
        return resultRepository.findByCandidateId(candidateId).map(this::toResponse)
                .orElseThrow(() -> new NotFoundException("Assessment result not found"));
    }

    AssessmentResponse findOptional(Long candidateId) {
        return resultRepository.findByCandidateId(candidateId).map(this::toResponse).orElse(null);
    }

    public AssessmentResponse toResponse(AssessmentResult result) {
        double overall = (result.getProblemSolving() + result.getTeamwork() + result.getCommunication()
                + result.getAdaptability() + result.getLeadership() + result.getLearningAgility()) / 6.0;
        return new AssessmentResponse(result.getProblemSolving(), result.getTeamwork(),
                result.getCommunication(), result.getAdaptability(), result.getLeadership(),
                result.getLearningAgility(), Math.round(overall * 10.0) / 10.0, result.getCompletedAt());
    }

    private int toPercent(int score) { return score * 20; }

    private String normalizeCategory(String category) {
        String compact = category.replace("_", "").replace("-", "").toLowerCase(Locale.ROOT);
        return switch (compact) {
            case "problemsolving" -> PROBLEM_SOLVING;
            case "teamwork" -> TEAMWORK;
            case "communication" -> COMMUNICATION;
            case "adaptability" -> ADAPTABILITY;
            case "leadership" -> LEADERSHIP;
            case "learningagility" -> LEARNING_AGILITY;
            default -> throw new BadRequestException("Unknown assessment category: " + category);
        };
    }
}
