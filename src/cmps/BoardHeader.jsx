import { useState } from 'react'
import { ListFilter, X } from 'lucide-react'
import { getInitials, getMemberColor } from '../services/util.service'

export function BoardHeader({ board, onToggleStar, filterBy, setFilterBy }) {
  const [isMembersOpen, setIsMembersOpen] = useState(false)
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  function onToggleMember(memberId) {
    const memberIds = filterBy.memberIds.includes(memberId)
      ? filterBy.memberIds.filter((id) => id !== memberId)
      : [...filterBy.memberIds, memberId]
    setFilterBy({ ...filterBy, memberIds })
  }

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
                        {member.imgUrl ? <img src={member.imgUrl} alt="" /> : getInitials(member.fullname)}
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
                 {member.imgUrl ? <img src={member.imgUrl} alt="" /> : getInitials(member.fullname)}
                  </span>
                  {member.fullname}
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      <button
        className={`btn-subtle btn-filter ${
          filterBy.txt || filterBy.memberIds.length ? 'active' : ''
        }`}
        onClick={() => setIsFilterOpen(!isFilterOpen)}
      >
        <ListFilter size={16} />
      </button>

      {isFilterOpen && (
        <>
          <div
            className="backdrop"
            onClick={() => setIsFilterOpen(false)}
          ></div>
          <section className="members-popover filter-popover">
            <h2>Filter</h2>
            <button
              className="btn-subtle btn-close"
              onClick={() => setIsFilterOpen(false)}
            >
              <X size={16} />
            </button>
            <label>
              Keyword
              <input
                type="text"
                name="txt"
                autoFocus
                value={filterBy.txt}
                placeholder="Enter a keyword..."
                onChange={(ev) =>
                  setFilterBy({ ...filterBy, txt: ev.target.value })
                }
              />
            </label>

            <h3>Members</h3>
            <ul className="filter-members">
              {board.members.map((member) => (
                <li key={member._id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={filterBy.memberIds.includes(member._id)}
                      onChange={() => onToggleMember(member._id)}
                    />
                    <span
                      className="member-avatar"
                      style={{ backgroundColor: getMemberColor(member._id) }}
                    >
                      {member.imgUrl ? <img src={member.imgUrl} alt="" /> : getInitials(member.fullname)}
                    </span>
                    {member.fullname}
                  </label>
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
