import { AgentRole, ResearchOutput, LeanCanvasOutput, ValuePropositionCanvasOutput, StoryboardOutput, FinancialPlanningOutput, ModelMode, CustomerPersonaOutput, EmpathyMapCanvasOutput, StrategyOutput, RiskAnalysisOutput, TechnicalArchitectOutput, GoToMarketOutput, StrategicDirective, ProblemStatementOutput, IdeationOutput, AllCritiquesOutput, SolutionSelectionOutput, Critique, SolutionEnhancementOutput, ReportData, RedTeamOutput, EthicsOracleOutput, FounderDnaOutput, FounderInput, SuccessScoreOutput, FinancialScenario, CashFlowModelOutput, CashFlowAssumptions, IpStrategyOutput, TechnologyResearchOutput, SolutionScoringOutput, TalentStrategyOutput, PitchDeckOutput, IdealCoFounderProfile, SuggestedFounderProfile, VentureAnalystOutput, FounderAnalysisProfile, InvestmentMemoOutput, ProblemFrame } from '../types';

type Usage = { input: number; output: number; total: number };
type GeminiServiceResponse<T> = { data: T, usage: Usage };

export const delay = (ms: number) => new Promise(res => setTimeout(res, ms));
export const emptyUsage = (): Usage => ({ input: 0, output: 0, total: 0 });

// Common helper to proxy Gemini SDK calls over standard REST to the full-stack server
async function callBackendProxy<T>(functionName: string, args: any[]): Promise<GeminiServiceResponse<T>> {
    const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ functionName, args })
    });

    if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `Server API request failed with status ${response.status}`);
    }

    return response.json();
}

