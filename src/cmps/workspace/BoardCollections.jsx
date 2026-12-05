import { useState, useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import { normalizeCollections } from '../../services/board/board.util'
import { WorkspaceIcon } from './WorkspaceIcon'
import { BoardDialog } from './BoardDialog'

export function BoardCollections({ board, collections, onSave, onClose }) {
  const [selected, setSelected] = useState(board.collections || [])
  const [title, setTitle] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const dialogRef = useRef(null)
  const isSubmitting = useRef(false)
  const options = normalizeCollections([...collections, ...selected]).sort((a, b) => a.localeCompare(b))

  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  function isCollectionSelected(collection) {
    return selected.some(name => name.toLowerCase() === collection.toLowerCase())
  }

  function getCollectionTitle(value) {
    const name = value.trim()
    return options.find(option => option.toLowerCase() === name.toLowerCase()) || name
  }

  function onToggleCollection(collection) {
    if (isCollectionSelected(collection)) {
      setSelected(selected.filter(name => name.toLowerCase() !== collection.toLowerCase()))
    } else {
      setSelected([...selected, collection])
    }
  }

  function onAddCollection() {
    const name = title.trim()
    if (!name) return
    const collection = getCollectionTitle(name)
    setSelected(normalizeCollections([...selected, collection]))
    setTitle('')
  }

  function onCancel(ev) {
    ev.preventDefault()
    if (!isSubmitting.current) onClose()
  }

  function onTitleKeyDown(ev) {
    if (ev.key !== 'Enter') return
    ev.preventDefault()
    onAddCollection()
  }

  async function onSubmit(ev) {
    ev.preventDefault()
    if (isSubmitting.current) return
    isSubmitting.current = true
    setIsSaving(true)
    setError('')
    const collectionsToSave = title.trim()
      ? normalizeCollections([...selected, getCollectionTitle(title)])
      : selected
    try {
      await onSave(collectionsToSave)
    } catch (err) {
      setError('We couldn’t save your collections. Please try again.')
      setIsSaving(false)
      isSubmitting.current = false
    }
  }

  return (
    <BoardDialog
      className="board-collections-dialog"
      dialogRef={dialogRef}
      aria-labelledby="board-collections-heading"
      onCancel={onCancel}
    >
      <form onSubmit={onSubmit}>
        <header className="board-dialog-heading">
          <h2 id="board-collections-heading">Collections</h2>
          <button
            type="button"
            className="dialog-close"
            aria-label="Close collections"
            disabled={isSaving}
            onClick={onClose}
          ><WorkspaceIcon name="close" /></button>
        </header>
        <p>{board.title}</p>
        <fieldset className="board-collection-options" disabled={isSaving}>
          <legend>Add this board to a collection</legend>
          {options.length ? options.map(collection => (
            <label key={collection.toLowerCase()}>
              <input
                type="checkbox"
                checked={isCollectionSelected(collection)}
                onChange={() => onToggleCollection(collection)}
              />
              <span>{collection}</span>
            </label>
          )) : <p>No collections yet. Create one below.</p>}
        </fieldset>
        <label className="board-title-label" htmlFor="collection-title">New collection</label>
        <div className="board-collection-create">
          <input
            id="collection-title"
            value={title}
            maxLength={64}
            disabled={isSaving}
            placeholder="Collection name"
            onChange={ev => setTitle(ev.target.value)}
            onKeyDown={onTitleKeyDown}
          />
          <button
            type="button"
            className="workspace-secondary"
            disabled={isSaving || !title.trim()}
            onClick={onAddCollection}
          >Add</button>
        </div>
        {error && <p className="board-dialog-error" role="alert">{error}</p>}
        <footer className="board-dialog-actions">
          <button type="button" className="workspace-secondary" disabled={isSaving} onClick={onClose}>Cancel</button>
          <button className="workspace-primary" disabled={isSaving}>{isSaving ? 'Saving…' : 'Save'}</button>
        </footer>
      </form>
    </BoardDialog>
  )
}

BoardCollections.propTypes = {
  board: PropTypes.shape({
    title: PropTypes.string.isRequired,
    collections: PropTypes.arrayOf(PropTypes.string),
  }).isRequired,
  collections: PropTypes.arrayOf(PropTypes.string).isRequired,
  onSave: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
}
