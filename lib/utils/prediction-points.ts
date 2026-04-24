type ScorePair = {
  home: number;
  away: number;
};

function getOutcome(score: ScorePair) {
  if (score.home === score.away) {
    return "draw";
  }

  return score.home > score.away ? "home" : "away";
}

export function calculatePredictionPoints(actual: ScorePair, predicted: ScorePair) {
  if (actual.home === predicted.home && actual.away === predicted.away) {
    return 3;
  }

  return getOutcome(actual) === getOutcome(predicted) ? 1 : 0;
}
