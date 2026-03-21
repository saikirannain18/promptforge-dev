import { useState, useCallback } from 'react'
import Cursor     from './components/Cursor.jsx'
import Background from './components/Background.jsx'
import RulesGrid  from './components/RulesGrid.jsx'
import Output     from './components/Output.jsx'
import { RULES }  from './data/rules.js'

const initRuleState = () => {
  const s = {}
  RULES.forEach(r => { s[r.id] = { checked: false, detail: '' } })
  return s
}

const LOAD_MSGS = [
  { title: 'Reading between the lines…',  sub: 'Figuring out what you actually need' },
  { title: 'Structuring the context…',    sub: 'Organizing your request for full clarity' },
  { title: 'Adding precision…',           sub: 'Making vague parts specific and actionable' },
  { title: 'Enforcing your rules…',       sub: 'Weaving in all your selected constraints' },
  { title: 'Final polish…',               sub: 'Zero ambiguity. Ready to paste.' },
]

function ClearBtn({ show, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title="Clear"
      style={{
        position: 'absolute', top: 10, right: 10,
        width: 22, height: 22, borderRadius: '50%',
        border: '1px solid var(--b3)', background: 'var(--bg3)',
        color: 'var(--tx2)', display: 'flex', alignItems: 'center',
        justifyContent: 'center', cursor: 'none', fontSize: 11, lineHeight: 1,
        opacity:    show ? 1 : 0,
        transform:  show ? 'scale(1)' : 'scale(0.5)',
        pointerEvents: show ? 'auto' : 'none',
        transition: 'opacity .3s ease, transform .3s ease, border-color .18s, background .18s, color .18s',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'var(--c1)'
        e.currentTarget.style.background  = 'rgba(0,212,255,.1)'
        e.currentTarget.style.color       = 'var(--c1)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'var(--b3)'
        e.currentTarget.style.background  = 'var(--bg3)'
        e.currentTarget.style.color       = 'var(--tx2)'
      }}
    >
      ✕
    </button>
  )
}

