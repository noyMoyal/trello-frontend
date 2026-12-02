import { useState, useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import { useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'

import { loadBoards, addBoard, updateBoard, removeBoard } from '../store/actions/board.actions'
import { showSuccessMsg, showErrorMsg } from '../services/event-bus.service'
import { boardService } from '../services/board'
import { filterBoards, getBoardCollections } from '../services/board/board.util'

import { BoardList } from '../cmps/BoardList'
import { BoardFilter } from '../cmps/BoardFilter'
import { BoardSearch } from '../cmps/workspace/BoardSearch'
import { BoardEdit } from '../cmps/workspace/BoardEdit'
import { BoardRemove } from '../cmps/workspace/BoardRemove'
import { BoardCollections } from '../cmps/workspace/BoardCollections'
import { WorkspaceSidebar } from '../cmps/workspace/WorkspaceSidebar'
import { WorkspaceIcon } from '../cmps/workspace/WorkspaceIcon'

export function BoardIndex({ theme, onToggleTheme }) {
  const boards = useSelector(storeState => storeState.boardModule.boards)
  const [filterBy, setFilterBy] = useState(boardService.getDefaultFilter())
  const [view, setView] = useState('all')
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isCompact, setIsCompact] = useState(() => window.innerWidth <= 760)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const [boardToEdit, setBoardToEdit] = useState(null)
  const [boardToRemove, setBoardToRemove] = useState(null)
  const [boardForCollections, setBoardForCollections] = useState(null)
  const [pendingIds, setPendingIds] = useState([])
  const pendingBoards = useRef(new Set())
  const sidebarCloseTimer = useRef(null)
  const dialogTrigger = useRef(null)
  const workspaceRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    return () => clearTimeout(sidebarCloseTimer.current)
  }, [isCompact])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 760px)')
    function onResize(ev) {
      setIsCompact(ev.matches)
      setIsSidebarOpen(false)
    }
    mediaQuery.addEventListener('change', onResize)
    return () => mediaQuery.removeEventListener('change', onResize)
  }, [])

  useEffect(() => {
    if (!isSidebarOpen) return
    const sidebar = workspaceRef.current.querySelector('.workspace-sidebar')
    const trigger = document.activeElement
    const overflow = document.body.style.overflow
    let focusFrame

    if (isCompact) {
      document.body.style.overflow = 'hidden'
      focusFrame = requestAnimationFrame(() => sidebar.querySelector('.sidebar-toggle').focus())
    }

    function onKeyDown(ev) {
      if (document.querySelector('dialog[open]')) return
      if (ev.key === 'Escape') {
        setIsSidebarOpen(false)
        if (!isCompact) workspaceRef.current.querySelector('.workspace-menu-toggle').focus()
        return
      }
      if (!isCompact || ev.key !== 'Tab') return
      const controls = sidebar.querySelectorAll('button, a[href]')
      const first = controls[0]
      const last = controls[controls.length - 1]
      if (ev.shiftKey && document.activeElement === first) {
        ev.preventDefault()
        last.focus()
      } else if (!ev.shiftKey && document.activeElement === last) {
        ev.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      if (isCompact) {
        cancelAnimationFrame(focusFrame)
        document.body.style.overflow = overflow
        if (trigger?.isConnected) trigger.focus()
      }
    }
  }, [isCompact, isSidebarOpen])

  useEffect(() => {
    let isActive = true
    setIsLoading(true)
    setLoadError('')
    loadBoards()
      .catch(() => {
        if (isActive) setLoadError('We couldn’t load your boards. Please try again.')
      })
      .finally(() => {
        if (isActive) setIsLoading(false)
      })
    return () => { isActive = false }
  }, [retryCount])

  const collections = getBoardCollections(boards)
  const filteredBoards = filterBoards(boards, filterBy)
  const starredBoards = filteredBoards.filter(board => board.isStarred)

  async function onSaveBoard(changes) {
    if (boardToEdit._id) {
      const board = await boardService.getById(boardToEdit._id)
      await updateBoard({ ...board, title: changes.title, style: changes.style })
      onCloseDialog()
      showSuccessMsg('Board updated')
    } else {
      const board = await addBoard({ ...boardService.getEmptyBoard(), ...changes })
      onCloseDialog()
      showSuccessMsg('Board created')
      navigate(`/board/${board._id}`)
    }
  }

  async function onToggleStar(boardPreview) {
    if (pendingBoards.current.has(boardPreview._id)) return
    pendingBoards.current.add(boardPreview._id)
    setPendingIds([...pendingBoards.current])
    try {
      const board = await boardService.getById(boardPreview._id)
      await updateBoard({ ...board, isStarred: !board.isStarred })
    } catch (err) {
      showErrorMsg('Cannot update favorite boards')
    } finally {
      pendingBoards.current.delete(boardPreview._id)
      setPendingIds([...pendingBoards.current])
    }
  }

  async function onRemoveBoard() {
    await removeBoard(boardToRemove._id)
    onCloseDialog()
    showSuccessMsg('Board deleted')
  }

  async function onSaveCollections(collections) {
    const board = await boardService.getById(boardForCollections._id)
    await updateBoard({ ...board, collections })
    onCloseDialog()
    showSuccessMsg('Collections updated')
  }

  function onEditCollections(board) {
    dialogTrigger.current = document.activeElement
    setBoardForCollections(board)
  }

  function onOpenSidebar(ev) {
    if (isCompact || ev.pointerType !== 'mouse') return
    clearTimeout(sidebarCloseTimer.current)
    setIsSidebarOpen(true)
  }

  function onLeaveSidebar(ev) {
    if (isCompact || ev.pointerType !== 'mouse') return
    const sidebar = workspaceRef.current.querySelector('.workspace-sidebar')
    clearTimeout(sidebarCloseTimer.current)
    sidebarCloseTimer.current = setTimeout(() => {
      if (sidebar.contains(document.activeElement)) {
        workspaceRef.current.querySelector('.workspace-menu-toggle').focus()
      }
      setIsSidebarOpen(false)
    }, 250)
  }

  function onSetView(nextView) {
    setView(nextView)
    if (isCompact) setIsSidebarOpen(false)
  }

  function onCreateBoard() {
    dialogTrigger.current = document.activeElement
    setBoardToEdit(boardService.getEmptyBoard())
  }

  function onEditBoard(board) {
    dialogTrigger.current = document.activeElement
    setBoardToEdit(board)
  }

  function onRequestRemove(board) {
    dialogTrigger.current = document.activeElement
    setBoardToRemove(board)
  }

  function onCloseDialog() {
    setBoardToEdit(null)
    setBoardToRemove(null)
    setBoardForCollections(null)
    requestAnimationFrame(() => {
      const trigger = dialogTrigger.current
      const isVisible = trigger?.isConnected && trigger.getClientRects().length
      const isSidebarTrigger = trigger?.closest('.workspace-sidebar')
      if (isVisible && (!isSidebarTrigger || isSidebarOpen)) {
        trigger.focus()
      } else {
        workspaceRef.current?.querySelector('.workspace-heading h1')?.focus()
      }
    })
  }

  const listProps = {
    onToggleStar,
    onUpdateBoard: onEditBoard,
    onRemoveBoard: onRequestRemove,
    onEditCollections,
    pendingIds,
  }

  const visibleBoards = view === 'starred' ? starredBoards : filteredBoards
  const hasFilters = !!(filterBy.txt.trim() || filterBy.collection)
  let emptyTitle = 'No boards yet'
  let emptyMessage = 'Create your first board to get started.'
  if (hasFilters) {
    emptyTitle = 'No boards found'
    emptyMessage = 'Try a different name or clear your filters.'
  } else if (view === 'starred') {
    emptyTitle = 'No starred boards'
    emptyMessage = 'Star a board to keep it close at hand.'
  }

  return (
    <section className={`board-index ${isSidebarOpen ? 'sidebar-open' : ''}`} ref={workspaceRef}>
      <div
        className="workspace-sidebar-edge"
        aria-hidden="true"
        onPointerEnter={onOpenSidebar}
        onPointerLeave={onLeaveSidebar}
      />
      <WorkspaceSidebar
        theme={theme}
        onToggleTheme={onToggleTheme}
        view={view}
        onSetView={onSetView}
        onCreateBoard={onCreateBoard}
        isOpen={isSidebarOpen}
        onCloseSidebar={() => setIsSidebarOpen(false)}
        onPointerEnter={onOpenSidebar}
        onPointerLeave={onLeaveSidebar}
      />
      {isSidebarOpen && <button
        className="sidebar-backdrop"
        aria-label="Close workspace navigation"
        onClick={() => setIsSidebarOpen(false)}
      />}
      <div className="workspace-content" inert={isCompact && isSidebarOpen ? '' : undefined}>
        <header className="workspace-heading">
          <button
            className="workspace-menu-toggle"
            onPointerEnter={onOpenSidebar}
            onPointerLeave={onLeaveSidebar}
            aria-label="Open workspace navigation"
            aria-expanded={isSidebarOpen}
            aria-controls="workspace-sidebar"
            onClick={() => setIsSidebarOpen(true)}
          >
            <WorkspaceIcon name="boards" />
          </button>
          <h1 tabIndex={-1}>{view === 'starred' ? 'Starred boards' : 'Boards'}</h1>
          <BoardSearch filterBy={filterBy} setFilterBy={setFilterBy} />
          <Link className="workspace-close" to="/" aria-label="Close workspace"><WorkspaceIcon name="close" /></Link>
        </header>
        <BoardFilter filterBy={filterBy} setFilterBy={setFilterBy} collections={collections} />
        {isLoading ? (
          <div className="board-list workspace-loading" role="status" aria-label="Loading your boards">
            {Array.from({ length: 8 }, (_, idx) => <div className="board-skeleton" key={idx} />)}
          </div>
        ) : loadError ? (
          <div className="workspace-state" role="alert">
            <h2>Something went wrong</h2>
            <p>{loadError}</p>
            <button className="workspace-primary" onClick={() => setRetryCount(count => count + 1)}>Try again</button>
          </div>
        ) : (
          <section
            className="workspace-section"
            aria-label={view === 'starred' ? 'Starred boards' : 'Workspace boards'}
          >
            <BoardList boards={visibleBoards} onCreateBoard={onCreateBoard} {...listProps} />
            {!visibleBoards.length && (
              <div className="workspace-empty" role="status">
                <WorkspaceIcon name={view === 'starred' ? 'star' : 'boards'} />
                <h2>{emptyTitle}</h2>
                <p>{emptyMessage}</p>
                {hasFilters && <button className="workspace-secondary" onClick={() => setFilterBy({ ...filterBy, txt: '', collection: '' })}>Clear filters</button>}
              </div>
            )}
          </section>
        )}
      </div>
      {boardToEdit && <BoardEdit
        board={boardToEdit}
        anchor={dialogTrigger.current}
        onSaveBoard={onSaveBoard}
        onClose={onCloseDialog}
      />}
      {boardForCollections && <BoardCollections
        board={boardForCollections}
        collections={collections}
        onSave={onSaveCollections}
        onClose={onCloseDialog}
      />}
      {boardToRemove && <BoardRemove board={boardToRemove} onRemoveBoard={onRemoveBoard} onClose={onCloseDialog} />}
    </section>
  )
}

BoardIndex.propTypes = {
  theme: PropTypes.oneOf(['light', 'dark']).isRequired,
  onToggleTheme: PropTypes.func.isRequired,
}
