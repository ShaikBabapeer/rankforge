const { shuffleArray } = require('./examSecurity');

const TEST_CONFIG = {
  eamcet: {
    daily: {
      durationMinutes: 25,
      titlePrefix: 'EAMCET Daily Drill',
      sections: [
        { subjectName: 'Physics', questionCount: 4 },
        { subjectName: 'Chemistry', questionCount: 4 },
        { subjectName: 'Mathematics', questionCount: 4 }
      ]
    },
    weekly: {
      durationMinutes: 90,
      titlePrefix: 'EAMCET Weekly Challenge',
      sections: [
        { subjectName: 'Physics', questionCount: 15 },
        { subjectName: 'Chemistry', questionCount: 15 },
        { subjectName: 'Mathematics', questionCount: 15 }
      ]
    },
    mock: {
      durationMinutes: 180,
      titlePrefix: 'EAMCET Grand Mock',
      sections: [
        { subjectName: 'Physics', questionCount: 40 },
        { subjectName: 'Chemistry', questionCount: 40 },
        { subjectName: 'Mathematics', questionCount: 80 }
      ]
    }
  },
  neet: {
    daily: {
      durationMinutes: 25,
      titlePrefix: 'NEET Daily Drill',
      sections: [
        { subjectName: 'Physics', questionCount: 4 },
        { subjectName: 'Chemistry', questionCount: 4 },
        { subjectName: 'Biology', questionCount: 6 }
      ]
    },
    weekly: {
      durationMinutes: 100,
      titlePrefix: 'NEET Weekly Challenge',
      sections: [
        { subjectName: 'Physics', questionCount: 12 },
        { subjectName: 'Chemistry', questionCount: 12 },
        { subjectName: 'Biology', questionCount: 24 }
      ]
    },
    mock: {
      durationMinutes: 200,
      titlePrefix: 'NEET Grand Mock',
      sections: [
        { subjectName: 'Physics', questionCount: 45 },
        { subjectName: 'Chemistry', questionCount: 45 },
        { subjectName: 'Biology', questionCount: 90 }
      ]
    }
  },
  jee_mains: {
    daily: {
      durationMinutes: 25,
      titlePrefix: 'JEE Daily Drill',
      sections: [
        { subjectName: 'Physics', questionCount: 4 },
        { subjectName: 'Chemistry', questionCount: 4 },
        { subjectName: 'Mathematics', questionCount: 4 }
      ]
    },
    weekly: {
      durationMinutes: 90,
      titlePrefix: 'JEE Weekly Challenge',
      sections: [
        { subjectName: 'Physics', questionCount: 14 },
        { subjectName: 'Chemistry', questionCount: 14 },
        { subjectName: 'Mathematics', questionCount: 14 }
      ]
    },
    mock: {
      durationMinutes: 180,
      titlePrefix: 'JEE Grand Mock',
      sections: [
        { subjectName: 'Physics', questionCount: 25 },
        { subjectName: 'Chemistry', questionCount: 25 },
        { subjectName: 'Mathematics', questionCount: 25 }
      ]
    }
  }
};

const getTestConfig = (examCategory = 'eamcet', testType = 'daily') => {
  const categoryConfig = TEST_CONFIG[examCategory] || TEST_CONFIG.eamcet;
  return categoryConfig[testType] || categoryConfig.daily;
};

const pickQuestionsForBlueprint = (questionBank, examCategory, testType) => {
  const config = getTestConfig(examCategory, testType);
  const selectedQuestions = [];
  const sectionPlan = [];

  config.sections.forEach((section, index) => {
    const subjectQuestions = shuffleArray(
      questionBank.filter((question) => question.subject_name === section.subjectName)
    );
    const chosen = subjectQuestions.slice(0, section.questionCount);

    if (!chosen.length) {
      return;
    }

    const sectionTitle =
      testType === 'mock' ? `${section.subjectName} Section` : `${section.subjectName} Focus`;

    sectionPlan.push({
      title: sectionTitle,
      subjectName: section.subjectName,
      displayOrder: index + 1,
      totalQuestions: chosen.length
    });

    selectedQuestions.push(
      ...chosen.map((question) => ({
        ...question,
        generatedSectionTitle: sectionTitle,
        generatedSectionOrder: index + 1
      }))
    );
  });

  return {
    config,
    selectedQuestions,
    sectionPlan
  };
};

const createGeneratedTitle = (examCategory, testType, scheduleDate) => {
  const config = getTestConfig(examCategory, testType);
  const dateLabel = scheduleDate || new Date().toISOString().slice(0, 10);
  return `${config.titlePrefix} ${dateLabel}`;
};

module.exports = {
  createGeneratedTitle,
  getTestConfig,
  pickQuestionsForBlueprint
};