export const runFounderDna = (founders: FounderInput[], modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<FounderDnaOutput>> =>
    callBackendProxy('runFounderDna', [founders, modelMode, strategicDirective]);

export const runCvAnalysis = (founderName: string, cvText: string, modelMode: ModelMode): Promise<GeminiServiceResponse<{ summary: string }>> =>
    callBackendProxy('runCvAnalysis', [founderName, cvText, modelMode]);

export const runMarketFitAnalysis = (solutionDescription: string, ideaArea: string, targetMarket: string, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<{ challenges: ProblemStatementOutput[] }>> =>
    callBackendProxy('runMarketFitAnalysis', [solutionDescription, ideaArea, targetMarket, modelMode, strategicDirective]);

export const runChallengeGeneration = (targetMarket: string, modelMode: ModelMode): Promise<GeminiServiceResponse<{ challenges: string[] }>> =>
    callBackendProxy('runChallengeGeneration', [targetMarket, modelMode]);

export const runProblemResearch = (challenge: string, ideaArea: string, targetMarketLabel: string, modelMode: ModelMode, strategicDirective: StrategicDirective, userContext: string | null): Promise<GeminiServiceResponse<ResearchOutput>> =>
    callBackendProxy('runProblemResearch', [challenge, ideaArea, targetMarketLabel, modelMode, strategicDirective, userContext]);

export const runProblemFraming = (challenge: string, research: ResearchOutput, modelMode: ModelMode): Promise<GeminiServiceResponse<{ problemFrames: ProblemFrame[] }>> =>
    callBackendProxy('runProblemFraming', [challenge, research, modelMode]);

export const runCustomerPersona = (challenge: string, research: ResearchOutput, targetMarketLabel: string, modelMode: ModelMode, strategicDirective: StrategicDirective, problemFrame?: ProblemFrame | null): Promise<GeminiServiceResponse<CustomerPersonaOutput>> =>
    callBackendProxy('runCustomerPersona', [challenge, research, targetMarketLabel, modelMode, strategicDirective, problemFrame]);

export const runEmpathyMap = (challenge: string, research: ResearchOutput, persona: CustomerPersonaOutput, modelMode: ModelMode, strategicDirective: StrategicDirective, problemFrame?: ProblemFrame | null): Promise<GeminiServiceResponse<EmpathyMapCanvasOutput>> =>
    callBackendProxy('runEmpathyMap', [challenge, research, persona, modelMode, strategicDirective, problemFrame]);

export const runProblemSynthesizer = (challenge: string, research: ResearchOutput, persona: CustomerPersonaOutput, empathyMap: EmpathyMapCanvasOutput, modelMode: ModelMode, strategicDirective: StrategicDirective, problemFrame?: ProblemFrame | null): Promise<GeminiServiceResponse<ProblemStatementOutput>> =>
    callBackendProxy('runProblemSynthesizer', [challenge, research, persona, empathyMap, modelMode, strategicDirective, problemFrame]);

export const runTechnologyScout = (problemStatement: ProblemStatementOutput, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<TechnologyResearchOutput>> =>
    callBackendProxy('runTechnologyScout', [problemStatement, modelMode, strategicDirective]);

export const runBrandNameSuggestion = (solutionDescription: string, problemStatement: string, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<{ suggestedNames: string[] }>> =>
    callBackendProxy('runBrandNameSuggestion', [solutionDescription, problemStatement, modelMode, strategicDirective]);

export const runSolutionIdeation = (problemStatement: ProblemStatementOutput, technologyResearch: TechnologyResearchOutput, modelMode: ModelMode, strategicDirective: StrategicDirective, founderDna: FounderDnaOutput | null): Promise<GeminiServiceResponse<IdeationOutput>> =>
    callBackendProxy('runSolutionIdeation', [problemStatement, technologyResearch, modelMode, strategicDirective, founderDna]);

export const runSolutionCritique = (solutions: IdeationOutput, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<AllCritiquesOutput>> =>
    callBackendProxy('runSolutionCritique', [solutions, modelMode, strategicDirective]);

export const runSolutionScoring = (problemStatement: ProblemStatementOutput, solutions: IdeationOutput, critiques: AllCritiquesOutput, modelMode: ModelMode, strategicDirective: StrategicDirective, founderDna: FounderDnaOutput | null): Promise<GeminiServiceResponse<SolutionScoringOutput>> =>
    callBackendProxy('runSolutionScoring', [problemStatement, solutions, critiques, modelMode, strategicDirective, founderDna]);

export const runSolutionEvolution = (ventureAnalysis: VentureAnalystOutput, solutions: IdeationOutput, critiques: AllCritiquesOutput, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<SolutionSelectionOutput>> =>
    callBackendProxy('runSolutionEvolution', [ventureAnalysis, solutions, critiques, modelMode, strategicDirective]);

export const runSolutionEnhancement = async (problem: string, solution: SolutionSelectionOutput, critique: Critique, modelMode: ModelMode, strategicDirective: StrategicDirective, onProgress: (message: string) => void): Promise<GeminiServiceResponse<SolutionEnhancementOutput>> => {
    onProgress("Connecting to agent database...");
    await delay(1000);
    onProgress("Refining solutions via Devil's Advocate agent...");
    await delay(1000);
    const result = await callBackendProxy<SolutionEnhancementOutput>('runSolutionEnhancement', [problem, solution, critique, modelMode, strategicDirective]);
    onProgress("Enhancement complete.");
    return result;
};

export const runIpStrategyAnalysis = (solutionDescription: string, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<IpStrategyOutput>> =>
    callBackendProxy('runIpStrategyAnalysis', [solutionDescription, modelMode, strategicDirective]);

export const runTalentStrategy = (solution: SolutionSelectionOutput, founderDna: FounderDnaOutput, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<TalentStrategyOutput>> =>
    callBackendProxy('runTalentStrategy', [solution, founderDna, modelMode, strategicDirective]);

export const runTalentScout = (profile: IdealCoFounderProfile, solution: SolutionSelectionOutput, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<SuggestedFounderProfile[]>> =>
    callBackendProxy('runTalentScout', [profile, solution, modelMode, strategicDirective]);

export const runValueProposition = (history: any, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<ValuePropositionCanvasOutput>> =>
    callBackendProxy('runValueProposition', [history, modelMode, strategicDirective]);

export const runLeanCanvas = (history: any, vpc: ValuePropositionCanvasOutput, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<LeanCanvasOutput>> =>
    callBackendProxy('runLeanCanvas', [history, vpc, modelMode, strategicDirective]);

export const runStoryboarding = (history: any, persona: CustomerPersonaOutput, vpc: ValuePropositionCanvasOutput, leanCanvas: LeanCanvasOutput, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<StoryboardOutput>> =>
    callBackendProxy('runStoryboarding', [history, persona, vpc, leanCanvas, modelMode, strategicDirective]);

export const runFinancialModeler = (history: any, leanCanvas: LeanCanvasOutput, modelMode: ModelMode, strategicDirective: StrategicDirective, brandName?: string | null): Promise<GeminiServiceResponse<FinancialPlanningOutput>> =>
    callBackendProxy('runFinancialModeler', [history, leanCanvas, modelMode, strategicDirective, brandName]);

export const runStrategy = (history: any, leanCanvas: LeanCanvasOutput, research: ResearchOutput, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<StrategyOutput>> =>
    callBackendProxy('runStrategy', [history, leanCanvas, research, modelMode, strategicDirective]);

export const runRiskAnalysis = (history: any, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<RiskAnalysisOutput>> =>
    callBackendProxy('runRiskAnalysis', [history, modelMode, strategicDirective]);

export const runTechnicalBlueprint = (history: any, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<TechnicalArchitectOutput>> =>
    callBackendProxy('runTechnicalBlueprint', [history, modelMode, strategicDirective]);

export const runGoToMarket = (history: any, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<GoToMarketOutput>> =>
    callBackendProxy('runGoToMarket', [history, modelMode, strategicDirective]);

export const runPitchDeck = (report: ReportData, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<PitchDeckOutput>> =>
    callBackendProxy('runPitchDeck', [report, modelMode, strategicDirective]);

export const runInvestmentMemo = (report: ReportData, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<InvestmentMemoOutput>> =>
    callBackendProxy('runInvestmentMemo', [report, modelMode, strategicDirective]);

export const runRedTeamAnalysis = (report: ReportData, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<RedTeamOutput>> =>
    callBackendProxy('runRedTeamAnalysis', [report, modelMode, strategicDirective]);

export const runEthicsAnalysis = (report: ReportData, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<EthicsOracleOutput>> =>
    callBackendProxy('runEthicsAnalysis', [report, modelMode, strategicDirective]);

export const runSuccessScoring = (report: ReportData, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<SuccessScoreOutput>> =>
    callBackendProxy('runSuccessScoring', [report, modelMode, strategicDirective]);

export const runFinancialScenarioModeling = (history: any, financialPlan: FinancialPlanningOutput, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<FinancialScenario[]>> =>
    callBackendProxy('runFinancialScenarioModeling', [history, financialPlan, modelMode, strategicDirective]);

export const runVideoGeneration = async (storyboard: StoryboardOutput, modelMode: ModelMode, onProgress: (message: string) => void, signal: AbortSignal): Promise<GeminiServiceResponse<{ videoUrl: string }>> => {
    onProgress("Initializing video generation server proxy...");
    await delay(1000);
    onProgress("Spinning up Video Gen Agent...");
    await delay(1000);
    
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");

    const result = await callBackendProxy<{ videoUrl: string }>('runVideoGeneration', [storyboard, modelMode]);
    onProgress("Video generated successfully.");
    return result;
};

export const runFounderResearch = (founderName: string, modelMode: ModelMode): Promise<GeminiServiceResponse<{ summary: string | null }>> =>
    callBackendProxy('runFounderResearch', [founderName, modelMode]);

export const runFounderReportAnalysis = (founderName: string, reportText: string, modelMode: ModelMode): Promise<GeminiServiceResponse<FounderAnalysisProfile>> =>
    callBackendProxy('runFounderReportAnalysis', [founderName, reportText, modelMode]);

export const runCashFlowModel = (history: any, financialPlan: FinancialPlanningOutput, assumptions: CashFlowAssumptions, modelMode: ModelMode, strategicDirective: StrategicDirective): Promise<GeminiServiceResponse<CashFlowModelOutput>> =>
    callBackendProxy('runCashFlowModel', [history, financialPlan, assumptions, modelMode, strategicDirective]);

export const runPersonaChat = (persona: CustomerPersonaOutput, history: { role: 'user' | 'model'; text: string }[], message: string): Promise<GeminiServiceResponse<{ reply: string }>> =>
    callBackendProxy('runPersonaChat', [persona, history, message]);
