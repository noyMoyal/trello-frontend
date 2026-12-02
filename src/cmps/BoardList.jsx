import PropTypes from 'prop-types'
import { BoardPreview } from './BoardPreview'

export function BoardList({
  boards,
  onToggleStar,
  onUpdateBoard,
  onRemoveBoard,
  onCreateBoard,
  onEditCollections,
  pendingIds,
}) {
  return (
    <ul className="board-list">
      {onCreateBoard && (
        <li>
          <button className="board-create-tile" onClick={onCreateBoard}>
            Create new board
          </button>
        </li>
      )}
      {boards.map(board => (
        <li key={board._id}>
          <BoardPreview
            board={board}
            onToggleStar={onToggleStar}
            onUpdateBoard={onUpdateBoard}
            onRemoveBoard={onRemoveBoard}
            onEditCollections={onEditCollections}
            isPending={pendingIds.includes(board._id)}
          />
        </li>
      ))}
    </ul>
  )
}

BoardList.propTypes = {
  boards: PropTypes.arrayOf(PropTypes.object).isRequired,
  onToggleStar: PropTypes.func.isRequired,
  onUpdateBoard: PropTypes.func.isRequired,
  onRemoveBoard: PropTypes.func.isRequired,
  onCreateBoard: PropTypes.func,
  onEditCollections: PropTypes.func.isRequired,
  pendingIds: PropTypes.arrayOf(PropTypes.string).isRequired,
}
