"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScorecardSchema = exports.CompanyResearchSchema = exports.ProbeMapSchema = exports.ResumeExtractionSchema = exports.MarketAnalysisSchema = exports.PostingExtractionSchema = void 0;
const zod_1 = require("zod");
exports.PostingExtractionSchema = zod_1.z.object({
    jobTitle: zod_1.z.string().nullable(),
    company: zod_1.z.string().nullable(),
    location: zod_1.z.string().nullable(),
    remoteStatus: zod_1.z.enum(["remote", "hybrid", "onsite", "unspecified", "unknown"]).nullable(),
    requiredSkills: zod_1.z.array(zod_1.z.string()),
    preferredSkills: zod_1.z.array(zod_1.z.string()),
    experienceLevel: zod_1.z.string().nullable(),
    educationRequirements: zod_1.z.array(zod_1.z.string()),
    salaryRange: zod_1.z.string().nullable(),
    keyResponsibilities: zod_1.z.array(zod_1.z.string()),
    interviewSignals: zod_1.z.object({
        interviewProcess: zod_1.z.array(zod_1.z.string()),
        technicalAssessments: zod_1.z.array(zod_1.z.string()),
        competenciesAndValues: zod_1.z.array(zod_1.z.string()),
    }),
});
function numberOrNull() {
    return zod_1.z.number().int().nonnegative().nullable();
}
exports.MarketAnalysisSchema = zod_1.z.object({
    totalPostingsAnalyzed: zod_1.z.number().int().nonnegative(),
    domainSummary: zod_1.z.string(),
    commonSkills: zod_1.z.array(zod_1.z.object({
        skill: zod_1.z.string(),
        category: zod_1.z.enum(["required", "preferred", "both"]),
        count: zod_1.z.number().int().nonnegative(),
        totalPostings: zod_1.z.number().int().nonnegative(),
        summary: zod_1.z.string(),
    })),
    experienceRequirements: zod_1.z.object({
        summary: zod_1.z.string(),
        commonLevels: zod_1.z.array(zod_1.z.object({
            level: zod_1.z.string(),
            count: zod_1.z.number().int().nonnegative(),
        })),
    }),
    educationRequirements: zod_1.z.object({
        summary: zod_1.z.string(),
        commonCredentials: zod_1.z.array(zod_1.z.object({
            credential: zod_1.z.string(),
            count: numberOrNull(),
        })),
    }),
    commonResponsibilities: zod_1.z.array(zod_1.z.object({
        responsibility: zod_1.z.string(),
        count: zod_1.z.number().int().nonnegative(),
        notes: zod_1.z.string(),
    })),
    compensationInsights: zod_1.z.object({
        postingsWithSalaryCount: zod_1.z.number().int().nonnegative(),
        observedRanges: zod_1.z.array(zod_1.z.string()),
        notes: zod_1.z.string(),
    }),
    emphasizedCompetencies: zod_1.z.array(zod_1.z.object({
        competency: zod_1.z.string(),
        count: zod_1.z.number().int().nonnegative(),
        signals: zod_1.z.array(zod_1.z.string()),
    })),
});
exports.ResumeExtractionSchema = zod_1.z.object({
    candidateSummary: zod_1.z.string().nullable(),
    skillsAndTechnologies: zod_1.z.array(zod_1.z.string()),
    workExperience: zod_1.z.array(zod_1.z.object({
        role: zod_1.z.string(),
        organization: zod_1.z.string().nullable(),
        period: zod_1.z.string().nullable(),
        responsibilities: zod_1.z.array(zod_1.z.string()),
        achievements: zod_1.z.array(zod_1.z.string()),
    })),
    education: zod_1.z.array(zod_1.z.object({
        degreeOrProgram: zod_1.z.string(),
        institution: zod_1.z.string().nullable(),
        periodOrStatus: zod_1.z.string().nullable(),
        details: zod_1.z.array(zod_1.z.string()),
    })),
    certificationsAndTraining: zod_1.z.array(zod_1.z.string()),
    projects: zod_1.z.array(zod_1.z.object({
        name: zod_1.z.string(),
        description: zod_1.z.string(),
        technologies: zod_1.z.array(zod_1.z.string()),
        outcomes: zod_1.z.array(zod_1.z.string()),
    })),
    accomplishments: zod_1.z.array(zod_1.z.string()),
});
exports.ProbeMapSchema = zod_1.z.object({
    disclaimer: zod_1.z.string(),
    strengths: zod_1.z.array(zod_1.z.object({
        area: zod_1.z.string(),
        marketAlignment: zod_1.z.string(),
        resumeEvidence: zod_1.z.array(zod_1.z.string()),
        storyPrompt: zod_1.z.string(),
    })),
    probes: zod_1.z.array(zod_1.z.object({
        id: zod_1.z.string(),
        topic: zod_1.z.string(),
        triageLevel: zod_1.z.enum(["Talking point", "Needs work first"]),
        likelyQuestion: zod_1.z.string(),
        evidenceBasis: zod_1.z.string(),
        preparationStrategy: zod_1.z.string(),
        isSuggestedFutureWork: zod_1.z.boolean(),
    })),
    uniqueValue: zod_1.z.array(zod_1.z.object({
        differentiator: zod_1.z.string(),
        resumeEvidence: zod_1.z.array(zod_1.z.string()),
        interviewAngle: zod_1.z.string(),
    })),
});
exports.CompanyResearchSchema = zod_1.z.object({
    targetSlug: zod_1.z.string(),
    companyName: zod_1.z.string().nullable(),
    status: zod_1.z.enum(["complete", "partial", "unavailable"]),
    statusReason: zod_1.z.string().nullable(),
    searchCallsUsed: zod_1.z.number().int().nonnegative(),
    searchCallsBudget: zod_1.z.number().int().nonnegative(),
    modelTurnsUsed: zod_1.z.number().int().nonnegative(),
    modelTurnsBudget: zod_1.z.number().int().nonnegative(),
    queriesExecuted: zod_1.z.array(zod_1.z.string()),
    businessOverview: zod_1.z.object({
        summary: zod_1.z.string(),
        sourceType: zod_1.z.enum(["company_statement", "third_party", "mixed", "unknown"]),
        uncertaintyNote: zod_1.z.string().nullable(),
    }),
    recentDevelopments: zod_1.z.array(zod_1.z.object({
        item: zod_1.z.string(),
        sourceType: zod_1.z.enum(["company_statement", "third_party", "mixed", "unknown"]),
        uncertaintyNote: zod_1.z.string().nullable(),
    })),
    cultureSignals: zod_1.z.array(zod_1.z.object({
        signal: zod_1.z.string(),
        sourceType: zod_1.z.enum(["company_statement", "third_party", "mixed", "unknown"]),
        uncertaintyNote: zod_1.z.string().nullable(),
    })),
    reportedInterviewProcess: zod_1.z.object({
        summary: zod_1.z.string(),
        sourceType: zod_1.z.enum(["company_statement", "third_party", "mixed", "unknown"]),
        uncertaintyNote: zod_1.z.string().nullable(),
    }),
    sourceUrls: zod_1.z.array(zod_1.z.string()),
    researchedAt: zod_1.z.string(),
});
exports.ScorecardSchema = zod_1.z.object({
    sessionId: zod_1.z.string(),
    targetSlug: zod_1.z.string(),
    gradedAt: zod_1.z.string(),
    graderModel: zod_1.z.string(),
    exchanges: zod_1.z.array(zod_1.z.object({
        questionId: zod_1.z.string(),
        stage: zod_1.z.string(),
        mainQuestion: zod_1.z.string(),
        followUpQuestions: zod_1.z.array(zod_1.z.string()),
        candidateAnswersCombined: zod_1.z.string(),
        scores: zod_1.z.object({
            specificity: zod_1.z.number().min(1).max(5),
            structure: zod_1.z.number().min(1).max(5),
            technicalAccuracy: zod_1.z.number().min(1).max(5).nullable(),
            relevance: zod_1.z.number().min(1).max(5),
            evidence: zod_1.z.number().min(1).max(5),
        }),
        evidenceQuotes: zod_1.z.array(zod_1.z.object({
            quote: zod_1.z.string(),
            isVerbatimInCandidateAnswers: zod_1.z.boolean(),
            validationNote: zod_1.z.string(),
        })),
        improvementSuggestion: zod_1.z.string(),
    })),
    topStrength: zod_1.z.string(),
    topWeakness: zod_1.z.string(),
    relatedProbeMapNotes: zod_1.z.array(zod_1.z.string()),
    practiceItems: zod_1.z.array(zod_1.z.object({
        title: zod_1.z.string(),
        actionableSteps: zod_1.z.string(),
        linkedProbeId: zod_1.z.string().nullable(),
    })),
    overallSummary: zod_1.z.string(),
});
