const { randomUUID } = require('crypto');

const DISPLAY_KEYS = ['A', 'B', 'C', 'D'];
const MAX_TAB_WARNINGS = 3;

const shuffleArray = (items) => {
  const next = [...items];

  for (let index = next.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
  }

  return next;
};

const orderQuestions = (questionRows) => {
  const hasSections = questionRows.some((question) => question.section_id);
  if (!hasSections) {
    return shuffleArray(questionRows);
  }

  const sectionOrderMap = new Map();
  questionRows.forEach((question) => {
    const key = question.section_id || `general-${question.subject_id || 0}`;
    if (!sectionOrderMap.has(key)) {
      sectionOrderMap.set(key, {
        sectionId: question.section_id || null,
        title: question.section_title || question.subject_name || 'General',
        displayOrder: question.section_order || 999,
        questions: []
      });
    }

    sectionOrderMap.get(key).questions.push(question);
  });

  return Array.from(sectionOrderMap.values())
    .sort((left, right) => left.displayOrder - right.displayOrder)
    .flatMap((section) => shuffleArray(section.questions));
};

const buildSections = (secureQuestions) => {
  const sections = [];
  const sectionIndex = new Map();

  secureQuestions.forEach((question) => {
    const key = question.sectionId || `general-${question.subjectId || 0}-${question.sectionTitle}`;
    if (!sectionIndex.has(key)) {
      sectionIndex.set(key, {
        id: question.sectionId || null,
        title: question.sectionTitle || question.subjectName || 'General',
        subjectId: question.subjectId || null,
        subjectName: question.subjectName || null,
        displayOrder: question.sectionOrder || sections.length + 1,
        startSerial: question.serial,
        endSerial: question.serial,
        totalQuestions: 1
      });
      sections.push(sectionIndex.get(key));
      return;
    }

    const section = sectionIndex.get(key);
    section.endSerial = question.serial;
    section.totalQuestions += 1;
  });

  return sections.sort((left, right) => left.displayOrder - right.displayOrder);
};

const buildAttemptQuestions = (questionRows) => {
  const orderedQuestions = orderQuestions(questionRows);

  const mapped = orderedQuestions.map((question, index) => {
    const shuffledOptions = shuffleArray(
      DISPLAY_KEYS.map((originalKey) => ({
        originalKey,
        value: question[`option_${originalKey.toLowerCase()}`]
      }))
    );

    const optionMap = shuffledOptions.map((option, optionIndex) => ({
      optionId: randomUUID(),
      displayKey: DISPLAY_KEYS[optionIndex],
      originalKey: option.originalKey,
      value: option.value
    }));

    return {
      publicQuestion: {
        questionId: question.id,
        serial: index + 1,
        questionText: question.question_text,
        sectionId: question.section_id || null,
        sectionTitle: question.section_title || question.subject_name || 'General',
        subjectName: question.subject_name || null,
        chapterName: question.chapter_name || null,
        options: optionMap.map(({ optionId, displayKey, value }) => ({
          optionId,
          key: displayKey,
          value
        }))
      },
      secureQuestion: {
        questionId: question.id,
        serial: index + 1,
        questionText: question.question_text,
        correctOriginalKey: question.correct_option,
        sectionId: question.section_id || null,
        sectionTitle: question.section_title || question.subject_name || 'General',
        sectionOrder: question.section_order || 999,
        subjectId: question.subject_id || null,
        subjectName: question.subject_name || null,
        chapterId: question.chapter_id || null,
        chapterName: question.chapter_name || null,
        optionMap: optionMap.map(({ optionId, displayKey, originalKey }) => ({
          optionId,
          displayKey,
          originalKey
        }))
      }
    };
  });

  const secureQuestions = mapped.map((item) => item.secureQuestion);

  return {
    publicQuestions: mapped.map((item) => item.publicQuestion),
    secureQuestions,
    sections: buildSections(secureQuestions)
  };
};

const parseJsonField = (value, fallback) => {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    return fallback;
  }
};

