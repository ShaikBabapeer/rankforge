import { useEffect, useMemo, useRef, useState } from 'react';

const DISPLAY_KEYS = ['A', 'B', 'C', 'D'];
const MAX_WARNINGS = 3;
const EXAM_DURATION_SECONDS = 15 * 60;

const QUESTION_BANK = [
  {
    id: 1,
    questionText: 'Which quantity has SI unit m/s^2?',
    options: {
      A: 'Velocity',
      B: 'Acceleration',
      C: 'Momentum',
      D: 'Force'
    },
    correctKey: 'B'
  },
  {
    id: 2,
    questionText: 'Which orbital can hold a maximum of 2 electrons?',
    options: {
      A: 's orbital',
      B: 'p orbital',
      C: 'd orbital',
      D: 'f orbital'
    },
    correctKey: 'A'
  },
  {
    id: 3,
    questionText: 'If sin theta = 1, theta equals:',
    options: {
      A: '0 degrees',
      B: '30 degrees',
      C: '90 degrees',
      D: '180 degrees'
    },
    correctKey: 'C'
  }
];

function shuffle(items) {
  const next = [...items];

  for (let index = next.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
  }

  return next;
}

function buildSession() {
  return {
    questions: shuffle(QUESTION_BANK).map((question, index) => {
      const shuffledOptions = shuffle(
        DISPLAY_KEYS.map((key) => ({
          originalKey: key,
          value: question.options[key]
        }))
      );

      const options = shuffledOptions.map((option, optionIndex) => ({
        key: DISPLAY_KEYS[optionIndex],
        value: option.value,
        originalKey: option.originalKey
      }));

      return {
        id: question.id,
        serial: index + 1,
        questionText: question.questionText,
        correctDisplayKey: options.find((option) => option.originalKey === question.correctKey)?.key,
        options
      };
    })
  };
}

