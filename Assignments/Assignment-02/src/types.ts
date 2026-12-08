import { z } from "zod";

export const PostingExtractionSchema = z.object({
  jobTitle: z.string().nullable(),
  company: z.string().nullable(),
  location: z.string().nullable(),
  remoteStatus: z.enum(["remote", "hybrid", "onsite", "unspecified", "unknown"]).nullable(),
  requiredSkills: z.array(z.string()),
  preferredSkills: z.array(z.string()),
  experienceLevel: z.string().nullable(),
  educationRequirements: z.array(z.string()),
  salaryRange: z.string().nullable(),
  keyResponsibilities: z.array(z.string()),
  interviewSignals: z.object({
    interviewProcess: z.array(z.string()),
    technicalAssessments: z.array(z.string()),
    competenciesAndValues: z.array(z.string()),
  }),
});

export type PostingExtraction = z.infer<typeof PostingExtractionSchema>;

export interface SavedPostingRecord {
  slug: string;
  sourceFile: string;
  contentHash: string;
  extractedAt: string;
  modelUsed: string;
  data: PostingExtraction;
}

export interface Phase1ManifestEntry {
  slug: string;
  sourceFile: string;
  contentHash: string;
  extractedAt: string;
}

export interface Phase1Manifest {
  updatedAt: string;
  postings: Record<string, Phase1ManifestEntry>;
}

function numberOrNull() {
  return z.number().int().nonnegative().nullable();
}

export const MarketAnalysisSchema = z.object({
  totalPostingsAnalyzed: z.number().int().nonnegative(),
  domainSummary: z.string(),
  commonSkills: z.array(
    z.object({
      skill: z.string(),
      category: z.enum(["required", "preferred", "both"]),
      count: z.number().int().nonnegative(),
      totalPostings: z.number().int().nonnegative(),
      summary: z.string(),
    })
  ),
  experienceRequirements: z.object({
    summary: z.string(),
    commonLevels: z.array(
      z.object({
        level: z.string(),
        count: z.number().int().nonnegative(),
      })
    ),
  }),
  educationRequirements: z.object({
    summary: z.string(),
    commonCredentials: z.array(
      z.object({
        credential: z.string(),
        count: numberOrNull(),
      })
    ),
  }),
  commonResponsibilities: z.array(
    z.object({
      responsibility: z.string(),
      count: z.number().int().nonnegative(),
      notes: z.string(),
    })
  ),
  compensationInsights: z.object({
    postingsWithSalaryCount: z.number().int().nonnegative(),
    observedRanges: z.array(z.string()),
    notes: z.string(),
  }),
  emphasizedCompetencies: z.array(
    z.object({
      competency: z.string(),
      count: z.number().int().nonnegative(),
      signals: z.array(z.string()),
    })
  ),
});

export type MarketAnalysis = z.infer<typeof MarketAnalysisSchema>;

export const ResumeExtractionSchema = z.object({
  candidateSummary: z.string().nullable(),
  skillsAndTechnologies: z.array(z.string()),
  workExperience: z.array(
    z.object({
      role: z.string(),
      organization: z.string().nullable(),
      period: z.string().nullable(),
      responsibilities: z.array(z.string()),
      achievements: z.array(z.string()),
    })
  ),
  education: z.array(
    z.object({
      degreeOrProgram: z.string(),
      institution: z.string().nullable(),
      periodOrStatus: z.string().nullable(),
      details: z.array(z.string()),
    })
  ),
  certificationsAndTraining: z.array(z.string()),
  projects: z.array(
    z.object({
      name: z.string(),
      description: z.string(),
      technologies: z.array(z.string()),
      outcomes: z.array(z.string()),
    })
  ),
  accomplishments: z.array(z.string()),
});

export type ResumeExtraction = z.infer<typeof ResumeExtractionSchema>;

