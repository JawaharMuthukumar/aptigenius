
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Question, Difficulty } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;
  private audioContext: AudioContext | null = null;
  private currentSource: AudioBufferSourceNode | null = null;

  constructor() {
    // ALWAYS use this pattern to initialize GoogleGenAI with a named parameter.
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async generateQuestion(
    difficulty: Difficulty,
    stage: number,
    history: string[]
  ): Promise<Question> {
    const prompt = `Generate a single professional aptitude question for the following criteria:
    - Difficulty Tier: ${difficulty}
    - Stage: ${stage} of 3
    - Categories: Logical Reasoning, Quantitative Aptitude, or Verbal Ability.
    - Requirements: Challenge the candidate, ensure one clearly correct answer, and provide a detailed academic explanation.
    - Avoid these previous questions: ${history.slice(-15).join(", ")}`;

    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: "You are a Senior Full-Stack Assessment System Architect and Psychometrician. Your goal is to generate high-stakes, professional-grade aptitude questions for corporate certification. Ensure clarity, professional tone, and zero ambiguity.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              minItems: 4,
              maxItems: 4,
            },
            correctAnswer: { type: Type.INTEGER, description: "Correct option index from 0 to 3" },
            explanation: { type: Type.STRING },
          },
          required: ["text", "options", "correctAnswer", "explanation"],
        },
      },
    });

    // Access the .text property directly (it is not a method).
    const data = JSON.parse(response.text || "{}");
    return {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
    };
  }

  async speak(text: string): Promise<void> {
    try {
      this.stopSpeech();
      const cleanText = text.replace(/[*_#`]/g, '').trim();
      
      const response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: cleanText }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: "Puck" },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) return;

      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
          sampleRate: 24000,
        });
      }

      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }
      
      const audioData = this.decodeBase64(base64Audio);
      // Ensure the decoding logic follows the official raw PCM audio stream guidelines.
      const audioBuffer = await this.decodeAudioData(audioData, this.audioContext, 24000, 1);
      
      const source = this.audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(this.audioContext.destination);
      this.currentSource = source;
      source.start();
    } catch (error) {
      console.error("TTS System Error:", error);
    }
  }

  stopSpeech() {
    if (this.currentSource) {
      try {
        this.currentSource.stop();
      } catch (e) {}
      this.currentSource = null;
    }
  }

  // Implementation follows the recommended manual base64 decoding method.
  private decodeBase64(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  // Manual PCM decoding logic as required by the Gemini Live/TTS raw stream output.
  private async decodeAudioData(
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number
  ): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  }
}

export const geminiService = new GeminiService();
