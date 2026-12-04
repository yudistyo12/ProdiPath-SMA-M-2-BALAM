import './StarBorder.css';

function StarBorder({
  children,
  className = '',
  color = '#10b981',
  trailColor = '#facc15',
  duration = 3.5,
  thickness = 1.5,
  radius = 12,
  glow = 0.5,
  direction = 'clockwise',
  backgroundColor = '#047857',
  textColor = '#ffffff',
  borderColor = 'rgb(255 255 255 / 28%)',
  style,
  ...buttonProps
}) {
  const borderStyle = {
    '--star-border-color': color,
    '--star-border-trail': trailColor,
    '--star-border-duration': `${duration}s`,
    '--star-border-thickness': `${thickness}px`,
    '--star-border-radius': `${radius}px`,
    '--star-border-glow': `${glow * 14}px`,
    '--star-border-surface': backgroundColor,
    '--star-border-text': textColor,
    '--star-border-track': borderColor,
    '--star-border-direction': direction === 'counterclockwise' ? 'reverse' : 'normal',
    ...style,
  };
  const inset = thickness / 2;
  const rectStyle = {
    x: `${inset}px`,
    y: `${inset}px`,
    width: `calc(100% - ${thickness}px)`,
    height: `calc(100% - ${thickness}px)`,
    rx: `${Math.max(0, radius - inset)}px`,
    strokeWidth: `${thickness}px`,
  };

  return (
    <button
      {...buttonProps}
      className={`star-border${className ? ` ${className}` : ''}`}
      style={borderStyle}
    >
      <svg className="star-border__light" aria-hidden="true" focusable="false">
        <rect
          className="star-border__trail"
          style={{ ...rectStyle, stroke: trailColor }}
          pathLength="100"
          fill="none"
          strokeDasharray="16 84"
          strokeDashoffset="0"
          strokeLinecap="round"
        />
        <rect
          className="star-border__head"
          style={{ ...rectStyle, stroke: color }}
          pathLength="100"
          fill="none"
          strokeDasharray="1 99"
          strokeDashoffset="16"
          strokeLinecap="round"
        />
      </svg>
      <span className="star-border__content">{children}</span>
    </button>
  );
}

export default StarBorder;
