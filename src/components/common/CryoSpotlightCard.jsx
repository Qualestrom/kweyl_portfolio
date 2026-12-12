import React, { useRef } from 'react';

export default function CryoSpotlightCard({
  as: Tag = 'div',
  className = '',
  children,
  onPointerMove,
  ...props
}) {
  const cardRef = useRef(null);

  const handlePointerMove = (e) => {
    if (e.pointerType === 'mouse' && cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      cardRef.current.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      cardRef.current.style.setProperty('--my', `${e.clientY - rect.top}px`);
    }
    onPointerMove?.(e);
  };

  return (
    <Tag
      ref={cardRef}
      className={`cryo-spotlight ${className}`}
      onPointerMove={handlePointerMove}
      {...props}
    >
      {children}
    </Tag>
  );
}