const normalizeAnswerPayload = (answers = []) => {
  const answerMap = new Map();

  answers.forEach((answer) => {
    const questionId = Number(answer.questionId);
    const selectedOptionId = answer.selectedOptionId;
    const selectedDisplayKey = answer.selectedDisplayKey || null;

    if (!questionId || (!selectedOptionId && !selectedDisplayKey)) {
      return;
    }

    answerMap.set(questionId, {
      questionId,
      selectedOptionId: selectedOptionId || null,
      selectedDisplayKey
    });
  });

  return Array.from(answerMap.values());
};

const createBreakdownBucket = (name) => ({
  name,
  totalQuestions: 0,
  attemptedQuestions: 0,
  correctAnswers: 0,
  wrongAnswers: 0,
  unanswered: 0,
  accuracyPercentage: 0
});

const finalizeBreakdown = (breakdownMap) =>
  Array.from(breakdownMap.values()).map((item) => ({
    ...item,
    accuracyPercentage: item.attemptedQuestions
      ? Number(((item.correctAnswers / item.attemptedQuestions) * 100).toFixed(2))
      : 0
  }));

const gradeAttemptPayload = (questionPayload, answers) => {
  const answerMap = new Map(
    normalizeAnswerPayload(answers).map((answer) => [answer.questionId, answer])
  );

  let correctAnswers = 0;
  let attempted = 0;
  const sectionBreakdown = new Map();
  const chapterBreakdown = new Map();

  questionPayload.forEach((question) => {
    const sectionKey = question.sectionId || `section-${question.sectionTitle}`;
    const chapterKey = question.chapterId || `chapter-${question.chapterName || 'General'}`;

    if (!sectionBreakdown.has(sectionKey)) {
      sectionBreakdown.set(sectionKey, createBreakdownBucket(question.sectionTitle || 'General'));
    }

    if (!chapterBreakdown.has(chapterKey)) {
      chapterBreakdown.set(chapterKey, createBreakdownBucket(question.chapterName || 'Mixed Coverage'));
    }

    const sectionStats = sectionBreakdown.get(sectionKey);
    const chapterStats = chapterBreakdown.get(chapterKey);
    sectionStats.totalQuestions += 1;
    chapterStats.totalQuestions += 1;

    const submittedAnswer = answerMap.get(Number(question.questionId));
    if (!submittedAnswer) {
      sectionStats.unanswered += 1;
      chapterStats.unanswered += 1;
      return;
    }

    attempted += 1;
    sectionStats.attemptedQuestions += 1;
    chapterStats.attemptedQuestions += 1;

    const matchedOption = question.optionMap.find(
      (option) =>
        option.optionId === submittedAnswer.selectedOptionId ||
        option.displayKey === submittedAnswer.selectedDisplayKey
    );

    if (matchedOption && matchedOption.originalKey === question.correctOriginalKey) {
      correctAnswers += 1;
      sectionStats.correctAnswers += 1;
      chapterStats.correctAnswers += 1;
      return;
    }

    sectionStats.wrongAnswers += 1;
    chapterStats.wrongAnswers += 1;
  });

  const totalQuestions = questionPayload.length;
  const wrongAnswers = Math.max(attempted - correctAnswers, 0);
  const unanswered = Math.max(totalQuestions - attempted, 0);
  const scorePercentage = totalQuestions
    ? Number(((correctAnswers / totalQuestions) * 100).toFixed(2))
    : 0;
  const accuracyPercentage = attempted
    ? Number(((correctAnswers / attempted) * 100).toFixed(2))
    : 0;

  return {
    totalQuestions,
    correctAnswers,
    wrongAnswers,
    unanswered,
    scorePercentage,
    accuracyPercentage,
    sectionBreakdown: finalizeBreakdown(sectionBreakdown),
    chapterBreakdown: finalizeBreakdown(chapterBreakdown)
  };
};

module.exports = {
  MAX_TAB_WARNINGS,
  buildAttemptQuestions,
  gradeAttemptPayload,
  normalizeAnswerPayload,
  parseJsonField,
  shuffleArray
};
