export function BoardHeader({ board, onToggleStar }) {
  return (
    <header className="board-header">
      <h1>{board.title}</h1>

      <ul className="board-members">
        {board.members.map((member) => (
          <li key={member._id} title={member.fullname}>
            {member.fullname[0]}
          </li>
        ))}
      </ul>

      <button className="btn-subtle" onClick={onToggleStar}>
        {board.isStarred ? '★' : '☆'}
      </button>

      <button className="btn-share">Share</button>
    </header>
  )
}
