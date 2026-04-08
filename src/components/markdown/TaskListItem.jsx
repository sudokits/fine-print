import { Children, isValidElement } from 'react';

const isCheckboxElement = (node) => {
  return isValidElement(node) && node.type === 'input' && node.props?.type === 'checkbox';
};

export const TaskListItem = ({ children, className = '', ...props }) => {
  const items = Children.toArray(children);

  if (!isCheckboxElement(items[0])) {
    return (
      <li className={className} {...props}>
        {children}
      </li>
    );
  }

  const checked = Boolean(items[0].props.checked);
  const content = items.slice(1);

  return (
    <li className={`${className} task-list-item-custom`} {...props}>
      <span className={`task-checkbox ${checked ? 'checked' : ''}`} aria-hidden="true">
        <svg viewBox="0 0 16 16" role="presentation">
          <path d="M3.25 8.5 6.5 11.75 12.75 4.75" />
        </svg>
      </span>
      <span className="task-item-content">{content}</span>
    </li>
  );
};
