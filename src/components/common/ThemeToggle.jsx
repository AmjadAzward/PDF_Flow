import React from 'react';
import { Moon, Sun } from 'lucide-react';
import IconButton from '@/components/common/IconButton';
import useTheme from '@/hooks/useTheme';

export default function ThemeToggle({ className }) {
  const { dark, toggle } = useTheme();
  return (
    <IconButton
      label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      icon={dark ? Sun : Moon}
      onClick={toggle}
      className={className}
    />
  );
}