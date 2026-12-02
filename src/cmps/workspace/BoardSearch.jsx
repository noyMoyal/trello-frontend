import PropTypes from 'prop-types'
import { WorkspaceIcon } from './WorkspaceIcon'

export function BoardSearch({ filterBy, setFilterBy }) {
  return (
    <div className="board-search-field">
      <div className="board-search">
        <WorkspaceIcon name="search" />
        <input
          id="board-search"
          type="search"
          name="txt"
          aria-label="Search boards"
          value={filterBy.txt}
          placeholder="Search boards"
          onChange={ev => setFilterBy({ ...filterBy, txt: ev.target.value })}
        />
        {filterBy.txt && (
          <button
            aria-label="Clear boards search"
            onClick={() => setFilterBy({ ...filterBy, txt: '' })}
          >
            <WorkspaceIcon name="close" />
          </button>
        )}
      </div>
    </div>
  )
}

BoardSearch.propTypes = {
  filterBy: PropTypes.shape({ txt: PropTypes.string.isRequired }).isRequired,
  setFilterBy: PropTypes.func.isRequired,
}
