package com.talentiq.platform.service;

import com.talentiq.platform.dto.candidate.CvParseResponse;
import com.talentiq.platform.entity.CandidateProfile;
import com.talentiq.platform.entity.CvDocument;
import com.talentiq.platform.exception.BadRequestException;
import com.talentiq.platform.repository.CandidateProfileRepository;
import com.talentiq.platform.repository.CvDocumentRepository;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ResumeParserService {

    private static final long MAX_SIZE = 10L * 1024 * 1024;
    private static final Pattern EMAIL = Pattern.compile("[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}", Pattern.CASE_INSENSITIVE);
    private static final Pattern PHONE = Pattern.compile("(?<!\\d)(?:\\+?\\d{1,3}[ .-]?)?(?:\\(?\\d{3}\\)?[ .-]?)?\\d{3}[ .-]?\\d{2}[ .-]?\\d{2}(?!\\d)");
    private static final Set<String> SKILL_DICTIONARY = new LinkedHashSet<>(Arrays.asList(
            "java", "spring boot", "spring", "react", "javascript", "typescript", "node.js", "nodejs",
            "python", "c#", ".net", "docker", "kubernetes", "postgresql", "mysql", "mongodb", "redis",
            "aws", "azure", "gcp", "git", "github actions", "jenkins", "microservices", "rest api",
            "graphql", "html", "css", "tailwind css", "machine learning", "deep learning", "nlp",
            "pandas", "tensorflow", "pytorch", "sql", "power bi", "tableau", "figma", "agile", "scrum"));

    private final CandidateProfileRepository candidateRepository;
    private final CvDocumentRepository cvRepository;
    private final Path uploadDirectory;

    public ResumeParserService(CandidateProfileRepository candidateRepository, CvDocumentRepository cvRepository,
                               @Value("${app.upload-dir:./uploads}") String uploadDirectory) {
        this.candidateRepository = candidateRepository;
        this.cvRepository = cvRepository;
        this.uploadDirectory = Path.of(uploadDirectory).toAbsolutePath().normalize();
    }

    @Transactional
    public CvParseResponse parseAndSave(String email, MultipartFile file) {
        validate(file);
        CandidateProfile candidate = candidateRepository.findByUserEmailIgnoreCase(email)
                .orElseThrow(() -> new BadRequestException("Candidate profile not found"));
        String originalName = Path.of(file.getOriginalFilename()).getFileName().toString();
        String extension = extension(originalName);
        try {
            byte[] bytes = file.getBytes();
            String extractedText = extract(bytes, extension);
            Set<String> skills = detectSkills(extractedText);
            candidate.getSkills().addAll(skills);
            candidateRepository.save(candidate);

            Files.createDirectories(uploadDirectory);
            Path stored = uploadDirectory.resolve(UUID.randomUUID() + "." + extension).normalize();
            if (!stored.startsWith(uploadDirectory)) {
                throw new BadRequestException("Invalid file path");
            }
            Files.copy(new ByteArrayInputStream(bytes), stored, StandardCopyOption.REPLACE_EXISTING);

            CvDocument document = cvRepository.findByCandidateId(candidate.getId()).orElseGet(CvDocument::new);
            document.setCandidate(candidate);
            document.setOriginalFileName(originalName);
            document.setContentType(file.getContentType() == null ? "application/octet-stream" : file.getContentType());
            document.setStoragePath(stored.toString());
            document.setExtractedText(extractedText);
            cvRepository.save(document);

            return new CvParseResponse(originalName, firstMatch(EMAIL, extractedText), firstMatch(PHONE, extractedText),
                    skills, extractedText.length(), "CV parsed successfully; detected skills were added to the profile");
        } catch (IOException ex) {
            throw new BadRequestException("The CV could not be read: " + ex.getMessage());
        }
    }

    private void validate(MultipartFile file) {
        if (file == null || file.isEmpty()) throw new BadRequestException("Please select a CV file");
        if (file.getSize() > MAX_SIZE) throw new BadRequestException("CV file may not exceed 10 MB");
        String original = file.getOriginalFilename();
        if (original == null || original.isBlank()) throw new BadRequestException("The CV filename is missing");
        String ext = extension(original);
        if (!Set.of("pdf", "docx", "txt").contains(ext)) {
            throw new BadRequestException("Only PDF, DOCX and TXT files are supported");
        }
    }

    private String extract(byte[] bytes, String extension) throws IOException {
        return switch (extension) {
            case "pdf" -> extractPdf(bytes);
            case "docx" -> extractDocx(bytes);
            case "txt" -> new String(bytes, java.nio.charset.StandardCharsets.UTF_8);
            default -> throw new BadRequestException("Unsupported CV type");
        };
    }

    private String extractPdf(byte[] bytes) throws IOException {
        try (PDDocument document = Loader.loadPDF(bytes)) {
            return new PDFTextStripper().getText(document);
        }
    }

    private String extractDocx(byte[] bytes) throws IOException {
        try (XWPFDocument document = new XWPFDocument(new ByteArrayInputStream(bytes))) {
            return document.getParagraphs().stream().map(XWPFParagraph::getText)
                    .reduce("", (left, right) -> left + System.lineSeparator() + right).trim();
        }
    }

    private Set<String> detectSkills(String text) {
        String normalized = text.toLowerCase(Locale.ROOT);
        LinkedHashSet<String> detected = new LinkedHashSet<>();
        for (String skill : SKILL_DICTIONARY) {
            Pattern boundary = Pattern.compile("(?<![a-z0-9])" + Pattern.quote(skill) + "(?![a-z0-9])");
            if (boundary.matcher(normalized).find()) detected.add(skill);
        }
        return detected;
    }

    private String firstMatch(Pattern pattern, String text) {
        Matcher matcher = pattern.matcher(text);
        return matcher.find() ? matcher.group().trim() : null;
    }

    private String extension(String fileName) {
        int dot = fileName.lastIndexOf('.');
        return dot < 0 ? "" : fileName.substring(dot + 1).toLowerCase(Locale.ROOT);
    }
}
