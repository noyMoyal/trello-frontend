import { useRef, useEffect } from 'react'
import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import { getBoardBackgroundStyle } from '../services/board/board.util'
import { WorkspaceIcon } from './workspace/WorkspaceIcon'

export function BoardPreview({
  board,
  onToggleStar,
  onUpdateBoard,
  onRemoveBoard,
  onEditCollections,
  isPending,
}) {
  const menuRef = useRef(null)
  const coverStyle = getBoardBackgroundStyle(board.style)

  useEffect(() => {
    function onPointerDown(ev) {
      if (!menuRef.current?.contains(ev.target)) menuRef.current?.removeAttribute('open')
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [])

  function onAction(action) {
    menuRef.current.removeAttribute('open')
    menuRef.current.querySelector('summary').focus()
    action(board)
  }

  function onMenuKeyDown(ev) {
    if (ev.key !== 'Escape') return
    ev.preventDefault()
    menuRef.current.removeAttribute('open')
    menuRef.current.querySelector('summary').focus()
  }

  return (
    <article className="board-preview">
      <Link
        className="board-cover"
        to={`/board/${board._id}`}
        style={coverStyle}
        aria-label={`Open ${board.title}`}
      >
        <span className="board-title">{board.title}</span>
      </Link>
      <button
        className={`board-star ${board.isStarred ? 'is-starred' : ''}`}
        aria-label={`${board.isStarred ? 'Unstar' : 'Star'} ${board.title}`}
        aria-pressed={board.isStarred}
        disabled={isPending}
        onClick={() => onToggleStar(board)}
      >
        <WorkspaceIcon name={board.isStarred ? 'star-filled' : 'star'} />
      </button>
      {!!board.collections?.length && (
        <button
          className="board-collections"
          aria-label={`Collections for ${board.title}`}
          title={board.collections.join(', ')}
          onClick={() => onEditCollections(board)}
        >
          {board.collections[0]}
          {board.collections.length > 1 && ` +${board.collections.length - 1}`}
        </button>
      )}
      <details className="board-menu" ref={menuRef} onKeyDown={onMenuKeyDown}>
        <summary aria-label={`Actions for ${board.title}`}>···</summary>
        <div className="board-menu-content">
          <button disabled={isPending} onClick={() => onAction(onUpdateBoard)}>Edit board</button>
          <button disabled={isPending} onClick={() => onAction(onEditCollections)}>Collections</button>
          <button className="board-delete-action" disabled={isPending} onClick={() => onAction(onRemoveBoard)}>Delete board</button>
        </div>
      </details>
    </article>
  )
}

BoardPreview.propTypes = {
  board: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    isStarred: PropTypes.bool,
    style: PropTypes.object,
    collections: PropTypes.arrayOf(PropTypes.string),
  }).isRequired,
  onToggleStar: PropTypes.func.isRequired,
  onUpdateBoard: PropTypes.func.isRequired,
  onRemoveBoard: PropTypes.func.isRequired,
  isPending: PropTypes.bool,
  onEditCollections: PropTypes.func.isRequired,
}