function formatTime(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export default function SecureExamPreview() {
  const examRef = useRef(null);
  const submittedRef = useRef(false);
  const [session, setSession] = useState(() => buildSession());
  const [examActive, setExamActive] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitReason, setSubmitReason] = useState(null);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(EXAM_DURATION_SECONDS);
  const [warningCount, setWarningCount] = useState(0);
  const [fullscreenExitCount, setFullscreenExitCount] = useState(0);
  const [securityMessage, setSecurityMessage] = useState('Strict mode ready. Fullscreen is required to start.');

  useEffect(() => {
    submittedRef.current = submitted;
  }, [submitted]);

  const score = useMemo(
    () =>
      session.questions.reduce((total, question) => {
        return answers[question.id] === question.correctDisplayKey ? total + 1 : total;
      }, 0),
    [answers, session.questions]
  );

  const finalizeExam = (reason) => {
    if (submittedRef.current) {
      return;
    }

    submittedRef.current = true;
    setSubmitted(true);
    setExamActive(false);
    setSubmitReason(reason);

    if (reason === 'tab_limit') {
      setSecurityMessage('Third tab switch detected. Exam auto-submitted.');
    } else if (reason === 'timer_expired') {
      setSecurityMessage('Timer expired. Exam auto-submitted.');
    } else {
      setSecurityMessage('Exam submitted and secure mode closed.');
    }

    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  };

  const startExam = async () => {
    const nextSession = buildSession();
    setSession(nextSession);
    setAnswers({});
    setTimeLeft(EXAM_DURATION_SECONDS);
    setWarningCount(0);
    setFullscreenExitCount(0);
    setActiveQuestionIndex(0);
    setSubmitted(false);
    setSubmitReason(null);
    submittedRef.current = false;

    try {
      if (examRef.current?.requestFullscreen) {
        await examRef.current.requestFullscreen();
      }
    } catch (error) {
      setSecurityMessage('Fullscreen was blocked by the browser. Secure mode still started, but this should be enforced in production.');
    }

    setExamActive(true);
    setSecurityMessage('Strict mode active. Any third tab switch will auto-submit the exam.');
  };

  useEffect(() => {
    if (!examActive || submitted) {
      return undefined;
    }

    const interval = window.setInterval(() => {
      setTimeLeft((current) => {
        if (current <= 1) {
          window.clearInterval(interval);
          finalizeExam('timer_expired');
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, [examActive, submitted]);

  useEffect(() => {
    if (!examActive || submitted) {
      return undefined;
    }

    const handleVisibility = () => {
      if (document.visibilityState !== 'hidden') {
        return;
      }

      setWarningCount((current) => {
        const next = current + 1;

        if (next >= MAX_WARNINGS) {
          finalizeExam('tab_limit');
        } else if (next === 2) {
          setSecurityMessage('Final warning. One more tab switch will auto-submit the exam.');
        } else {
          setSecurityMessage('Warning 1 of 3. Tab switch detected.');
        }

        return next;
      });
    };

    const handleFullscreenChange = () => {
      if (!examActive || submittedRef.current) {
        return;
      }

      if (!document.fullscreenElement) {
        setFullscreenExitCount((current) => current + 1);
        setSecurityMessage('Fullscreen exited. Resume exam mode immediately.');
      }
    };

    const blockEvent = (event) => {
      event.preventDefault();
      setSecurityMessage('Copy, paste, selection, and right click are disabled during the exam.');
    };

    const blockShortcuts = (event) => {
      if ((event.ctrlKey || event.metaKey) && ['c', 'v', 'x', 'a'].includes(event.key.toLowerCase())) {
        event.preventDefault();
        setSecurityMessage('Clipboard shortcuts are disabled during the exam.');
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('copy', blockEvent);
    document.addEventListener('paste', blockEvent);
    document.addEventListener('cut', blockEvent);
    document.addEventListener('contextmenu', blockEvent);
    document.addEventListener('selectstart', blockEvent);
    document.addEventListener('keydown', blockShortcuts);
    document.body.classList.add('exam-locked');

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('copy', blockEvent);
      document.removeEventListener('paste', blockEvent);
      document.removeEventListener('cut', blockEvent);
      document.removeEventListener('contextmenu', blockEvent);
      document.removeEventListener('selectstart', blockEvent);
      document.removeEventListener('keydown', blockShortcuts);
      document.body.classList.remove('exam-locked');
    };
  }, [examActive, submitted]);

  const activeQuestion = session.questions[activeQuestionIndex];

  return (
    <section className="panel exam-preview" id="tests">
      <div className="panel-header">
        <div>
          <h2>Secure Exam Preview</h2>
          <p className="metric-hint">Browser-side Phase 2 controls for student web exam mode.</p>
        </div>
        <button onClick={startExam}>Start Secure Exam</button>
      </div>

      <div className="security-banner">{securityMessage}</div>

      <div className="exam-shell" ref={examRef}>
        <div className="exam-toolbar">
          <strong>{formatTime(timeLeft)}</strong>
          <span>Warnings: {warningCount}/{MAX_WARNINGS}</span>
          <span>Fullscreen exits: {fullscreenExitCount}</span>
        </div>

        {!examActive && !submitted ? (
          <div className="result-preview">
            <h3>Strict mode is idle</h3>
            <p>Starting the exam randomizes questions and options, requests fullscreen, and activates browser protections.</p>
          </div>
        ) : !submitted && activeQuestion ? (
          <>
            <div className="exam-question">
              <p className="metric-label">
                Question {activeQuestion.serial} of {session.questions.length}
              </p>
              <h3>{activeQuestion.questionText}</h3>
            </div>

            <div className="option-grid">
              {activeQuestion.options.map((option) => (
                <button
                  className={answers[activeQuestion.id] === option.key ? 'option-card active' : 'option-card'}
                  key={`${activeQuestion.id}-${option.key}`}
                  onClick={() =>
                    setAnswers((current) => ({
                      ...current,
                      [activeQuestion.id]: option.key
                    }))
                  }
                >
                  <strong>{option.key}</strong>
                  <span>{option.value}</span>
                </button>
              ))}
            </div>

            <div className="question-jump">
              {session.questions.map((question, index) => (
                <button
                  key={question.id}
                  className={index === activeQuestionIndex ? 'jump-pill active' : 'jump-pill'}
                  onClick={() => setActiveQuestionIndex(index)}
                >
                  {index + 1}
                </button>
              ))}
            </div>

            <div className="exam-actions">
              <button onClick={() => setActiveQuestionIndex((current) => Math.max(current - 1, 0))}>
                Previous
              </button>
              <button onClick={() => setActiveQuestionIndex((current) => Math.min(current + 1, session.questions.length - 1))}>
                Next
              </button>
              <button onClick={() => finalizeExam('manual_submit')}>Submit</button>
            </div>

            {examActive && !document.fullscreenElement ? (
              <div className="fullscreen-banner">
                <p>Fullscreen is required in secure mode.</p>
                <button onClick={() => examRef.current?.requestFullscreen?.()}>Resume Fullscreen</button>
              </div>
            ) : null}
          </>
        ) : (
          <div className="result-preview">
            <h3>{submitReason === 'manual_submit' ? 'Exam submitted' : 'Auto-submitted exam'}</h3>
            <p>
              Score: {score}/{session.questions.length}
            </p>
            <p>
              Reason: {submitReason === 'manual_submit' ? 'Student submit' : submitReason || 'Not started'}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
