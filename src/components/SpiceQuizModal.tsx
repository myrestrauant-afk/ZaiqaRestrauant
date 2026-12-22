import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Gamepad2,
  Grid2x2,
  RotateCcw,
  Trophy,
  X,
} from "lucide-react";
import { QUIZ_CATEGORIES, type QuizCategory } from "../data/quizData";

const SECONDS_PER_QUESTION = 15;

interface SpiceQuizModalProps {
  onClose: () => void;
}

export function SpiceQuizModal({ onClose }: SpiceQuizModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<QuizCategory | null>(
    null
  );
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(SECONDS_PER_QUESTION);
  const [timedOut, setTimedOut] = useState(false);
  const [finished, setFinished] = useState(false);

  const questions = selectedCategory?.questions ?? [];
  const currentQuestion = selectedCategory ? questions[questionIndex] : null;
  const isAnswered = selectedOption !== null || timedOut;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    if (!selectedCategory || finished || isAnswered) return;
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setTimedOut(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [selectedCategory, finished, isAnswered, questionIndex]);

  const startCategory = (category: QuizCategory) => {
    setSelectedCategory(category);
    setQuestionIndex(0);
    setScore(0);
    setSelectedOption(null);
    setTimedOut(false);
    setTimeLeft(SECONDS_PER_QUESTION);
    setFinished(false);
  };

  const handleBackToCategories = () => {
    setSelectedCategory(null);
    setQuestionIndex(0);
    setScore(0);
    setSelectedOption(null);
    setTimedOut(false);
    setTimeLeft(SECONDS_PER_QUESTION);
    setFinished(false);
  };

  const handleSelectOption = (index: number) => {
    if (!currentQuestion || isAnswered) return;
    setSelectedOption(index);
    if (index === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (questionIndex + 1 >= questions.length) {
      setFinished(true);
      return;
    }
    setQuestionIndex((prev) => prev + 1);
    setSelectedOption(null);
    setTimedOut(false);
    setTimeLeft(SECONDS_PER_QUESTION);
  };

  const handlePlayAgain = () => {
    if (!selectedCategory) return;
    startCategory(selectedCategory);
  };

  const progressPct = Math.round((timeLeft / SECONDS_PER_QUESTION) * 100);

  const resultTitle =
    selectedCategory && score >= 6
      ? selectedCategory.masterTitle
      : selectedCategory && score >= 4
        ? selectedCategory.goodTitle
        : "Nice Try!";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Wait-Time Trivia Quiz"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close quiz"
        className="animate-fade-in fixed inset-0 bg-black/75 backdrop-blur-[2px]"
      />

      <div className="animate-sheet-up sm:animate-modal-in relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#171717] ring-1 ring-white/10 sm:rounded-3xl">
        <div
          className="flex justify-center pt-2.5 sm:hidden"
          aria-hidden="true"
        >
          <span className="h-1 w-10 rounded-full bg-white/20" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-white/8 px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-2">
            {selectedCategory ? (
              <span className="text-xl leading-none" aria-hidden="true">
                {selectedCategory.emoji}
              </span>
            ) : (
              <Gamepad2 className="h-5 w-5 shrink-0 text-[#FF6B2C]" />
            )}
            <h2 className="truncate font-display text-lg font-bold text-white">
              {selectedCategory ? selectedCategory.title : "Pick a Quiz"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quiz modal"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#A1A1AA] transition-colors hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 sm:pb-6">
          {/* 1. CATEGORY SELECTION SCREEN */}
          {!selectedCategory && (
            <div>
              <p className="text-sm text-[#A1A1AA]">
                Choose a topic for a quick 8-question round while your order is
                prepared.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                {QUIZ_CATEGORIES.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => startCategory(category)}
                    className="flex min-h-[124px] flex-col items-start justify-between rounded-2xl bg-[#0D0D0D] p-3.5 text-left ring-1 ring-white/10 transition-all duration-150 hover:bg-[#202020] hover:ring-[#FF6B2C]/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C] active:scale-[0.98] sm:p-4"
                  >
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#171717] text-2xl ring-1 ring-white/8"
                      aria-hidden="true"
                    >
                      {category.emoji}
                    </span>
                    <div className="mt-3 min-w-0">
                      <h3 className="text-sm font-semibold leading-snug text-white">
                        {category.title}
                      </h3>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#A1A1AA] line-clamp-2 sm:text-xs">
                        {category.subtitle}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 2. END OF ROUND SUMMARY */}
          {selectedCategory && finished && (
            <div className="flex flex-col items-center py-4 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FF6B2C]/15 text-[#FF6B2C]">
                <Trophy className="h-8 w-8" />
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-[#FF6B2C]">
                {selectedCategory.title} Complete
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold text-white">
                {resultTitle}
              </h3>
              <p className="mt-2 font-display text-4xl font-bold text-white tabular-nums">
                {score} / {questions.length}
              </p>
              <p className="mt-2 text-sm text-[#A1A1AA]">
                {score >= 6
                  ? "Outstanding round while your meal is on the fire!"
                  : score >= 4
                    ? "Great effort — try another round or switch topics."
                    : "Give it another spin while the kitchen finishes up."}
              </p>

              <div className="mt-6 flex w-full flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handlePlayAgain}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47] active:bg-[#E55A1E]"
                >
                  <RotateCcw className="h-4 w-4" />
                  Play Again
                </button>
                <button
                  type="button"
                  onClick={handleBackToCategories}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#0D0D0D] px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/12 transition-colors hover:bg-[#202020]"
                >
                  <Grid2x2 className="h-4 w-4 text-[#FF6B2C]" />
                  Choose Another Category
                </button>
              </div>
            </div>
          )}

          {/* 3. ACTIVE QUESTION GAMEPLAY */}
          {selectedCategory && !finished && currentQuestion && (
            <div>
              {/* Back to Categories & Stats Row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleBackToCategories}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#0D0D0D] px-2.5 py-1 text-xs font-medium text-[#A1A1AA] ring-1 ring-white/10 transition-colors hover:text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Categories
                </button>

                <div className="flex items-center gap-3 text-xs font-semibold">
                  <span className="text-[#A1A1AA] tabular-nums">
                    Q{questionIndex + 1} / {questions.length}
                  </span>
                  <span className="text-[#FF6B2C] tabular-nums">
                    Score: {score}
                  </span>
                </div>
              </div>

              {/* 15s Timer Bar */}
              <div className="mt-3.5 flex items-center gap-2.5">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#0D0D0D]">
                  <div
                    className={`h-full transition-all duration-1000 ease-linear ${
                      timeLeft <= 5 ? "bg-red-500" : "bg-[#FF6B2C]"
                    }`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span
                  className={`inline-flex w-10 items-center justify-end gap-1 font-mono text-xs font-bold tabular-nums ${
                    timeLeft <= 5 ? "text-red-400" : "text-white"
                  }`}
                >
                  <Clock className="h-3 w-3" />
                  {timeLeft}s
                </span>
              </div>

              {/* Question Text */}
              <h3 className="mt-5 font-display text-xl font-bold leading-snug text-white">
                {currentQuestion.question}
              </h3>

              {/* 4 Multiple Choice Options */}
              <div className="mt-4 space-y-2.5">
                {currentQuestion.options.map((option, idx) => {
                  const isCorrect = idx === currentQuestion.correctIndex;
                  const isSelected = idx === selectedOption;

                  let buttonClass =
                    "bg-[#0D0D0D] text-white ring-white/10 hover:bg-[#202020] hover:ring-[#FF6B2C]/50";
                  if (isAnswered) {
                    if (isCorrect) {
                      buttonClass =
                        "bg-emerald-500/15 text-emerald-200 ring-emerald-500/60";
                    } else if (isSelected) {
                      buttonClass =
                        "bg-red-500/15 text-red-200 ring-red-500/60";
                    } else {
                      buttonClass =
                        "bg-[#0D0D0D]/60 text-[#A1A1AA]/60 ring-white/6";
                    }
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(idx)}
                      className={`flex min-h-[50px] w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium ring-1 transition-all duration-150 ${buttonClass} ${
                        !isAnswered ? "active:scale-[0.99]" : "cursor-default"
                      }`}
                    >
                      <span>{option}</span>
                      {isAnswered && isCorrect && (
                        <Check
                          className="h-4.5 w-4.5 shrink-0 text-emerald-400"
                          strokeWidth={2.5}
                        />
                      )}
                      {isAnswered && isSelected && !isCorrect && (
                        <X
                          className="h-4.5 w-4.5 shrink-0 text-red-400"
                          strokeWidth={2.5}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Instant Right/Wrong Feedback & Next CTA */}
              {isAnswered && (
                <div className="mt-4 space-y-3">
                  <div className="rounded-xl bg-[#0D0D0D] p-3.5 text-xs leading-relaxed ring-1 ring-white/8">
                    <p
                      className={`font-semibold ${
                        selectedOption === currentQuestion.correctIndex
                          ? "text-emerald-400"
                          : timedOut
                            ? "text-amber-400"
                            : "text-red-400"
                      }`}
                    >
                      {selectedOption === currentQuestion.correctIndex
                        ? "Correct!"
                        : timedOut
                          ? "Time's up!"
                          : "Not quite!"}
                    </p>
                    <p className="mt-1 text-[#A1A1AA]">
                      {currentQuestion.fact}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleNext}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47] active:bg-[#E55A1E]"
                  >
                    {questionIndex + 1 >= questions.length
                      ? "See Final Score"
                      : "Next Question"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
