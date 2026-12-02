import PropTypes from 'prop-types'
import { WorkspaceIcon } from './workspace/WorkspaceIcon'

export function BoardFilter({ filterBy, setFilterBy, collections }) {
  function onSetSort(ev) {
    const [sortField, sortDir] = ev.target.value.split(':')
    setFilterBy({ ...filterBy, sortField, sortDir: +sortDir })
  }

  return (
    <div className="board-filter">
      <label className="board-sort">
        <span>Sort by</span>
        <span className="board-select">
          <select value={`${filterBy.sortField}:${filterBy.sortDir}`} onChange={onSetSort}>
            <option value="lastActivityAt:-1">Most recently active</option>
            <option value="lastActivityAt:1">Least recently active</option>
            <option value="title:1">Alphabetically A–Z</option>
            <option value="title:-1">Alphabetically Z–A</option>
          </select>
          <WorkspaceIcon name="chevron-down" />
        </span>
      </label>
      <label className="board-sort">
        <span>Filter by</span>
        <span className="board-select">
          <select
            aria-label="Filter by collection"
            value={filterBy.collection}
            onChange={ev => setFilterBy({ ...filterBy, collection: ev.target.value })}
          >
            <option value="">All collections</option>
            {collections.map(collection => (
              <option key={collection.toLowerCase()} value={collection}>
                {collection}
              </option>
            ))}
            {filterBy.collection && !collections.includes(filterBy.collection) && (
              <option value={filterBy.collection}>{filterBy.collection}</option>
            )}
          </select>
          <WorkspaceIcon name="chevron-down" />
        </span>
      </label>
    </div>
  )
}

BoardFilter.propTypes = {
  filterBy: PropTypes.shape({
    collection: PropTypes.string.isRequired,
    sortField: PropTypes.string,
    sortDir: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }).isRequired,
  setFilterBy: PropTypes.func.isRequired,
  collections: PropTypes.arrayOf(PropTypes.string).isRequired,
}
