import request from "./client";
import { USE_MOCK } from "./config";

export { USE_MOCK };


// --------------------------------------------------------------------
// MOCK CONFIGURATION
// --------------------------------------------------------------------

const MOCK_LATENCY_MS = 250;

const delay = (value) =>
  new Promise((resolve) =>
    setTimeout(
      () => resolve(value),
      MOCK_LATENCY_MS
    )
  );


// --------------------------------------------------------------------
// MOCK DATA
// --------------------------------------------------------------------

let mockMoodHistory = [
  {
    id: 1,
    day: "Mon",
    date: "2026-09-14",
    mood_value: 3,
  },
  {
    id: 2,
    day: "Tue",
    date: "2026-09-15",
    mood_value: 2,
  },
  {
    id: 3,
    day: "Wed",
    date: "2026-09-16",
    mood_value: 3,
  },
  {
    id: 4,
    day: "Thu",
    date: "2026-09-17",
    mood_value: 4,
  },
  {
    id: 5,
    day: "Fri",
    date: "2026-09-18",
    mood_value: 3,
  },
  {
    id: 6,
    day: "Sat",
    date: "2026-09-19",
    mood_value: 4,
  },
  {
    id: 7,
    day: "Sun",
    date: "2026-09-20",
    mood_value: 4,
  },
];


let mockJournal = [
  {
    id: 1,
    date: "Sep 6",
    mood_label: "Okay",
    text: "Midterms are piling up. Managed a short walk between study blocks, which helped a little.",
  },
  {
    id: 2,
    date: "Sep 4",
    mood_label: "Good",
    text: "Talked to my roommate about the deadline stress. Felt less alone with it.",
  },
];


let mockLatestAssessment = null;

let mockCurrentStress = null;


// --------------------------------------------------------------------
// MOCK ASSESSMENT SCORING
// --------------------------------------------------------------------

function scoreToRiskMock(score, maxScore) {

  const pct = score / maxScore;

  if (pct >= 0.6) {
    return "High";
  }

  if (pct >= 0.3) {
    return "Moderate";
  }

  return "Low";
}


// ====================================================================
// MOOD
// ====================================================================

export async function checkInMood(moodValue) {

  if (USE_MOCK) {

    const today =
      new Date().toLocaleDateString(
        "en-US",
        {
          month: "short",
          day: "numeric",
        }
      );

    mockMoodHistory = [
      ...mockMoodHistory.slice(1),

      {
        id: Date.now(),
        day: "Today",
        date: today,
        mood_value: moodValue,
      },
    ];

    return delay(
      mockMoodHistory[
        mockMoodHistory.length - 1
      ]
    );
  }

  return request(
    "/mood",
    {
      method: "POST",
      body: {
        mood_value: moodValue,
      },
    }
  );
}


export async function getMoodHistory() {

  if (USE_MOCK) {
    return delay(mockMoodHistory);
  }

  return request("/mood/history");
}


// ====================================================================
// JOURNAL
// ====================================================================

export async function getJournal() {

  if (USE_MOCK) {
    return delay(mockJournal);
  }

  return request("/journal");
}


export async function addJournalEntry({
  text,
  moodLabel,
}) {

  if (USE_MOCK) {

    const today =
      new Date().toLocaleDateString(
        "en-US",
        {
          month: "short",
          day: "numeric",
        }
      );

    const entry = {
      id: Date.now(),
      date: today,
      mood_label: moodLabel,
      text,
    };

    mockJournal = [
      entry,
      ...mockJournal,
    ];

    return delay(entry);
  }

  return request(
    "/journal",
    {
      method: "POST",
      body: {
        text,
        mood_label: moodLabel,
      },
    }
  );
}


// ====================================================================
// ASSESSMENT
// ====================================================================

export async function submitAssessment(
  answers
) {

  if (USE_MOCK) {

    const maxScore =
      answers.length * 3;

    const score =
      answers.reduce(
        (a, b) => a + b,
        0
      );

    const risk_level =
      scoreToRiskMock(
        score,
        maxScore
      );

    mockLatestAssessment = {
      id: Date.now(),
      answers_json: answers,
      score,
      risk_level,
      max_score: maxScore,
    };

    return delay(
      mockLatestAssessment
    );
  }

  // Server performs the actual scoring.
  return request(
    "/assessment",
    {
      method: "POST",
      body: {
        answers,
      },
    }
  );
}


export async function getLatestAssessment() {

  if (USE_MOCK) {
    return delay(
      mockLatestAssessment
    );
  }

  return request(
    "/assessment/latest"
  );
}


// ====================================================================
// CURRENT AI STRESS RESULT
// ====================================================================

/*
  IMPORTANT:

  We do NOT send student_id anymore.

  Django identifies the current student using:

      request.user

  The authentication token is automatically attached
  by src/api/client.js.
*/

export async function getCurrentStress() {
  if (USE_MOCK) {
    return delay(mockCurrentStress);
  }

  return request("/current-stress/");
}


// ====================================================================
// OVERVIEW SUMMARY
// ====================================================================

export async function getStudentSummary() {

  if (USE_MOCK) {

    const latestMood =
      mockMoodHistory[
        mockMoodHistory.length - 1
      ] ?? null;

    return delay(
      {
        latest_mood: latestMood,

        journal_count:
          mockJournal.length,

        risk_level:
          mockLatestAssessment?.risk_level ??
          null,
      }
    );
  }

  return request(
    "/student/summary"
  );
}