export const ProbeMapSchema = z.object({
  disclaimer: z.string(),
  strengths: z.array(
    z.object({
      area: z.string(),
      marketAlignment: z.string(),
      resumeEvidence: z.array(z.string()),
      storyPrompt: z.string(),
    })
  ),
  probes: z.array(
    z.object({
      id: z.string(),
      topic: z.string(),
      triageLevel: z.enum(["Talking point", "Needs work first"]),
      likelyQuestion: z.string(),
      evidenceBasis: z.string(),
      preparationStrategy: z.string(),
      isSuggestedFutureWork: z.boolean(),
    })
  ),
  uniqueValue: z.array(
    z.object({
      differentiator: z.string(),
      resumeEvidence: z.array(z.string()),
      interviewAngle: z.string(),
    })
  ),
});

export type ProbeMap = z.infer<typeof ProbeMapSchema>;

export interface TargetPostingRecord {
  slug: string;
  sourceFile: string;
  contentHash: string;
  extractedAt: string;
  modelUsed: string;
  data: PostingExtraction;
}

export const CompanyResearchSchema = z.object({
  targetSlug: z.string(),
  companyName: z.string().nullable(),
  status: z.enum(["complete", "partial", "unavailable"]),
  statusReason: z.string().nullable(),
  searchCallsUsed: z.number().int().nonnegative(),
  searchCallsBudget: z.number().int().nonnegative(),
  modelTurnsUsed: z.number().int().nonnegative(),
  modelTurnsBudget: z.number().int().nonnegative(),
  queriesExecuted: z.array(z.string()),
  businessOverview: z.object({
    summary: z.string(),
    sourceType: z.enum(["company_statement", "third_party", "mixed", "unknown"]),
    uncertaintyNote: z.string().nullable(),
  }),
  recentDevelopments: z.array(
    z.object({
      item: z.string(),
      sourceType: z.enum(["company_statement", "third_party", "mixed", "unknown"]),
      uncertaintyNote: z.string().nullable(),
    })
  ),
  cultureSignals: z.array(
    z.object({
      signal: z.string(),
      sourceType: z.enum(["company_statement", "third_party", "mixed", "unknown"]),
      uncertaintyNote: z.string().nullable(),
    })
  ),
  reportedInterviewProcess: z.object({
    summary: z.string(),
    sourceType: z.enum(["company_statement", "third_party", "mixed", "unknown"]),
    uncertaintyNote: z.string().nullable(),
  }),
  sourceUrls: z.array(z.string()),
  researchedAt: z.string(),
});

export type CompanyResearch = z.infer<typeof CompanyResearchSchema>;

export type InterviewStage = "resume_deep_dive" | "technical" | "behavioural";

export interface TranscriptEntry {
  timestamp: string;
  sessionId: string;
  role: "interviewer" | "candidate" | "tool_call" | "tool_result" | "system";
  stage: InterviewStage | "setup" | "wrap_up";
  questionId: string | null;
  parentQuestionId: string | null;
  toolName?: string;
  text: string;
  metadata?: Record<string, unknown>;
}

export const ScorecardSchema = z.object({
  sessionId: z.string(),
  targetSlug: z.string(),
  gradedAt: z.string(),
  graderModel: z.string(),
  exchanges: z.array(
    z.object({
      questionId: z.string(),
      stage: z.string(),
      mainQuestion: z.string(),
      followUpQuestions: z.array(z.string()),
      candidateAnswersCombined: z.string(),
      scores: z.object({
        specificity: z.number().min(1).max(5),
        structure: z.number().min(1).max(5),
        technicalAccuracy: z.number().min(1).max(5).nullable(),
        relevance: z.number().min(1).max(5),
        evidence: z.number().min(1).max(5),
      }),
      evidenceQuotes: z.array(
        z.object({
          quote: z.string(),
          isVerbatimInCandidateAnswers: z.boolean(),
          validationNote: z.string(),
        })
      ),
      improvementSuggestion: z.string(),
    })
  ),
  topStrength: z.string(),
  topWeakness: z.string(),
  relatedProbeMapNotes: z.array(z.string()),
  practiceItems: z.array(
    z.object({
      title: z.string(),
      actionableSteps: z.string(),
      linkedProbeId: z.string().nullable(),
    })
  ),
  overallSummary: z.string(),
});

export type Scorecard = z.infer<typeof ScorecardSchema>;

export interface CostEvent {
  timestamp: string;
  component: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  isEstimated: boolean;
  sessionId?: string;
  targetSlug?: string;
}