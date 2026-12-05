import PropTypes from 'prop-types'

export function BoardDialog({ dialogRef, className, children, ...props }) {
  return (
    <dialog ref={dialogRef} className={`board-dialog ${className}`} {...props}>
      {children}
    </dialog>
  )
}

BoardDialog.propTypes = {
  dialogRef: PropTypes.shape({ current: PropTypes.instanceOf(Element) }).isRequired,
  className: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
}
