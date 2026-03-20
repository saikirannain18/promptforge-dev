import { useState, useCallback } from 'react'
import Cursor     from './components/Cursor.jsx'
import Background from './components/Background.jsx'
import RulesGrid  from './components/RulesGrid.jsx'
import Output     from './components/Output.jsx'
import { RULES }  from './data/rules.js'

const initRuleState = () => {
  const s = {}
  RULES.forEach(r => { s[r.id] = { checked: r.defaultChecked, detail: '' } })
  return s
}

const LOAD_MSGS = [
  { title: 'Reading between the lines…',  sub: 'Figuring out what you actually need' },
  { title: 'Structuring the context…',    sub: 'Organizing your request for full clarity' },
  { title: 'Adding precision…',           sub: 'Making vague parts specific and actionable' },
  { title: 'Enforcing your rules…',       sub: 'Weaving in all your selected constraints' },
  { title: 'Final polish…',               sub: 'Zero ambiguity. Ready to paste.' },
]

export default function App() {
  const [mainInput, setMainInput] = useState('')
  const [ctxInput,  setCtxInput]  = useState('')
  const [ruleState, setRuleState] = useState(initRuleState)
  const [loading,   setLoading]   = useState(false)
  const [loadIdx,   setLoadIdx]   = useState(0)
  const [result,    setResult]    = useState(null)
  const [error,     setError]     = useState('')

  const handleToggle = useCallback((id) => {
    setRuleState(prev => ({ ...prev, [id]: { ...prev[id], checked: !prev[id].checked } }))
  }, [])

  const handleDetail = useCallback((id, val) => {
    setRuleState(prev => ({ ...prev, [id]: { ...prev[id], detail: val } }))
  }, [])

  const generate = async () => {
    if (!mainInput.trim()) {
      document.getElementById('main-inp')?.focus()
      return
    }
    setError('')
    setLoading(true)
    setLoadIdx(0)
    setResult(null)

    let idx = 0
    const timer = setInterval(() => {
      idx = (idx + 1) % LOAD_MSGS.length
      setLoadIdx(idx)
    }, 1800)

    const activeRules = RULES
      .filter(r => ruleState[r.id]?.checked)
      .map(r => {
        const detail = ruleState[r.id]?.detail?.trim()
        return `- ${r.label}${detail ? ' (' + detail + ')' : ''}`
      })

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userInput:   mainInput.trim(),
          context:     ctxInput.trim(),
          activeRules,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || `Server error ${res.status}`)
      if (!data.result) throw new Error('Empty response — try again')

      setResult({ original: mainInput.trim(), text: data.result })
      setTimeout(() => {
        document.getElementById('out-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
    } catch (err) {
      setError(err.message)
    } finally {
      clearInterval(timer)
      setLoading(false)
    }
  }

  const reset = () => {
    setMainInput(''); setCtxInput(''); setRuleState(initRuleState())
    setResult(null); setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const msg = LOAD_MSGS[loadIdx]

  return (
    <>
      <Cursor />
      <Background />
      <div className="page-wrap">

        {/* Hero */}
        <div style={{ textAlign: 'center', marginBottom: '3.2rem' }}>
          <div className="badge"><span className="badge-dot" />AI-Powered · Prompt Engineer</div>
          <h1 className="hero-title">
            Type like you<br />
            <span className="hero-grad">talk to a friend</span>
          </h1>
          <p className="hero-sub">
            Write what you want in plain words. Our AI rewrites it into a prompt
            that any AI tool understands — perfectly, every time.
          </p>
        </div>

        {/* How it works */}
        <div className="how-grid">
          {[
            { step:'Step 1', icon:'✍️', title:'You type freely',  desc:'Plain English, messy thoughts — anything goes' },
            { step:'Step 2', icon:'⚡', title:'AI transforms it', desc:'Your words become a structured, precise prompt' },
            { step:'Step 3', icon:'📋', title:'You copy & paste', desc:'Paste into Copilot, Claude, ChatGPT, Midjourney' },
          ].map(c => (
            <div className="how-card" key={c.step}>
              <div className="how-num">{c.step}</div>
              <div className="how-icon">{c.icon}</div>
              <div className="how-t">{c.title}</div>
              <div className="how-d">{c.desc}</div>
            </div>
          ))}
        </div>

        {/* Form card */}
        {!loading && !result && (
          <div className="card">
            <div className="field-label">
              <span className="label-dot" />What do you want to create or do?
            </div>
            <textarea
              id="main-inp"
              className="big-ta"
              rows={5}
              value={mainInput}
              onChange={e => setMainInput(e.target.value)}
              placeholder={
                "Just talk — say it like you'd explain to a colleague...\n\n" +
                "e.g.  make a login page with google signin and forgot password\n" +
                "e.g.  generate a photo of street food stall at night in mumbai\n" +
                "e.g.  write an email telling my client the project is delayed\n" +
                "e.g.  jira PROJ-432: user should filter products by price"
              }
            />

            <div style={{ marginTop: '1.1rem' }}>
              <div className="field-label">
                <span className="label-dot" />
                Any extra context?{' '}
                <span style={{ fontWeight:400, textTransform:'none', fontSize:11, color:'var(--tx3)', marginLeft:4 }}>
                  optional
                </span>
              </div>
              <textarea
                className="sm-ta"
                rows={2}
                value={ctxInput}
                onChange={e => setCtxInput(e.target.value)}
                placeholder="Tech stack, audience, existing setup, design reference..."
              />
            </div>

            <div className="divider" />

            <div className="rules-head">
              <span style={{ fontSize: 15 }}>⚡</span>
              Rules to apply — check what fits
            </div>
            <RulesGrid ruleState={ruleState} onToggle={handleToggle} onDetail={handleDetail} />

            {error && <div className="err-note">⚠ {error}</div>}

            <div className="gen-wrap">
              <button className="gen-btn" onClick={generate}>
                ✦ Transform into Perfect Prompt
              </button>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="loading-card">
            <span className="load-spin">✦</span>
            <div className="load-title">{msg.title}</div>
            <div className="load-sub">{msg.sub}</div>
            <div className="load-bar"><div className="load-prog" /></div>
          </div>
        )}

        {/* Output */}
        {result && (
          <>
            <div id="out-anchor" />
            {error && <div className="err-note">⚠ {error}</div>}
            <Output original={result.original} result={result.text} onReset={reset} />
          </>
        )}

      </div>
    </>
  )
}
