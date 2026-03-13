
import { GoogleGenAI, Type } from "@google/genai";
import { QAReport, RecommendationStatus } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface ContentPayload {
  text?: string;
  file?: {
    mimeType: string;
    data: string; // base64
  }
}

export const analyzeContent = async (
  source: ContentPayload,
  developed: ContentPayload,
  guidelines: string = "",
  images: string[] = [], 
  moduleName: string = "New Module"
): Promise<QAReport> => {
  const model = "gemini-3-flash-preview";

  const isComparison = !!(source.text || source.file);

  const prompt = `
    You are an expert Instructional Design Quality Assurance Specialist.
    ${isComparison 
      ? "Your task is to compare SOURCE CONTENT (Learner Guide) with DEVELOPED CONTENT (LMS/SCORM/HTML)." 
      : "Your task is to audit the DEVELOPED CONTENT (LMS/SCORM/HTML) against specific standards."}

    ### CORE QA PHILOSOPHY:
    Adhere strictly to Australian English (OED standards) and specific organisational style guides.

    ### MANDATORY AUDIT RULES (STRICT ADHERENCE):
    ${guidelines}
    
    ### SPECIFIC CHECKS DERIVED FROM HISTORICAL FEEDBACK:
    1. MEDIA & CAPTIONS:
       - DO NOT use "Figure [Number]" or "Image [Number]" in captions or filenames.
       - Image filenames must be descriptive (e.g., 'AirServicesAustraliaLogo' instead of 'Screenshot 1').
       - Captions should be meaningful, not just generic identifiers.
    
    2. TYPOGRAPHY & LISTS:
       - BULLETS: Start with a Capital letter. No period/full-stop at the end of bullets EXCEPT for the very last bullet in the list.
       - PARENTHESES: Check for broken or mismatched symbols (e.g., ensure '(TEXT)' and not '(TEXT}').
       - SPACING: Ensure consistent margins between list numbers and text (e.g., '1. Text' not '1.Text').
    
    3. DOCUMENT HIERARCHY:
       - Check Heading levels: Heading 1 (Blue) -> Heading 2 -> Heading 3. 
       - ${isComparison ? "Ensure Slide Titles match Teaching Point Titles exactly." : "Ensure Heading hierarchy is logical and consistent."}
    
    4. TABLES:
       - Table content and headers should generally be LEFT ALIGNED.
       - Only the main Table Title should be centered.

    ### TASK:
    ${isComparison 
      ? "Compare the Source (PDF/Doc) and Developed (HTML/LMS). Validate content transfer fidelity and pedagogical alignment." 
      : "Audit the Developed (HTML/LMS) content for compliance with the mandatory rules and general instructional design best practices."}
    
    ${!isComparison ? "NOTE: Since there is no Source Content provided, focus entirely on the quality, formatting, and standard compliance of the Developed Content." : ""}
    
    IMPORTANT: For every issue logged in the "Issues Log & Correction Path", you MUST identify the specific "Lesson Title" (or Topic/Module name) where the issue occurs, in addition to the specific location (e.g., slide number or page).
  `;

  const parts: any[] = [{ text: prompt }];
  
  if (source.file) {
    parts.push({ inlineData: { mimeType: source.file.mimeType, data: source.file.data } });
    parts.push({ text: "Above is the SOURCE CONTENT." });
  } else if (source.text) {
    parts.push({ text: `SOURCE CONTENT:\n${source.text}` });
  }

  if (developed.file) {
    parts.push({ inlineData: { mimeType: developed.file.mimeType, data: developed.file.data } });
    parts.push({ text: "Above is the DEVELOPED CONTENT." });
  } else if (developed.text) {
    parts.push({ text: `DEVELOPED CONTENT:\n${developed.text}` });
  }

  images.forEach(img => {
    parts.push({ inlineData: { mimeType: "image/jpeg", data: img.split(',')[1] } });
  });

  const response = await ai.models.generateContent({
    model,
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallScore: { type: Type.NUMBER },
          transferFindings: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                section: { type: Type.STRING },
                missing: { type: Type.STRING },
                incorrect: { type: Type.STRING },
                additional: { type: Type.STRING },
                notes: { type: Type.STRING }
              },
              required: ["section", "missing", "incorrect", "additional", "notes"]
            }
          },
          qaScores: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                area: { type: Type.STRING },
                score: { type: Type.NUMBER },
                notes: { type: Type.STRING }
              },
              required: ["area", "score", "notes"]
            }
          },
          issues: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                lessonTitle: { type: Type.STRING, description: "The title of the lesson, topic, or module where the issue was found" },
                location: { type: Type.STRING, description: "Specific location like Slide 4, Page 2, etc." },
                issue: { type: Type.STRING },
                severity: { type: Type.STRING, enum: ["Low", "Medium", "High", "Critical"] },
                fix: { type: Type.STRING }
              },
              required: ["lessonTitle", "location", "issue", "severity", "fix"]
            }
          },
          recommendation: {
            type: Type.OBJECT,
            properties: {
              status: { type: Type.STRING, enum: Object.values(RecommendationStatus) },
              comment: { type: Type.STRING }
            },
            required: ["status", "comment"]
          }
        },
        required: ["overallScore", "transferFindings", "qaScores", "issues", "recommendation"]
      }
    }
  });

  const result = JSON.parse(response.text || '{}');
  return {
    ...result,
    moduleName,
    auditMode: isComparison ? 'comparison' : 'direct',
    timestamp: new Date().toISOString()
  };
};
