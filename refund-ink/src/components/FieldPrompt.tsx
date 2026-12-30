import React, {useState} from 'react';
import {Box, Text, useInput} from 'ink';
import TextInput from 'ink-text-input';

export type ChoiceOption<T> = {
  label: string;
  value: T;
  shortcut?: string;
};

type Props<T> = {
  question: string;
  helper?: string;
  kind: 'text' | 'choice';
  placeholder?: string;
  initialText?: string;
  initialValue?: T;
  options?: ReadonlyArray<ChoiceOption<T>>;
  parse: (raw: string) => T;
  onSubmit: (value: T) => void;
};

export function FieldPrompt<T>({
  question,
  helper,
  kind,
  placeholder,
  initialText = '',
  initialValue,
  options = [],
  parse,
  onSubmit,
}: Props<T>) {
  const [text, setText] = useState(initialText);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState(() => {
    const index = options.findIndex(option => option.value === initialValue);
    return index >= 0 ? index : 0;
  });

  const commit = (raw: string) => {
    try {
      onSubmit(parse(raw));
      setError(null);
    } catch (cause) {
      // Clear invalid text so the next attempt starts fresh, like refund.py.
      setText('');
      setError(cause instanceof Error ? cause.message : 'Invalid answer.');
    }
  };

  useInput(
    (input, key) => {
      if (kind !== 'choice') {
        return;
      }

      if (key.upArrow) {
        setSelected(index => (index - 1 + options.length) % options.length);
        return;
      }

      if (key.downArrow) {
        setSelected(index => (index + 1) % options.length);
        return;
      }

      if (input) {
        const shortcutIndex = options.findIndex(
          option => option.shortcut && option.shortcut.toLowerCase() === input.toLowerCase(),
        );
        if (shortcutIndex >= 0) {
          const option = options[shortcutIndex];
          if (option) {
            commit(option.label);
          }
        }
        return;
      }

      if (key.return) {
        const option = options[selected];
        if (option) {
          commit(option.label);
        }
      }
    },
    {isActive: kind === 'choice'},
  );

  return (
    <Box flexDirection="column" gap={1}>
      <Box flexDirection="column">
        <Text bold>{question}</Text>
        {helper && <Text dimColor>{helper}</Text>}
      </Box>

      {kind === 'text' ? (
        <Box>
          <Text color="cyan">{'>> '}</Text>
          <TextInput
            value={text}
            onChange={value => {
              setText(value);
              if (error) {
                setError(null);
              }
            }}
            onSubmit={commit}
            placeholder={placeholder}
          />
        </Box>
      ) : (
        <Box flexDirection="column">
          {options.map((option, index) => (
            <Text
              key={option.label}
              color={index === selected ? 'cyan' : undefined}
              bold={index === selected}
            >
              {index === selected ? '> ' : '  '}
              {option.label}
              {option.shortcut ? `  (${option.shortcut})` : ''}
            </Text>
          ))}
          <Text dimColor>Use Up/Down or a shortcut key, then Enter.</Text>
        </Box>
      )}

      {error && <Text color="red">! {error}</Text>}
    </Box>
  );
}
