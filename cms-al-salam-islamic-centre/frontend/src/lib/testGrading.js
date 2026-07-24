function hashId(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

export function isObjectiveType(type) {
  return type === 'Multiple Choice' || type === 'True / False' || type === 'Matching';
}

export function isSubjectiveType(type) {
  return type === 'Short Answer' || type === 'Long Answer';
}

export function correctMcText(question) {
  const correct = question?.options?.find((o) => o.correct);
  return correct?.text || question?.options?.[0]?.text || '';
}

export function autoGradeObjective(question, answer) {
  if (!question || !isObjectiveType(question.type)) {
    return { ...answer, auto_graded: false };
  }

  const max = answer.max ?? question.points ?? 1;
  const student = (answer.student_answer || '').trim();

  if (question.type === 'Multiple Choice') {
    const correctText = correctMcText(question);
    const isCorrect = student && correctText && student === correctText.trim();
    return {
      ...answer,
      max,
      awarded: isCorrect ? max : 0,
      result: isCorrect ? 'Correct' : 'Incorrect',
      auto_graded: true,
      correct_answer: isCorrect ? undefined : correctText,
    };
  }

  if (question.type === 'True / False') {
    const correct = question.correct_answer;
    const isCorrect = student === correct;
    return {
      ...answer,
      max,
      awarded: isCorrect ? max : 0,
      result: isCorrect ? 'Correct' : 'Incorrect',
      auto_graded: true,
      correct_answer: isCorrect ? undefined : correct,
    };
  }

  return { ...answer, max, auto_graded: true };
}

export function synthesizeDemoAnswer(question, sub) {
  const max = question.points || 1;
  const seed = hashId(`${sub.id}-${question.id}`);

  if (question.type === 'Multiple Choice') {
    const options = question.options || [];
    const correctText = correctMcText(question);
    const wrong = options.find((o) => o.text !== correctText);
    const pickCorrect = seed % 3 !== 0;
    return {
      question_id: question.id,
      student_answer: pickCorrect ? correctText : wrong?.text || options[0]?.text || '',
      max,
      result: 'Pending',
      awarded: null,
    };
  }

  if (question.type === 'True / False') {
    const pick = seed % 2 === 0 ? question.correct_answer : question.correct_answer === 'True' ? 'False' : 'True';
    return {
      question_id: question.id,
      student_answer: pick,
      max,
      result: 'Pending',
      awarded: null,
    };
  }

  if (isSubjectiveType(question.type)) {
    const samples = {
      'Short Answer':
        'Wudu helps me pause and prepare spiritually. I notice I feel more focused when I take my time with each step.',
      'Long Answer':
        'This topic reminded me that Islam cares about both outward cleanliness and inward sincerity. I want to carry that awareness into my daily prayers.',
    };
    return {
      question_id: question.id,
      student_answer: samples[question.type] || 'Student reflection response.',
      max,
      result: 'Pending',
      awarded: null,
      auto_graded: false,
      expected_points: question.expected,
    };
  }

  return {
    question_id: question.id,
    student_answer: '',
    max,
    result: 'Pending',
    awarded: null,
    auto_graded: false,
  };
}

export function enrichSubmissionAnswers(sub, test, questions) {
  if (!questions?.length) return sub;

  const gradingType = sub.grading_type || test?.grading_type;
  const autoCapable = gradingType === 'Auto-graded' || gradingType === 'Mixed';
  const qById = Object.fromEntries(questions.map((q) => [q.id, q]));

  let answers = [...(sub.answers || [])];
  for (const q of questions) {
    if (!answers.some((a) => a.question_id === q.id)) {
      answers.push(synthesizeDemoAnswer(q, sub));
    }
  }

  answers = answers.map((raw) => {
    const q = qById[raw.question_id];
    if (!q) return raw;

    let answer = {
      ...raw,
      max: raw.max ?? q.points ?? 1,
    };

    if (!answer.student_answer?.trim() && autoCapable) {
      answer = { ...answer, ...synthesizeDemoAnswer(q, sub) };
    }

    if (isObjectiveType(q.type) && (autoCapable || answer.auto_graded === true)) {
      return autoGradeObjective(q, answer);
    }

    if (isSubjectiveType(q.type)) {
      return {
        ...answer,
        auto_graded: false,
        expected_points: answer.expected_points || q.expected,
      };
    }

    return answer;
  });

  const max_total = answers.reduce((sum, a) => sum + (a.max || 0), 0);
  const scored = answers.reduce((sum, a) => sum + (a.awarded ?? 0), 0);
  const manualPending = answers.some(
    (a) => !a.auto_graded && (a.awarded == null || a.result === 'Pending')
  );

  return {
    ...sub,
    answers,
    max_total,
    total: scored,
    percentage: max_total ? Math.round((scored / max_total) * 100) : null,
    grading_type: sub.grading_type || test?.grading_type,
    status:
      sub.status === 'Passed' || sub.status === 'Failed'
        ? sub.status
        : manualPending
          ? 'Pending Manual Grading'
          : sub.status,
  };
}

export function needsTeacherScore(answer) {
  if (answer.auto_graded === true) return false;
  return answer.result === 'Pending' || answer.awarded == null;
}

/** Whether the teacher has provided (or pre-filled) a score for this answer. */
export function hasScoreForAnswer(answer, manualMarks = {}) {
  if (answer.auto_graded === true) return true;
  if (answer.result !== 'Pending' && answer.awarded != null) return true;
  const manual = manualMarks[answer.question_id];
  return manual !== '' && manual != null;
}

export function applyGradeToSubmission(sub, test, questions, payload = {}) {
  const enriched = enrichSubmissionAnswers(sub, test, questions);
  const manualMarks = payload.manualMarks || {};
  const passMark = test?.pass_mark ?? 70;

  const answers = (enriched.answers || []).map((a) => {
    if (a.auto_graded === true && a.result !== 'Pending' && a.awarded != null) {
      return { ...a };
    }

    const raw = manualMarks[a.question_id];
    const awardedVal = raw !== '' && raw != null ? Number(raw) : a.awarded;
    if (awardedVal == null) {
      throw new Error('Please score all manual questions before saving.');
    }
    const awarded = Math.min(a.max, Math.max(0, awardedVal));
    let result = 'Partial';
    if (awarded >= a.max) result = 'Correct';
    else if (awarded === 0) result = 'Incorrect';

    return { ...a, awarded, result, auto_graded: false };
  });

  const total = answers.reduce((sum, a) => sum + (a.awarded ?? 0), 0);
  const max_total = answers.reduce((sum, a) => sum + (a.max || 0), 0);
  const percentage = max_total ? Math.round((total / max_total) * 100) : 0;
  const passed = percentage >= passMark;
  const finalPassed = payload.passed != null ? Boolean(payload.passed) : passed;

  const historyEntry = {
    actor: 'Markaz Admin',
    action: finalPassed ? 'Passed' : 'Failed',
    at: new Date().toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }),
  };

  return {
    answers,
    total,
    max_total,
    percentage,
    status: finalPassed ? 'Passed' : 'Failed',
    teacher_comment: payload.comment?.trim() || '',
    graded_at: new Date().toISOString(),
    mine: false,
    grading_history: [...(sub.grading_history || []), historyEntry],
    result: finalPassed ? 'Passed' : 'Failed',
    student_id: sub.student_id,
  };
}
