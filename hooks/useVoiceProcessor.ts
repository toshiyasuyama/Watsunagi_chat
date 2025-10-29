import { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, LiveSession, Modality, LiveServerMessage } from '@google/genai';
import { audioUtils } from '../utils/audioUtils';

interface UseVoiceProcessorProps {
  onTranscript: (transcript: string) => void;
  language: 'ja' | 'en';
}

export const useVoiceProcessor = ({ onTranscript, language }: UseVoiceProcessorProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const transcriptRef = useRef('');

  const stopRecording = useCallback(() => {
    if (!isRecording) return;
    
    // Stop the media stream tracks
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }

    // Close the session
    if (sessionPromiseRef.current) {
      sessionPromiseRef.current.then(session => session.close());
      sessionPromiseRef.current = null;
    }

    // Close audio context and disconnect nodes
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }
    if (mediaStreamSourceRef.current) {
      mediaStreamSourceRef.current.disconnect();
      mediaStreamSourceRef.current = null;
    }
    if (inputAudioContextRef.current && inputAudioContextRef.current.state !== 'closed') {
      inputAudioContextRef.current.close().catch(console.error);
      inputAudioContextRef.current = null;
    }
    
    // Set recording state to false AFTER processing transcript
    if (transcriptRef.current) {
        onTranscript(transcriptRef.current);
        transcriptRef.current = '';
    }
    
    setIsRecording(false);

  }, [isRecording, onTranscript]);

  const startRecording = useCallback(async () => {
    if (isRecording) return;

    try {
      mediaStreamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      const stream = mediaStreamRef.current;
      setIsRecording(true);
      transcriptRef.current = '';
      
      const API_KEY = process.env.API_KEY;
      if (!API_KEY) {
        throw new Error("API key is not configured.");
      }
      const ai = new GoogleGenAI({ apiKey: API_KEY });
      
      const systemInstructions = {
        ja: 'あなたは日本語の音声認識アシスタントです。ユーザーが話した内容を正確にテキストに書き起こしてください。',
        en: 'You are an English speech recognition assistant. Transcribe what the user says accurately into text.'
      };

      sessionPromiseRef.current = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            mediaStreamSourceRef.current = inputAudioContextRef.current.createMediaStreamSource(stream);
            scriptProcessorRef.current = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
            
            scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              const pcmBlob = audioUtils.createPcmBlob(inputData);
              if (sessionPromiseRef.current) {
                sessionPromiseRef.current.then((session) => {
                  session.sendRealtimeInput({ media: pcmBlob });
                });
              }
            };
            mediaStreamSourceRef.current.connect(scriptProcessorRef.current);
            scriptProcessorRef.current.connect(inputAudioContextRef.current.destination);
          },
          onmessage: (message: LiveServerMessage) => {
            if (message.serverContent?.inputTranscription) {
              transcriptRef.current += message.serverContent.inputTranscription.text;
            }
            if (message.serverContent?.turnComplete) {
                stopRecording();
            }
          },
          onerror: (e: ErrorEvent) => {
            console.error('Live session error:', e);
            stopRecording();
          },
          onclose: (e: CloseEvent) => {
            stopRecording();
          },
        },
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          systemInstruction: systemInstructions[language],
        },
      });

    } catch (error) {
      console.error('Failed to start recording:', error);
      setIsRecording(false);
    }
  }, [isRecording, stopRecording, language]);


  useEffect(() => {
    return () => {
      stopRecording();
    };
  }, [stopRecording]);

  return { isRecording, startRecording, stopRecording };
};
