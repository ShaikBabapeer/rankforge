import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { palette, spacing } from '../../theme';

const SECTIONS = [
  {
    title: 'Physics',
    questions: [
      {
        id: 1,
        text: 'The SI unit of power is:',
        options: ['Joule', 'Pascal', 'Watt', 'Newton'],
        correctIndex: 2
      },
      {
        id: 2,
        text: 'For uniform circular motion, acceleration is always:',
        options: ['Zero', 'Towards center', 'Away from center', 'Constant in direction'],
        correctIndex: 1
      }
    ]
  },
  {
    title: 'Chemistry',
    questions: [
      {
        id: 3,
        text: 'Avogadro number is:',
        options: ['6.022 x 10^23', '3 x 10^8', '1.6 x 10^-19', '9.8 m/s^2'],
        correctIndex: 0
      },
      {
        id: 4,
        text: 'The pH of a neutral solution is:',
        options: ['1', '7', '10', '14'],
        correctIndex: 1
      }
    ]
  },
  {
    title: 'Mathematics',
    questions: [
      {
        id: 5,
        text: 'Derivative of x^2 is:',
        options: ['x', '2x', 'x^3', '2'],
        correctIndex: 1
      },
      {
        id: 6,
        text: 'sin^2 theta + cos^2 theta =',
        options: ['0', '1', '2', 'theta'],
        correctIndex: 1
      }
    ]
  }
];

const EXAM_SECONDS = 3 * 60 * 60;

function flattenQuestions() {
  const questions = [];

  SECTIONS.forEach((section, sectionIndex) => {
    section.questions.forEach((question, questionIndex) => {
      questions.push({
        ...question,
        sectionTitle: section.title,
        sectionIndex,
        questionIndex
      });
    });
  });

  return questions;
}

