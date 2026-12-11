import React, { useState, useCallback } from 'react';
import clsx from 'clsx';
import styles from './index.module.scss';

export interface SegmentedItem {
  value: string;
  label?: string;
  icon?: React.ReactNode;
}

export interface SegmentedButtonProps {
  items: SegmentedItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  className?: string;
}

const SegmentedButton: React.FC<SegmentedButtonProps> = ({
  items,
  value: controlledValue,
  defaultValue,
  onChange,
  className,
}) => {
  const isControlled = controlledValue !== undefined;
  const [internalValue, setInternalValue] = useState<string>(
    defaultValue ?? items[0]?.value ?? ''
  );
  const currentValue = isControlled ? controlledValue! : internalValue;

  const handleSelect = useCallback(
    (itemValue: string) => {
      if (!isControlled) {
        setInternalValue(itemValue);
      }
      onChange?.(itemValue);
    },
    [isControlled, onChange]
  );

  return (
    <div className={clsx(styles.segmented, className)} role="tablist">
      {items.map((item) => {
        const selected = item.value === currentValue;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={selected}
            className={clsx(styles.segment, selected && styles.selected)}
            onClick={() => handleSelect(item.value)}
          >
            {item.icon && <span className={styles.icon}>{item.icon}</span>}
            {item.label && <span className={styles.label}>{item.label}</span>}
          </button>
        );
      })}
    </div>
  );
};

export default SegmentedButton;