const assignGrade = (total, cutoffs) => {
  if (total >= cutoffs.AA) return "AA";
  if (total >= cutoffs.AB) return "AB";
  if (total >= cutoffs.BB) return "BB";
  if (total >= cutoffs.BC) return "BC";
  if (total >= cutoffs.CC) return "CC";
  if (total >= cutoffs.CD) return "CD";
  if (total >= cutoffs.DD) return "DD";
  return "Fail";
};

const validateCutoffs = (cutoffs) => {
  const { AA, AB, BB, BC, CC, CD, DD } = cutoffs;
  if (AA <= AB || AB <= BB || BB <= BC || BC <= CC || CC <= CD || CD <= DD) {
    return false;
  }
  if (DD < 0 || AA > 100) {
    return false;
  }
  return true;
};

const calculateDistribution = (marks, cutoffs) => {
  const distribution = { AA: 0, AB: 0, BB: 0, BC: 0, CC: 0, CD: 0, DD: 0, Fail: 0 };
  marks.forEach((m) => {
    const grade = assignGrade(m.total, cutoffs);
    distribution[grade]++;
  });
  return distribution;
};

module.exports = { assignGrade, validateCutoffs, calculateDistribution };
