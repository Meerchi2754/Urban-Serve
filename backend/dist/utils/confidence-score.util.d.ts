interface ConfidenceFactors {
    completionRate: number;
    cancellationBehaviour: number;
    ratingConsistency: number;
    skillRelevance: number;
    recencyOfActivity: number;
    geoProximityReliability: number;
    complaintResolutionSpeed: number;
}
/**
 * Calculate Service Confidence Score (0-100)
 * Based on 7 weighted factors
 */
export declare const calculateConfidenceScore: (providerId: number) => Promise<{
    score: number;
    factors: ConfidenceFactors;
}>;
export declare const getConfidenceScoreColor: (score: number) => string;
export declare const getConfidenceScoreLabel: (score: number) => string;
export {};
//# sourceMappingURL=confidence-score.util.d.ts.map