function formatTime(totalSeconds) {
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

export default function MockTestScreen({ navigation }) {
  const questions = useMemo(() => flattenQuestions(), []);
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [activeQuestionId, setActiveQuestionId] = useState(questions[0].id);
  const [answers, setAnswers] = useState({});
  const [reviewMarks, setReviewMarks] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(EXAM_SECONDS);
  const submittedRef = useRef(false);
  const answersRef = useRef({});

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const activeSection = SECTIONS[activeSectionIndex];
  const activeQuestion =
    questions.find((question) => question.id === activeQuestionId) || activeSection.questions[0];

  const submitMock = () => {
    if (submittedRef.current) {
      return;
    }

    submittedRef.current = true;
    const sectionBreakdown = SECTIONS.map((section) => {
      const sectionQuestions = questions.filter((question) => question.sectionTitle === section.title);
      const correctAnswers = sectionQuestions.reduce((total, question) => {
        return answersRef.current[question.id] === question.correctIndex ? total + 1 : total;
      }, 0);
      const attemptedQuestions = sectionQuestions.filter((question) => answersRef.current[question.id] !== undefined).length;

      return {
        title: section.title,
        correctAnswers,
        attemptedQuestions,
        totalQuestions: sectionQuestions.length
      };
    });

    const totalQuestions = questions.length;
    const correctAnswers = questions.reduce((total, question) => {
      return answersRef.current[question.id] === question.correctIndex ? total + 1 : total;
    }, 0);
    const attemptedQuestions = questions.filter((question) => answersRef.current[question.id] !== undefined).length;
    const wrongAnswers = Math.max(attemptedQuestions - correctAnswers, 0);
    const unanswered = totalQuestions - attemptedQuestions;

    navigation.replace('Result', {
      reason: 'manual_submit',
      autoSubmitted: false,
      correctAnswers,
      wrongAnswers,
      unanswered,
      scorePercentage: Number(((correctAnswers / totalQuestions) * 100).toFixed(2)),
      breakdown: sectionBreakdown
    });
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          clearInterval(interval);
          if (!submittedRef.current) {
            submittedRef.current = true;
            const sectionBreakdown = SECTIONS.map((section) => {
              const sectionQuestions = questions.filter((question) => question.sectionTitle === section.title);
              const correctAnswers = sectionQuestions.reduce((total, question) => {
                return answersRef.current[question.id] === question.correctIndex ? total + 1 : total;
              }, 0);
              const attemptedQuestions = sectionQuestions.filter((question) => answersRef.current[question.id] !== undefined).length;

              return {
                title: section.title,
                correctAnswers,
                attemptedQuestions,
                totalQuestions: sectionQuestions.length
              };
            });

            const totalQuestions = questions.length;
            const correctAnswers = questions.reduce((total, question) => {
              return answersRef.current[question.id] === question.correctIndex ? total + 1 : total;
            }, 0);
            const attemptedQuestions = questions.filter((question) => answersRef.current[question.id] !== undefined).length;
            const wrongAnswers = Math.max(attemptedQuestions - correctAnswers, 0);
            const unanswered = totalQuestions - attemptedQuestions;

            navigation.replace('Result', {
              reason: 'timer_expired',
              autoSubmitted: true,
              correctAnswers,
              wrongAnswers,
              unanswered,
              scorePercentage: Number(((correctAnswers / totalQuestions) * 100).toFixed(2)),
              breakdown: sectionBreakdown
            });
          }
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [navigation, questions]);

  const askForSubmit = () => {
    Alert.alert(
      'Submit mock test?',
      'Make sure you reviewed marked questions before final submission.',
      [
        { text: 'Continue exam', style: 'cancel' },
        { text: 'Submit', onPress: submitMock }
      ]
    );
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.heroKicker}>Full Mock Test</Text>
        <Text style={styles.heroTitle}>Section-based real exam simulation with review markers and submit confirmation.</Text>
      </View>

      <View style={styles.timerStrip}>
        <Text style={styles.timer}>{formatTime(secondsLeft)}</Text>
        <Text style={styles.meta}>{Object.keys(reviewMarks).length} marked for review</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sectionTabs}>
        {SECTIONS.map((section, index) => (
          <Pressable
            key={section.title}
            onPress={() => {
              setActiveSectionIndex(index);
              setActiveQuestionId(SECTIONS[index].questions[0].id);
            }}
            style={[styles.sectionTab, activeSectionIndex === index && styles.sectionTabActive]}
          >
            <Text style={[styles.sectionTabText, activeSectionIndex === index && styles.sectionTabTextActive]}>
              {section.title}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.questionCard}>
        <Text style={styles.sectionLabel}>{activeQuestion.sectionTitle}</Text>
        <Text style={styles.questionText}>{activeQuestion.text}</Text>
        {activeQuestion.options.map((option, index) => (
          <Pressable
            key={`${activeQuestion.id}-${index}`}
            onPress={() =>
              setAnswers((current) => ({
                ...current,
                [activeQuestion.id]: index
              }))
            }
            style={[styles.option, answers[activeQuestion.id] === index && styles.optionActive]}
          >
            <Text style={[styles.optionText, answers[activeQuestion.id] === index && styles.optionTextActive]}>
              {String.fromCharCode(65 + index)}. {option}
            </Text>
          </Pressable>
        ))}

        <View style={styles.actionRow}>
          <Pressable
            style={styles.reviewButton}
            onPress={() =>
              setReviewMarks((current) => {
                const next = { ...current };
                if (next[activeQuestion.id]) {
                  delete next[activeQuestion.id];
                } else {
                  next[activeQuestion.id] = true;
                }
                return next;
              })
            }
          >
            <Text style={styles.reviewButtonText}>
              {reviewMarks[activeQuestion.id] ? 'Remove Review Flag' : 'Mark for Review'}
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.jumpPanel}>
        <Text style={styles.jumpTitle}>Question Navigator</Text>
        <View style={styles.jumpGrid}>
          {questions
            .filter((question) => question.sectionTitle === activeSection.title)
            .map((question) => (
              <Pressable
                key={question.id}
                onPress={() => setActiveQuestionId(question.id)}
                style={[
                  styles.jumpPill,
                  activeQuestionId === question.id && styles.jumpPillActive,
                  reviewMarks[question.id] && styles.jumpPillReview
                ]}
              >
                <Text style={styles.jumpText}>{question.questionIndex + 1}</Text>
              </Pressable>
            ))}
        </View>
      </View>

      <Pressable style={styles.submitButton} onPress={askForSubmit}>
        <Text style={styles.submitText}>Submit mock test</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.canvas
  },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl
  },
  hero: {
    backgroundColor: palette.ink,
    borderRadius: 28,
    padding: spacing.lg,
    marginBottom: spacing.md
  },
  heroKicker: {
    color: '#FDBA74',
    fontWeight: '700',
    marginBottom: spacing.xs
  },
  heroTitle: {
    color: '#fff',
    fontSize: 22,
    lineHeight: 30,
    fontWeight: '700'
  },
  timerStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md
  },
  timer: {
    color: palette.primary,
    fontWeight: '700',
    fontSize: 16
  },
  meta: {
    color: palette.slate
  },
  sectionTabs: {
    marginBottom: spacing.md
  },
  sectionTab: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 16,
    marginRight: spacing.sm
  },
  sectionTabActive: {
    backgroundColor: palette.accent
  },
  sectionTabText: {
    color: palette.ink,
    fontWeight: '700'
  },
  sectionTabTextActive: {
    color: '#fff'
  },
  questionCard: {
    backgroundColor: palette.card,
    borderRadius: 24,
    padding: spacing.lg,
    marginBottom: spacing.md
  },
  sectionLabel: {
    color: palette.primary,
    fontWeight: '700',
    marginBottom: spacing.xs
  },
  questionText: {
    color: palette.ink,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: spacing.md
  },
  option: {
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.sm
  },
  optionActive: {
    backgroundColor: '#FFF7ED',
    borderColor: palette.primary
  },
  optionText: {
    color: palette.ink
  },
  optionTextActive: {
    color: palette.primary,
    fontWeight: '700'
  },
  actionRow: {
    marginTop: spacing.sm
  },
  reviewButton: {
    backgroundColor: '#FEF3C7',
    borderRadius: 16,
    padding: spacing.md,
    alignItems: 'center'
  },
  reviewButtonText: {
    color: '#92400E',
    fontWeight: '700'
  },
  jumpPanel: {
    backgroundColor: palette.card,
    borderRadius: 24,
    padding: spacing.lg,
    marginBottom: spacing.md
  },
  jumpTitle: {
    color: palette.ink,
    fontWeight: '700',
    marginBottom: spacing.sm
  },
  jumpGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  jumpPill: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
    marginBottom: spacing.xs
  },
  jumpPillActive: {
    backgroundColor: palette.accent
  },
  jumpPillReview: {
    borderWidth: 2,
    borderColor: palette.warning
  },
  jumpText: {
    color: palette.ink,
    fontWeight: '700'
  },
  submitButton: {
    backgroundColor: palette.primary,
    borderRadius: 18,
    padding: spacing.md,
    alignItems: 'center'
  },
  submitText: {
    color: '#fff',
    fontWeight: '700'
  }
});
