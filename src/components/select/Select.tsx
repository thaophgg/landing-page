import React, { useState, useEffect, useRef } from "react";
import "./Select.css";

export type Option = {
  value: string;
  label: string;
};

export type SelectChangeEvent = {
  target: {
    value: string;
  };
  value?: string;
};

export type SelectProps = {
  options: Option[];
  value: string;
  onChange: (e: SelectChangeEvent) => void;
  required?: boolean;
  error?: string;
  placeholder?: string;
  label?: string;
  errorField?: string;
  className?: string;
  controlClassName?: string;
  triggerHeight?: string;
  renderValue?: (value: string) => React.ReactNode;
  renderOption?: (option: Option, isSelected: boolean) => React.ReactNode;
  dropdownClassName?: string;
  customTrigger?: (onClick: (e: React.MouseEvent) => void) => React.ReactNode;
};

export const Select: React.FC<SelectProps> = ({
  options = [],
  value,
  onChange,
  required = false,
  error,
  placeholder = "Select an option...",
  label,
  errorField,
  className = "",
  controlClassName = "",
  triggerHeight,
  renderValue,
  renderOption,
  dropdownClassName = "",
  customTrigger,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionsListRef = useRef<HTMLUListElement>(null);

  // Auto-scroll highlighted option into view
  useEffect(() => {
    if (isOpen && highlightedIndex >= 0 && optionsListRef.current) {
      const listEl = optionsListRef.current;
      const activeEl = listEl.children[highlightedIndex] as HTMLElement;
      if (activeEl) {
        const listHeight = listEl.clientHeight;
        const activeTop = activeEl.offsetTop;
        const activeHeight = activeEl.offsetHeight;

        if (activeTop < listEl.scrollTop) {
          listEl.scrollTop = activeTop;
        } else if (activeTop + activeHeight > listEl.scrollTop + listHeight) {
          listEl.scrollTop = activeTop + activeHeight - listHeight;
        }
      }
    }
  }, [highlightedIndex, isOpen]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleDropdown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsOpen(!isOpen);
    if (!isOpen) {
      const idx = options.findIndex((opt) => opt.value === value);
      setHighlightedIndex(idx >= 0 ? idx : 0);
    }
  };

  const handleSelect = (optionValue: string) => {
    if (optionValue !== value) {
      onChange({
        target: { value: optionValue },
        value: optionValue,
      });
    }
    setIsOpen(false);
    // Focus trigger back
    if (triggerRef.current) {
      triggerRef.current.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        const idx = options.findIndex((opt) => opt.value === value);
        setHighlightedIndex(idx >= 0 ? idx : 0);
      } else {
        if (highlightedIndex >= 0 && highlightedIndex < options.length) {
          handleSelect(options[highlightedIndex].value);
        } else {
          setIsOpen(false);
        }
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        const idx = options.findIndex((opt) => opt.value === value);
        setHighlightedIndex(idx >= 0 ? idx : 0);
      } else {
        setHighlightedIndex((prev) => (prev + 1) % options.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        const idx = options.findIndex((opt) => opt.value === value);
        setHighlightedIndex(idx >= 0 ? idx : options.length - 1);
      } else {
        setHighlightedIndex(
          (prev) => (prev - 1 + options.length) % options.length
        );
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
      if (triggerRef.current) {
        triggerRef.current.focus();
      }
    } else if (e.key === "Tab") {
      setIsOpen(false);
    }
  };

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div
      className={`select-container ${isOpen ? "is-open" : ""} ${
        error ? "has-error" : ""
      } ${className}`}
      ref={containerRef}
    >
      {label && (
        <label className="select-label">
          {label}
          {required && <span className="select-required" aria-hidden="true"> *</span>}
        </label>
      )}

      {/* Hidden Native Select for standard form submissions & accessibility */}
      <select
        value={value}
        onChange={(e) =>
          onChange({
            target: { value: e.target.value },
            value: e.target.value,
          })
        }
        required={required}
        aria-hidden="true"
        tabIndex={-1}
        className="select-native-hidden"
      >
        <option value="" disabled={required}>
          {placeholder}
        </option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {/* Custom Trigger */}
      {customTrigger ? (
        <div className="select-custom-trigger-wrapper">
          {customTrigger(toggleDropdown)}
        </div>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          className={`select-trigger ${controlClassName}`}
          onClick={toggleDropdown}
          onKeyDown={handleKeyDown}
          style={triggerHeight ? { height: triggerHeight } : undefined}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-invalid={!!error}
          aria-describedby={error ? `${errorField || "select"}-error` : undefined}
        >
          <span className={`select-value ${!selectedOption ? "is-placeholder" : ""}`}>
            {renderValue
              ? renderValue(value)
              : selectedOption
              ? selectedOption.label
              : placeholder}
          </span>
          <span className="select-arrow" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </span>
        </button>
      )}

      {/* Dropdown Menu */}
      {isOpen && (
        <div className={`select-dropdown ${dropdownClassName}`}>
          <ul
            ref={optionsListRef}
            className="select-options-list"
            role="listbox"
            aria-label={label || placeholder}
          >
            {options.length === 0 ? (
              <li className="select-option-empty" role="presentation">
                No options available
              </li>
            ) : (
              options.map((option, index) => {
                const isSelected = option.value === value;
                const isHighlighted = index === highlightedIndex;

                return (
                  <li
                    key={option.value}
                    className={`select-option ${isSelected ? "is-selected" : ""} ${
                      isHighlighted ? "is-highlighted" : ""
                    }`}
                    onClick={() => handleSelect(option.value)}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    role="option"
                    aria-selected={isSelected}
                  >
                    {renderOption ? (
                      renderOption(option, isSelected)
                    ) : (
                      <>
                        <span className="select-option-label">{option.label}</span>
                        {isSelected && (
                          <span className="select-option-check" aria-hidden="true">
                            <svg
                              viewBox="0 0 24 24"
                              width="16"
                              height="16"
                              stroke="currentColor"
                              strokeWidth="2"
                              fill="none"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </span>
                        )}
                      </>
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <span
          id={`${errorField || "select"}-error`}
          className="select-error-message"
          role="alert"
        >
          {error}
        </span>
      )}
    </div>
  );
};
