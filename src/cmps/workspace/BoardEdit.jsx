import { useState, useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import { getBoardBackgroundStyle } from '../../services/board/board.util'
import { WorkspaceIcon } from './WorkspaceIcon'
import { BoardDialog } from './BoardDialog'

const BOARD_BACKGROUNDS = [
  { name: 'Light blue gradient', color: '#0c66e4', gradient: 'linear-gradient(135deg, #0c66e4, #6cc3e0)' },
  { name: 'Blue gradient', color: '#0055cc', gradient: 'linear-gradient(135deg, #09326c, #0c66e4)' },
  { name: 'Purple gradient', color: '#6e5dc6', gradient: 'linear-gradient(135deg, #352c63, #9f8fef)' },
  { name: 'Pink gradient', color: '#ae4787', gradient: 'linear-gradient(135deg, #6e2b62, #e774bb)' },
  { name: 'Orange gradient', color: '#ae582b', gradient: 'linear-gradient(135deg, #ae582b, #fec195)' },
  { name: 'Blue', color: '#0c66e4' },
  { name: 'Teal', color: '#087e8b' },
  { name: 'Purple', color: '#6e5dc6' },
  { name: 'Orange', color: '#ae582b' },
  { name: 'Green', color: '#397b54' },
]

export function BoardEdit({ board, anchor, onSaveBoard, onClose }) {
  const [title, setTitle] = useState(board.title)
  const [style, setStyle] = useState({ backgroundColor: '#0c66e4', ...board.style })
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const dialogRef = useRef(null)
  const titleRef = useRef(null)
  const isSubmitting = useRef(false)
  const isEdit = !!board._id
  const previewStyle = getBoardBackgroundStyle(style)

  useEffect(() => {
    const dialog = dialogRef.current
    function setPosition() {
      if (!isEdit || !anchor || window.innerWidth <= 760) {
        dialog.style.removeProperty('left')
        dialog.style.removeProperty('top')
        dialog.style.removeProperty('max-height')
        return
      }
      const rect = anchor.getBoundingClientRect()
      const left = Math.min(rect.left, window.innerWidth - dialog.offsetWidth - 16)
      const top = Math.min(rect.bottom + 8, window.innerHeight - dialog.offsetHeight - 16)
      dialog.style.left = `${Math.max(16, left)}px`
      dialog.style.top = `${Math.max(16, top)}px`
      dialog.style.maxHeight = `${window.innerHeight - Math.max(16, top) - 16}px`
    }
    dialog.showModal()
    setPosition()
    titleRef.current.focus({ preventScroll: true })
    window.addEventListener('resize', setPosition)
    return () => {
      dialog.close()
      window.removeEventListener('resize', setPosition)
    }
  }, [anchor, isEdit])

  async function onSubmit(ev) {
    ev.preventDefault()
    if (isSubmitting.current || !title.trim()) return
    isSubmitting.current = true
    setIsSaving(true)
    setError('')
    try {
      await onSaveBoard({ title: title.trim(), style })
    } catch (err) {
      setError('We couldn’t save your board. Please try again.')
      setIsSaving(false)
      isSubmitting.current = false
    }
  }

  function onCancel(ev) {
    ev.preventDefault()
    if (!isSubmitting.current) onClose()
  }

  function onBackdropClick(ev) {
    if (ev.target !== ev.currentTarget || isSubmitting.current) return
    const rect = ev.currentTarget.getBoundingClientRect()
    if (ev.clientX < rect.left || ev.clientX > rect.right || ev.clientY < rect.top || ev.clientY > rect.bottom) onClose()
  }

  return (
    <BoardDialog
      className={`board-edit-dialog ${!isEdit ? 'board-create-dialog' : ''}`}
      dialogRef={dialogRef}
      aria-labelledby="board-edit-heading"
      onClick={onBackdropClick}
      onCancel={onCancel}
    >
      <form onSubmit={onSubmit}>
        <header className="board-dialog-heading">
          <h2 id="board-edit-heading">{isEdit ? 'Edit board' : 'Create board'}</h2>
          <button type="button" className="dialog-close" aria-label="Close" disabled={isSaving} onClick={onClose}><WorkspaceIcon name="close" /></button>
        </header>
        <div className="board-background-preview" style={previewStyle} aria-hidden="true">
          <div className="board-preview-lists">
            {[3, 2, 3].map((count, idx) => (
              <div key={idx}>
                <strong />
                <div>
                  {Array.from({ length: count }, (_, cardIdx) => (
                    <span key={cardIdx} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <fieldset disabled={isSaving} className="board-color-picker">
          <legend>Background</legend>
          <div>
            {BOARD_BACKGROUNDS.map(({ name, color, gradient }) => (
              <button key={name} type="button" style={{ backgroundColor: color, backgroundImage: gradient }} aria-label={`${name} background`}
                aria-pressed={!style.backgroundImage && (gradient ? style.backgroundGradient === gradient : !style.backgroundGradient && style.backgroundColor === color)}
                onClick={() => setStyle({ ...style, backgroundColor: color, backgroundImage: '', backgroundGradient: gradient || '' })} />
            ))}
          </div>
        </fieldset>
        <label className="board-title-label" htmlFor="board-title">Board title <span aria-hidden="true">*</span></label>
        <input
          id="board-title"
          ref={titleRef}
          value={title}
          onChange={ev => setTitle(ev.target.value)}
          required
          disabled={isSaving}
          aria-describedby={error ? 'board-edit-error' : undefined}
        />
        {error && <p id="board-edit-error" className="board-dialog-error" role="alert">{error}</p>}
        <footer className="board-dialog-actions">
          <button className="workspace-primary" disabled={isSaving || !title.trim()}>{isSaving ? 'Saving…' : isEdit ? 'Save changes' : 'Create'}</button>
        </footer>
      </form>
    </BoardDialog>
  )
}

BoardEdit.propTypes = {
  board: PropTypes.shape({
    _id: PropTypes.string,
    title: PropTypes.string.isRequired,
    style: PropTypes.object,
  }).isRequired,
  anchor: PropTypes.instanceOf(Element),
  onSaveBoard: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
}
