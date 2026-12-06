const WEIGHTS = {
  stress: 0.15,
  workload: 0.15,
  overtime: 0.10,
  energy: 0.10,
  taskDelay: 0.10,
  meetingHours: 0.08,
  engagement: 0.10,
  focusLevel: 0.07,
  workPressure: 0.15
};

function highRisk(value) {
  return Math.min(Math.max((value / 10) * 100, 0), 100);
}

function lowRisk(value) {
  return Math.min(Math.max(((10 - value) / 9) * 100, 0), 100);
}

function overtimeRisk(hours) {
  return Math.min((hours / 4) * 100, 100);
}

function meetingRisk(hours) {
  return Math.min((hours / 8) * 100, 100);
}

function delayRisk(percent) {
  return Math.min(Math.max(percent, 0), 100);
}

function predictBurnout(data) {
  const risk = {
    stress: Math.round(highRisk(data.stress)),
    workload: Math.round(highRisk(data.workload)),
    overtime: Math.round(overtimeRisk(data.overtime)),
    energy: Math.round(lowRisk(data.energy)),
    taskDelay: Math.round(delayRisk(data.taskDelay)),
    meetingHours: Math.round(meetingRisk(data.meetingHours)),
    engagement: Math.round(lowRisk(data.engagement)),
    focusLevel: Math.round(lowRisk(data.focusLevel)),
    workPressure: Math.round(highRisk(data.workPressure))
  };

  const score =
    risk.stress * WEIGHTS.stress +
    risk.workload * WEIGHTS.workload +
    risk.overtime * WEIGHTS.overtime +
    risk.energy * WEIGHTS.energy +
    risk.taskDelay * WEIGHTS.taskDelay +
    risk.meetingHours * WEIGHTS.meetingHours +
    risk.engagement * WEIGHTS.engagement +
    risk.focusLevel * WEIGHTS.focusLevel +
    risk.workPressure * WEIGHTS.workPressure;

  const burnoutScore = Math.round(score);

  let riskLevel;

  if (burnoutScore < 40) {
    riskLevel = "Low";
  } else if (burnoutScore < 70) {
    riskLevel = "Medium";
  } else {
    riskLevel = "High";
  }

  const factors = [
    { name: "Stress", risk: risk.stress },
    { name: "Workload", risk: risk.workload },
    { name: "Overtime", risk: risk.overtime },
    { name: "Low Energy", risk: risk.energy },
    { name: "Task Delay", risk: risk.taskDelay },
    { name: "Meeting Load", risk: risk.meetingHours },
    { name: "Low Engagement", risk: risk.engagement },
    { name: "Low Focus", risk: risk.focusLevel },
    { name: "Work Pressure", risk: risk.workPressure }
  ];

  factors.sort((a, b) => b.risk - a.risk);

  const topFactors = factors.slice(0, 3).map(factor => factor.name);

  return {
    score: burnoutScore,
    riskLevel,
    topFactors,
    individualRisks: risk
  };
}

export { predictBurnout };