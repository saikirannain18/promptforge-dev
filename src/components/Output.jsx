import { useState } from 'react'

export default function Output({ original, result, onRegenerate, onClear, onReset }) {
  const [copied, setCopied] = useState(false)
  const tokens = Math.ceil(result.length / 4)

  const copy = () => {
    navigator.clipboard.writeText(result).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }).catch(() => {
      const ta = document.createElement('textarea')
      ta.value = result
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    })
  }

  return (
    <div className="output-wrap">

      {/* Before / After compare */}
      <div className="compare-grid">
        <div className="panel panel-before">
          <div className="panel-head"><span>What you typed</span></div>
          <div className="panel-body">{original}</div>
        </div>
        <div className="panel panel-after">
          <div className="panel-head">
            <span>What AI understood</span>
            <span className="ai-badge">AI ENHANCED</span>
          </div>
          <div className="panel-body">
            {result.slice(0, 320)}{result.length > 320 ? '…' : ''}
          </div>
        </div>
      </div>

      {/* Full prompt terminal */}
      <div className="terminal">
        <div className="term-top">
          <div className="term-dots">
            <div className="term-dot td-r" />
            <div className="term-dot td-y" />
            <div className="term-dot td-g" />
          </div>
          <div className="term-name">ai-optimized-prompt.txt — paste into any AI</div>
          <button
            className={`out-btn${copied ? ' copied' : ''}`}
            style={{ padding: '3px 11px', fontSize: '11px' }}
            onClick={copy}
          >
            {copied ? '✓' : 'Copy'}
          </button>
        </div>
        <div className="term-body">{result}</div>
      </div>

      {/* Footer actions */}
      <div className="out-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 12, color: 'var(--tx3)' }}>Prompt ready</span>
          <span className="tok-badge">~{tokens.toLocaleString()} tokens</span>
        </div>
        <div className="out-btns">
          <button className={`out-btn${copied ? ' copied' : ''}`} onClick={copy}>
            {copied ? '✓ Copied' : 'Copy Prompt'}
          </button>
          <button className="out-btn" onClick={onClear}>
            Dismiss
          </button>
          <button className="out-btn primary" onClick={onRegenerate}>
            ↺ Regenerate
          </button>
        </div>
      </div>

      <div className="ok-note">
        <strong>✓ AI-optimized.</strong> Your casual words have been rewritten into a
        structured prompt. Paste into Claude, ChatGPT, Copilot, or Midjourney.
        Edit your input above and click <strong style={{ color:'var(--c1)' }}>↺ Regenerate</strong> anytime.
      </div>

    </div>
  )
}