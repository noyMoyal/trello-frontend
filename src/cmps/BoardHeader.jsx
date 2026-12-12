import { useState } from 'react'
import { X } from 'lucide-react'
import { getInitials, getMemberColor } from '../services/util.service'

export function BoardHeader({ board, onToggleStar }) {
  const [isMembersOpen, setIsMembersOpen] = useState(false)

  return (
    <header className="board-header">
      <h1>{board.title}</h1>

      <ul className="board-members">
        {board.members.slice(0, 3).map((member) => (
          <li
            key={member._id}
            title={member.fullname}
            style={{ backgroundColor: getMemberColor(member._id) }}
          >
            {getInitials(member.fullname)}
          </li>
        ))}
        {board.members.length > 3 && (
          <li
            className="members-more"
            onClick={() => setIsMembersOpen(!isMembersOpen)}
          >
            +{board.members.length - 3}
          </li>
        )}
      </ul>

      {isMembersOpen && (
        <>
          <div
            className="backdrop"
            onClick={() => setIsMembersOpen(false)}
          ></div>
          <section className="members-popover">
            <h2>Board members</h2>
            <button
              className="btn-subtle btn-close"
              onClick={() => setIsMembersOpen(false)}
            >
              <X size={16} />
            </button>
            <ul>
              {board.members.map((member) => (
                <li key={member._id}>
                  <span
                    className="member-avatar"
                    style={{ backgroundColor: getMemberColor(member._id) }}
                  >
                    {getInitials(member.fullname)}
                  </span>
                  {member.fullname}
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      <button className="btn-subtle" onClick={onToggleStar}>
        {board.isStarred ? '★' : '☆'}
      </button>

      <button className="btn-share">Share</button>
    </header>
  )
}