export default function App() {
  const [mainInput, setMainInput] = useState('')
  const [ctxInput,  setCtxInput]  = useState('')
  const [ruleState, setRuleState] = useState(initRuleState)
  const [rulesOpen, setRulesOpen] = useState(false)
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

  const checkedCount = RULES.filter(r => ruleState[r.id]?.checked).length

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

  const clearOutput = () => { setResult(null); setError('') }

  const resetAll = () => {
    setMainInput(''); setCtxInput(''); setRuleState(initRuleState())
    setRulesOpen(false); setResult(null); setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const msg = LOAD_MSGS[loadIdx]

  return (
    <>
      <Cursor />
      <Background />
      <div className="page-wrap">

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

        <div className="card">

          <div className="field-label">
            <span className="label-dot" />What do you want to create or do?
          </div>
          <div style={{ position: 'relative' }}>
            <textarea
              id="main-inp"
              className="big-ta"
              rows={5}
              value={mainInput}
              onChange={e => setMainInput(e.target.value)}
              style={{ paddingRight: '38px', transition: 'border-color .2s, background .2s, box-shadow .2s' }}
              placeholder={
                "Just talk — say it like you'd explain to a colleague...\n\n" +
                "e.g.  make a login page with google signin and forgot password\n" +
                "e.g.  generate a photo of street food stall at night in mumbai\n" +
                "e.g.  write an email telling my client the project is delayed\n" +
                "e.g.  jira PROJ-432: user should filter products by price"
              }
            />
            <ClearBtn show={!!mainInput} onClick={() => setMainInput('')} />
          </div>

          <div style={{ marginTop: '1.1rem' }}>
            <div className="field-label">
              <span className="label-dot" />
              Any extra context?{' '}
              <span style={{ fontWeight:400, textTransform:'none', fontSize:11, color:'var(--tx3)', marginLeft:4 }}>
                optional
              </span>
            </div>
            <div style={{ position: 'relative' }}>
              <textarea
                className="sm-ta"
                rows={2}
                value={ctxInput}
                onChange={e => setCtxInput(e.target.value)}
                style={{ paddingRight: '38px', transition: 'border-color .2s, box-shadow .2s' }}
                placeholder="Tech stack, audience, existing setup, design reference..."
              />
              <ClearBtn show={!!ctxInput} onClick={() => setCtxInput('')} />
            </div>
          </div>

          <div className="divider" />

          <button
            onClick={() => setRulesOpen(o => !o)}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              width: '100%',
              background: rulesOpen ? 'rgba(0,212,255,.04)' : 'none',
              border: `1px solid ${rulesOpen ? 'rgba(0,212,255,.3)' : 'var(--b2)'}`,
              borderRadius: 'var(--rs)', padding: '10px 14px',
              cursor: 'none', fontFamily: 'var(--ff)',
              transition: 'border-color .2s, background .2s',
              color: rulesOpen ? 'var(--c1)' : 'var(--tx2)',
            }}
            onMouseEnter={e => {
              if (!rulesOpen) {
                e.currentTarget.style.borderColor = 'rgba(0,212,255,.3)'
                e.currentTarget.style.background  = 'rgba(0,212,255,.03)'
                e.currentTarget.style.color       = 'var(--c1)'
              }
            }}
            onMouseLeave={e => {
              if (!rulesOpen) {
                e.currentTarget.style.borderColor = 'var(--b2)'
                e.currentTarget.style.background  = 'none'
                e.currentTarget.style.color       = 'var(--tx2)'
              }
            }}
          >
            <span style={{ display:'flex', alignItems:'center', gap:9, fontSize:13, fontWeight:600 }}>
              <span style={{ fontSize:15 }}>⚡</span>
              Add rules
              {checkedCount > 0 ? (
                <span style={{
                  background: 'linear-gradient(135deg,var(--c1),var(--c2))',
                  color: '#000', fontSize: 10, fontWeight: 800,
                  padding: '2px 9px', borderRadius: 20,
                }}>
                  {checkedCount} active
                </span>
              ) : (
                <span style={{ fontSize:11, color:'var(--tx3)', fontWeight:400 }}>optional</span>
              )}
            </span>
            <svg
              width="14" height="14" viewBox="0 0 14 14" fill="none"
              style={{
                flexShrink: 0,
                transition: 'transform .25s cubic-bezier(.4,0,.2,1)',
                transform: rulesOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              }}
            >
              <path d="M2 4.5l5 5 5-5" stroke="currentColor" strokeWidth="1.6"
                strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>

          <div style={{
            overflow: 'hidden',
            maxHeight: rulesOpen ? '2000px' : '0px',
            opacity:   rulesOpen ? 1 : 0,
            marginTop: rulesOpen ? '10px' : '0px',
            transition: 'max-height .45s cubic-bezier(.4,0,.2,1), opacity .3s, margin-top .3s',
          }}>
            <RulesGrid ruleState={ruleState} onToggle={handleToggle} onDetail={handleDetail} />
          </div>

          {error && <div className="err-note" style={{ marginTop:'1rem' }}>⚠ {error}</div>}

          <div className="gen-wrap">
            <button className="gen-btn" onClick={generate} disabled={loading}>
              {loading
                ? '✦ Generating…'
                : result
                  ? '↺ Regenerate Prompt'
                  : '✦ Transform into Perfect Prompt'
              }
            </button>
          </div>

          {(result || mainInput) && !loading && (
            <div style={{ textAlign:'center', marginTop:'0.75rem' }}>
              <button
                onClick={resetAll}
                style={{
                  background:'none', border:'none', color:'var(--tx3)',
                  fontSize:'12px', cursor:'none', fontFamily:'var(--ff)',
                  transition:'color .18s', textDecoration:'underline',
                  textUnderlineOffset:'3px',
                }}
                onMouseEnter={e => e.target.style.color='var(--tx2)'}
                onMouseLeave={e => e.target.style.color='var(--tx3)'}
              >
                Clear everything &amp; start fresh
              </button>
            </div>
          )}
        </div>

        {loading && (
          <div className="loading-card">
            <span className="load-spin">✦</span>
            <div className="load-title">{msg.title}</div>
            <div className="load-sub">{msg.sub}</div>
            <div className="load-bar"><div className="load-prog" /></div>
          </div>
        )}

        {result && !loading && (
          <>
            <div id="out-anchor" style={{ scrollMarginTop: '1.5rem' }} />
            <Output
              original={result.original}
              result={result.text}
              onRegenerate={generate}
              onClear={clearOutput}
              onReset={resetAll}
            />
          </>
        )}

      </div>
    </>
  )
}