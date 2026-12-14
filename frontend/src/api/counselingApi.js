import request from "./client";
import { USE_MOCK } from "./config";

/**
 * api/counselingApi.js
 *
 * Counselor directory, appointments, risk queue,
 * emergency alerts and student overview.
 *
 * With USE_MOCK = true:
 *   Uses in-memory mock data.
 *
 * With USE_MOCK = false:
 *   Talks to the Django counseling API.
 */

const MOCK_LATENCY_MS = 250;

const delay = (v) =>
  new Promise((resolve) =>
    setTimeout(() => resolve(v), MOCK_LATENCY_MS)
  );

// ============================================================================
// MOCK DATA
// ============================================================================

const mockCounselors = [
  {
    id: 101,
    name: "Dr. Sharma",
    specialization: "Student Wellness",
    available: true,
  },
  {
    id: 102,
    name: "Dr. Mehta",
    specialization: "Stress & Academic Support",
    available: true,
  },
  {
    id: 103,
    name: "Dr. Patil",
    specialization: "Psychological Support",
    available: false,
  },
];

let mockAppointments = [];
let mockAlerts = [];

const mockRiskQueue = [
  {
    student_id: 1,
    student_name: "Aarav K.",
    stress_level: "High",
    risk_level: "High",
    confidence: 0.87,
    date: new Date().toISOString(),
  },
  {
    student_id: 2,
    student_name: "Meera S.",
    stress_level: "Moderate",
    risk_level: "Moderate",
    confidence: 0.74,
    date: new Date().toISOString(),
  },
  {
    student_id: 3,
    student_name: "Rohan P.",
    stress_level: "Low",
    risk_level: "Low",
    confidence: 0.91,
    date: new Date().toISOString(),
  },
];

// ============================================================================
// COUNSELORS
// ============================================================================

export async function getCounselors() {
  if (USE_MOCK) {
    return delay(mockCounselors);
  }

  return request("/counselors");
}

// ============================================================================
// STUDENT APPOINTMENTS
// ============================================================================

// { counselorId, date: "YYYY-MM-DD", time: "HH:MM", reason }

export async function bookAppointment({
  counselorId,
  date,
  time,
  reason,
}) {
  if (USE_MOCK) {
    const counselor = mockCounselors.find(
      (c) => c.id === counselorId
    );

    const appt = {
      id: Date.now(),
      student_id: 0,
      student_name: "You",
      counselor_id: counselorId,
      counselor_name:
        counselor?.name ?? "Counselor",
      appointment_date: date,
      appointment_time: time,
      reason: reason || "",
      status: "PENDING",
      created_at: new Date().toISOString(),
    };

    mockAppointments = [
      appt,
      ...mockAppointments,
    ];

    return delay(appt);
  }

  return request("/appointments", {
    method: "POST",
    body: {
      counselor_id: counselorId,
      appointment_date: date,
      appointment_time: time,
      reason: reason || "",
    },
  });
}

export async function getMyAppointments() {
  if (USE_MOCK) {
    return delay(mockAppointments);
  }

  return request("/appointments/mine");
}

// Students may only cancel.
// Counselors can set any status.
export async function updateAppointmentStatus(
  id,
  status
) {
  if (USE_MOCK) {
    mockAppointments = mockAppointments.map(
      (a) =>
        a.id === id
          ? {
              ...a,
              status,
            }
          : a
    );

    return delay(
      mockAppointments.find(
        (a) => a.id === id
      )
    );
  }

  return request(
    `/appointments/${id}/status`,
    {
      method: "PATCH",
      body: {
        status,
      },
    }
  );
}

// ============================================================================
// COUNSELOR DASHBOARD
// ============================================================================

export async function getCounselorAppointments() {
  if (USE_MOCK) {
    return delay(mockAppointments);
  }

  return request("/appointments/counselor");
}

export async function getRiskQueue() {
  if (USE_MOCK) {
    return delay(mockRiskQueue);
  }

  return request("/risk-queue");
}

// ============================================================================
// STUDENT OVERVIEW
// ============================================================================

export async function getStudentOverview(
  studentId
) {
  if (USE_MOCK) {
    const student = mockRiskQueue.find(
      (student) =>
        student.student_id === studentId
    );

    if (!student) {
      return delay({
        success: false,
        error: "Student not found.",
      });
    }

    return delay({
      success: true,
      student_id: student.student_id,
      student_name: student.student_name,

      risk_level:
        student.risk_level,

      stress_level:
        student.stress_level,

      confidence:
        student.confidence,

      date:
        student.date,

      stress_results: [
        {
          id: 1,
          risk_level:
            student.risk_level,
          stress_level:
            student.stress_level,
          confidence:
            student.confidence,
          date:
            student.date,
        },
      ],

      assessments: [],

      appointments: [],

      alerts: [],
    });
  }

  return request(
    `/students/${studentId}/overview`
  );
}

// ============================================================================
// EMERGENCY ALERTS
// ============================================================================

export async function sendEmergencyAlert() {
  if (USE_MOCK) {
    const alert = {
      id: Date.now(),
      student_id: 0,
      student_name: "You",
      alert_type: "EMERGENCY",
      message:
        "Student requested emergency support.",
      severity: "HIGH",
      status: "OPEN",
      created_at:
        new Date().toISOString(),
      resolved_at: null,
    };

    mockAlerts = [
      alert,
      ...mockAlerts,
    ];

    return delay(alert);
  }

  return request("/alerts", {
    method: "POST",
    body: {},
  });
}

export async function getAlerts() {
  if (USE_MOCK) {
    return delay(mockAlerts);
  }

  return request("/alerts");
}

export async function resolveAlert(id) {
  if (USE_MOCK) {
    mockAlerts = mockAlerts.map(
      (a) =>
        a.id === id
          ? {
              ...a,
              status: "RESOLVED",
              resolved_at:
                new Date().toISOString(),
            }
          : a
    );

    return delay(
      mockAlerts.find(
        (a) => a.id === id
      )
    );
  }

  return request(
    `/alerts/${id}/resolve`,
    {
      method: "PATCH",
    }
  );
}