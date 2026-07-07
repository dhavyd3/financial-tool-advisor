"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Template } from "@/modules/templates/schema";
import {
  type ChatMessage,
  introMessage,
  questionMessage,
  userAnswerMessage,
  reactionMessage,
  typingDelay,
  isLastQuestion,
} from "@/modules/assessment/machine";
import { ChatBubble } from "./ChatBubble";
import { TypingIndicator } from "./TypingIndicator";
import { OptionChips } from "./OptionChips";
import { ConsentGate } from "./ConsentGate";
import { Wordmark } from "./Wordmark";

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * The conversational quiz. Owns timing + the PERSISTENT, SCROLLABLE transcript:
 * every system question and every user answer stays on screen and accumulates
 * top-to-bottom. New messages append at the bottom and the view auto-scrolls.
 * A brief typing indicator precedes each system message; a one-line reaction
 * bubble (from template config) follows each answer before the next question.
 */
export function AssessmentClient({ template }: { template: Template }) {
  const router = useRouter();

  const [phase, setPhase] = useState<"consent" | "chat">("consent");
  const [transcript, setTranscript] = useState<ChatMessage[]>([]);
  const [typing, setTyping] = useState(false);
  const [awaiting, setAwaiting] = useState(false);
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const answersRef = useRef<Record<string, string>>({});
  const consentAtRef = useRef<string>("");
  const mountedRef = useRef(true);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Auto-scroll to the newest message / indicator.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [transcript, typing, awaiting]);

  const askQuestion = useCallback(
    async (i: number) => {
      setTyping(true);
      await sleep(typingDelay(template, i));
      if (!mountedRef.current) return;
      setTranscript((t) => [...t, questionMessage(template, i)]);
      setTyping(false);
      setStep(i);
      setAwaiting(true);
    },
    [template],
  );

  const finish = useCallback(
    async (finalAnswers: Record<string, string>) => {
      setSubmitting(true);
      setError(null);
      try {
        const res = await fetch("/api/assess", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            templateId: template.id,
            answers: finalAnswers,
            consentAt: consentAtRef.current,
          }),
        });
        if (!res.ok) throw new Error(`assess failed: ${res.status}`);
        const data = (await res.json()) as { id: string };
        router.push(`/report/${data.id}`);
      } catch {
        if (!mountedRef.current) return;
        setSubmitting(false);
        setError("Couldn't save your result. Please tap an answer again to retry.");
        setAwaiting(true);
      }
    },
    [template, router],
  );

  const handleAnswer = useCallback(
    async (optionId: string) => {
      const i = step;
      setAwaiting(false);
      setError(null);

      const q = template.questions[i];
      const next = { ...answersRef.current, [q.id]: optionId };
      answersRef.current = next;
      setTranscript((t) => [...t, userAnswerMessage(template, i, optionId)]);

      // Micro-reaction (config-driven) before the next step.
      setTyping(true);
      await sleep(700);
      if (!mountedRef.current) return;
      setTranscript((t) => [...t, reactionMessage(template, i, optionId)]);
      setTyping(false);
      await sleep(400);
      if (!mountedRef.current) return;

      if (isLastQuestion(template, i)) {
        setTranscript((t) => [
          ...t,
          {
            id: `calc-${i}`,
            role: "system",
            variant: "reaction",
            text: "Great — calculating your Financial Health Score…",
          },
        ]);
        await sleep(600);
        finish(next);
      } else {
        askQuestion(i + 1);
      }
    },
    [step, template, askQuestion, finish],
  );

  const begin = useCallback(async () => {
    consentAtRef.current = new Date().toISOString();
    setPhase("chat");
    setTranscript([introMessage(template)]);
    await sleep(500);
    if (!mountedRef.current) return;
    askQuestion(0);
  }, [template, askQuestion]);

  const total = template.questions.length;
  const answered = Object.keys(answersRef.current).length;

  return (
    <main className="mx-auto flex h-[100dvh] w-full max-w-lg flex-col px-4 md:my-[6vh] md:h-[88vh] md:max-w-xl md:rounded-3xl md:border md:border-hairline md:bg-white/[0.035] md:px-6 md:shadow-glass md:backdrop-blur-glass lg:max-w-2xl">
      <header className="flex items-center justify-between py-4">
        <Wordmark size="sm" />
        {phase === "chat" && (
          <div className="flex items-center gap-2 text-xs text-muted">
            <span>
              Q{Math.min(step + 1, total)} / {total}
            </span>
            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-violet-grad transition-all duration-500"
                style={{ width: `${(answered / total) * 100}%` }}
              />
            </div>
          </div>
        )}
      </header>

      {phase === "consent" ? (
        <div className="flex flex-1 items-center">
          <ConsentGate onAccept={begin} />
        </div>
      ) : (
        <div className="flex-1 space-y-3 overflow-y-auto pb-6 pt-2">
          {transcript.map((m) => (
            <ChatBubble key={m.id} message={m} />
          ))}
          {typing && <TypingIndicator />}
          {awaiting && !submitting && (
            <OptionChips
              question={template.questions[step]}
              onSelect={handleAnswer}
            />
          )}
          {error && (
            <p className="px-2 text-center text-sm text-zone-risk">{error}</p>
          )}
          <div ref={bottomRef} />
        </div>
      )}
    </main>
  );
}
