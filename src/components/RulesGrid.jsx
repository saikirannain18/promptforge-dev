import { RULES } from '../data/rules.js'

export default function RulesGrid({ ruleState, onToggle, onDetail }) {
  return (
    <div className="rules-list">
      {RULES.map((rule) => {
        const isOn = ruleState[rule.id]?.checked ?? rule.defaultChecked
        return (
          <div className="rule-row" key={rule.id}>
            <button
              type="button"
              className={`rule-toggle${isOn ? ' checked' : ''}`}
              onClick={() => onToggle(rule.id)}
            >
              <div className="cb-box">
                <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                  <path d="M1 3.5l2 2L8 1" stroke="#000" strokeWidth="1.7"
                    strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="r-text">
                <span className="r-name">{rule.label}</span>
                <span className="r-desc">{rule.desc}</span>
              </div>
            </button>

            {rule.placeholder && (
              <div className={`rule-input-wrap${isOn ? ' open' : ''}`}>
                <textarea
                  className="sm-ta"
                  rows={2}
                  placeholder={rule.placeholder}
                  value={ruleState[rule.id]?.detail ?? ''}
                  onChange={(e) => onDetail(rule.id, e.target.value)}
                />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
