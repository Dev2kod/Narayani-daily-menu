import { useState, useRef, useEffect, useCallback } from 'react'
import html2canvas from 'html2canvas'
import templateImg from './assets/template.png'
import { BOXES, FONT_FRACTION } from './menu-config.js'

/**
 * A click-to-edit text span. It is uncontrolled (React sets the text once on
 * mount, then leaves it alone) so the cursor never jumps while typing.
 */
function Editable({ initial, ph, className, ariaLabel }) {
  const setRef = (el) => {
    if (el && !el.dataset.init) {
      el.textContent = initial || ''
      el.dataset.init = '1'
    }
  }
  const onInput = (e) => {
    // keep the :empty placeholder working when everything is deleted
    if (e.currentTarget.textContent.trim() === '') e.currentTarget.innerHTML = ''
  }
  return (
    <span
      ref={setRef}
      className={className}
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      aria-label={ariaLabel}
      data-ph={ph}
      onInput={onInput}
    />
  )
}

export default function MenuBuilder() {
  const [version, setVersion] = useState(0) // bumping this remounts everything (Reset)
  const makeInit = () => {
    const o = {}
    BOXES.forEach((s) => { o[s.key] = [1, 2] })
    return o
  }
  const [rowsBy, setRowsBy] = useState(makeInit)
  const idRef = useRef({})
  BOXES.forEach((s) => { if (idRef.current[s.key] == null) idRef.current[s.key] = 3 })

  const [mult, setMult] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [resultUrl, setResultUrl] = useState(null)
  const posterRef = useRef(null)
  const imgRef = useRef(null)

  // size the menu text relative to the rendered poster width
  const applyFs = useCallback(() => {
    const p = posterRef.current
    if (!p) return
    const cw = p.clientWidth
    p.style.setProperty('--ifs', (cw * FONT_FRACTION * mult).toFixed(1) + 'px')
  }, [mult])

  useEffect(() => { applyFs() }, [applyFs, rowsBy, version])
  useEffect(() => {
    const p = posterRef.current
    if (!p) return
    let ro
    if (window.ResizeObserver) { ro = new ResizeObserver(applyFs); ro.observe(p) }
    window.addEventListener('resize', applyFs)
    const img = imgRef.current
    if (img && !img.complete) img.addEventListener('load', applyFs)
    return () => {
      if (ro) ro.disconnect()
      window.removeEventListener('resize', applyFs)
    }
  }, [applyFs])

  const setSize = (v) => setMult(Math.min(1.7, Math.max(0.55, v)))
  const addRow = (k) => setRowsBy((p) => ({ ...p, [k]: [...p[k], idRef.current[k]++] }))
  const removeRow = (k, id) =>
    setRowsBy((p) => ({ ...p, [k]: p[k].length > 1 ? p[k].filter((x) => x !== id) : p[k] }))
  const reset = () => {
    const o = {}
    BOXES.forEach((s) => { o[s.key] = [1, 2]; idRef.current[s.key] = 3 })
    setRowsBy(o)
    setVersion((v) => v + 1)
    setMult(1)
  }

  const triggerDownload = (url) => {
    const a = document.createElement('a')
    a.href = url
    a.download = 'Narayani-Daily-Menu.png'
    document.body.appendChild(a)
    a.click()
    a.remove()
  }

  const download = async () => {
    const p = posterRef.current
    const img = imgRef.current
    try {
      if (document.fonts && document.fonts.ready) {
        try { await document.fonts.ready } catch (e) { /* ignore */ }
      }
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur()

      // leave fully-empty lines out of the exported image
      const hidden = []
      p.querySelectorAll('.row').forEach((r) => {
        const it = r.querySelector('.item')
        const pr = r.querySelector('.price')
        const empty =
          (!it || it.textContent.trim() === '') && (!pr || pr.textContent.trim() === '')
        if (empty) { r.style.display = 'none'; hidden.push(r) }
      })

      p.classList.add('capturing')
      const scale = Math.max(1, (img.naturalWidth || 864) / p.clientWidth)
      const canvas = await html2canvas(p, {
        scale,
        backgroundColor: null,
        useCORS: true,
        logging: false,
      })
      p.classList.remove('capturing')
      hidden.forEach((r) => { r.style.display = '' })

      canvas.toBlob((blob) => {
        if (resultUrl) URL.revokeObjectURL(resultUrl)
        const url = URL.createObjectURL(blob)
        setResultUrl(url)
        setShowModal(true)
        triggerDownload(url)
      }, 'image/png')
    } catch (e) {
      p.classList.remove('capturing')
      alert('Could not generate the image. Try a different browser, or screenshot the menu.')
    }
  }

  return (
    <div className="wrap">
      <div className="hint">
        <b>Narayani — Daily Menu Builder</b>
        <br />
        Fill in dishes &amp; prices under Breakfast, Lunch and Dinner, then download or screenshot to share.
      </div>

      <div className="toolbar" role="toolbar" aria-label="Controls">
        <div className="group">
          <span className="lbl">Text size</span>
          <button className="icon" onClick={() => setSize(mult - 0.1)} aria-label="Smaller text">&#8722;</button>
          <input
            type="range"
            min="0.55"
            max="1.7"
            step="0.05"
            value={mult}
            onChange={(e) => setSize(parseFloat(e.target.value))}
            aria-label="Text size"
          />
          <button className="icon" onClick={() => setSize(mult + 0.1)} aria-label="Larger text">&#43;</button>
        </div>
        <button onClick={reset}>Reset</button>
        <button className="primary" onClick={download}>Download image</button>
      </div>

      <div className="poster" ref={posterRef}>
        <img ref={imgRef} className="bg" alt="Narayani daily menu" src={templateImg} />
        {BOXES.map((s) => (
          <div
            className="section"
            key={s.key}
            style={{ left: s.l + '%', right: s.r + '%', top: s.t + '%', bottom: s.b + '%' }}
          >
            <div className="menu" aria-label={s.label + ' items'}>
              {rowsBy[s.key].map((id) => (
                <div className="row" key={version + '-' + s.key + '-' + id}>
                  <Editable initial="" ph="Item name" className="item" ariaLabel={s.label + ' item'} />
                  <span className="leader" aria-hidden="true"></span>
                  <Editable initial="" ph="₹" className="price" ariaLabel={s.label + ' price'} />
                  <button
                    className="rm editor-only"
                    title="Remove line"
                    aria-label="Remove line"
                    onClick={() => removeRow(s.key, id)}
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="addstrip">
        <span className="lbl">Add line to</span>
        {BOXES.map((s) => (
          <button key={'add' + s.key} onClick={() => addRow(s.key)}>{s.label}</button>
        ))}
      </div>

      {showModal && (
        <div
          className="modal"
          role="dialog"
          aria-modal="true"
          aria-label="Your menu image"
          onClick={(e) => { if (e.target.classList.contains('modal')) setShowModal(false) }}
        >
          <div className="card">
            <h3>Your menu is ready</h3>
            <p>
              If the download didn't start: <b>long-press</b> (phone) or <b>right-click</b> (computer)
              the image and choose <b>Save image</b>.
            </p>
            {resultUrl && <img src={resultUrl} alt="Generated daily menu" />}
            <div className="row2">
              <button onClick={() => resultUrl && triggerDownload(resultUrl)}>Download again</button>
              <button className="primary" onClick={() => setShowModal(false)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
