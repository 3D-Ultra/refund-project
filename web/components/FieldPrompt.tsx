import React, {useEffect, useId, useRef, useState, type ReactNode} from 'react';

export type ChoiceOption<T> = {
  label: string;
  value: T;
  shortcut?: string;
  hint?: string;
};

type CommonProps = {
  stepLabel: string;
  question: string;
  helper?: string;
  hint?: ReactNode;
  canGoBack: boolean;
  submitLabel: string;
  onBack: () => void;
};

type TextPromptProps<T> = CommonProps & {
  kind: 'text';
  inputType: 'date' | 'text';
  placeholder?: string;
  initialText?: string;
  prefix?: string;
  max?: string;
  inputHint?: string;
  parse: (raw: string) => T;
  onSubmit: (value: T) => void;
};

type ChoicePromptProps<T> = CommonProps & {
  kind: 'choice';
  options: ReadonlyArray<ChoiceOption<T>>;
  initialValue?: T;
  onSubmit: (value: T) => void;
};

type Props<T> = TextPromptProps<T> | ChoicePromptProps<T>;

export function FieldPrompt<T>(props: Props<T>) {
  const {stepLabel, question, helper, hint, canGoBack, submitLabel, onBack} = props;
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const errorId = `${baseId}-error`;
  const inputId = `${baseId}-input`;
  const inputRef = useRef<HTMLInputElement>(null);
  const radioRefs = useRef<Array<HTMLInputElement | null>>([]);

  const [text, setText] = useState(() =>
    props.kind === 'text' ? props.initialText ?? '' : '',
  );
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<number | null>(() => {
    if (props.kind !== 'choice' || props.initialValue === undefined) {
      return null;
    }
    const index = props.options.findIndex(option => Object.is(option.value, props.initialValue));
    return index >= 0 ? index : null;
  });

  // Focus the active control whenever a new step mounts.
  useEffect(() => {
    if (props.kind === 'text') {
      inputRef.current?.focus();
      return;
    }
    const target = selected !== null ? radioRefs.current[selected] : radioRefs.current[0];
    target?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Single-key shortcuts on choice steps, mirroring the terminal UI.
  useEffect(() => {
    if (props.kind !== 'choice') {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      const key = event.key.toLowerCase();
      const option = props.options.find(item => item.shortcut?.toLowerCase() === key);
      if (!option) {
        return;
      }

      event.preventDefault();
      setError(null);
      props.onSubmit(option.value);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [props]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (props.kind === 'text') {
      try {
        const value = props.parse(text);
        setError(null);
        props.onSubmit(value);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Invalid answer.');
        inputRef.current?.focus();
      }
      return;
    }

    if (selected === null) {
      setError('Choose an option to continue.');
      return;
    }

    const option = props.options[selected];
    if (!option) {
      setError('Choose an option to continue.');
      return;
    }

    setError(null);
    props.onSubmit(option.value);
  };

  return (
    <form className="prompt-form" onSubmit={handleSubmit} noValidate>
      <p className="step-kicker">{stepLabel}</p>
      <h2 id={titleId} className="question">
        {question}
      </h2>
      {helper && <p className="helper">{helper}</p>}

      {props.kind === 'text' ? (
        <>
          <div className={`input-shell${error ? ' input-shell--error' : ''}`}>
            {props.prefix && (
              <span className="input-prefix" aria-hidden="true">
                {props.prefix}
              </span>
            )}
            <input
              ref={inputRef}
              id={inputId}
              className="text-input"
              type={props.inputType}
              value={text}
              onChange={event => {
                setText(event.target.value);
                if (error) {
                  setError(null);
                }
              }}
              placeholder={props.inputType === 'text' ? props.placeholder : undefined}
              max={props.inputType === 'date' ? props.max : undefined}
              aria-labelledby={titleId}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          {props.inputHint && <p className="input-hint">{props.inputHint}</p>}
        </>
      ) : (
        <div className="choices" role="radiogroup" aria-labelledby={titleId}>
          {props.options.map((option, index) => (
            <label
              key={option.label}
              className={`choice${selected === index ? ' choice--selected' : ''}`}
            >
              <input
                ref={element => {
                  radioRefs.current[index] = element;
                }}
                className="choice-input"
                type="radio"
                name={baseId}
                value={String(option.value)}
                checked={selected === index}
                onChange={() => {
                  setSelected(index);
                  setError(null);
                }}
              />
              <span className="choice-dot" aria-hidden="true" />
              <span className="choice-text">
                <span className="choice-label-row">
                  <span className="choice-label">{option.label}</span>
                  {option.shortcut && <kbd className="choice-kbd">{option.shortcut.toUpperCase()}</kbd>}
                </span>
                {option.hint && <span className="choice-hint">{option.hint}</span>}
              </span>
            </label>
          ))}
        </div>
      )}

      {error && (
        <p id={errorId} className="field-error" role="alert">
          <span className="field-error-icon" aria-hidden="true">
            !
          </span>
          {error}
        </p>
      )}

      <div className="prompt-actions">
        {canGoBack && (
          <button type="button" className="btn btn-ghost" onClick={onBack}>
            <span aria-hidden="true">←</span> Back
          </button>
        )}
        <button type="submit" className="btn btn-primary">
          {submitLabel} <span aria-hidden="true">→</span>
        </button>
        {hint && <p className="prompt-hint">{hint}</p>}
      </div>
    </form>
  );
}
