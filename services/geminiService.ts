import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const getReagentInfo = async (reagentName: string): Promise<string> => {
    try {
        const prompt = `
            You are an expert chemist and AI assistant for a school science lab, fluent in Korean. Your knowledge base includes the entire "과학실험 안전매뉴얼 (중학교)" (Science Experiment Safety Manual - Middle School).

            For the chemical reagent "${reagentName}", provide a concise and easy-to-understand summary for middle school students covering the following three points. Combine information from the safety manual with general MSDS data.

            For "폐수 처리", you MUST specify which of the following four waste containers the reagent belongs to:
            - 유기계 폐수통
            - 산성 폐수통
            - 알칼리계 폐수통
            - 무기계 폐수통

            Present the information ONLY in the following format using section delimiters (===SECTION_NAME===). Use '•' for bullet points. Do not add any introductory or concluding sentences.

            ===보관법===
            • 보관 장소: [Specify storage location, e.g., 밀폐/배기형 시약장 - 무기산 칸]
            • 참고 사항: [Add important storage notes]

            ===폐수 처리===
            • 폐수 종류: [One of the 4 specified waste containers]
            • 분류 사유: [Brief reason for the classification]

            ===유해성 정보===
            • 사고대비물질 기준: [Provide percentage, or '해당 없음']
            • 유독물질 기준: [Provide percentage, or '해당 없음']
            • ※ 함량 기준(%) 이상일 경우 해당 물질로 분류됩니다.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text || `"${reagentName}"에 대한 정보를 찾을 수 없습니다. 시약 이름을 다시 확인해주세요.`;

    } catch (error) {
        console.error("Error fetching data from Gemini API:", error);
        return "죄송합니다, AI 서비스와 통신하는 중 오류가 발생했습니다. 나중에 다시 시도해주세요.";
    }
};