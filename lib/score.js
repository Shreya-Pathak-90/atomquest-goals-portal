function computeScore(goal, achievement){
  // goal: {uom, target_value}
  // achievement: {actual_value}
  const uom = (goal.uom||'').toLowerCase()
  const target = parseFloat(goal.target_value)
  const actual = parseFloat(achievement.actual_value)
  if(uom === 'zero'){
    return actual === 0 ? 100 : 0
  }
  if(isNaN(target) || isNaN(actual)) return 0
  // For Numeric / % higher is better by default
  if(uom === 'numeric' || uom === '%'){
    // if goal indicates 'Min' vs 'Max' not included in model; assume higher better
    const ratio = actual / target
    return Math.round(Math.max(0, Math.min(1, ratio)) * 100)
  }
  if(uom === 'timeline'){
    // target_value expected as ISO date string for deadline; actual_value is completion date
    const deadline = new Date(goal.target_value)
    const completed = new Date(achievement.actual_value)
    if(isNaN(deadline)||isNaN(completed)) return 0
    return completed <= deadline ? 100 : 0
  }
  return 0
}

module.exports = { computeScore }
