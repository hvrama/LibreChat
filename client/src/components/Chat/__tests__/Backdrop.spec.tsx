import React from 'react';
import '@testing-library/jest-dom';
import { render, act, screen } from '@testing-library/react';
import { applyResolvedTheme, clearAppliedTheme, resolveTheme } from '@librechat/client';
import type { ThemeDefinition } from '@librechat/client';
import WelcomeBackdrop, { registerWelcomeBackdrop } from '../Backdrop';
import CirclesBackdrop from '../Circles';
import { bundledThemes } from '~/Providers/bootVersion';

/** A theme asks for a backdrop through `welcomeBackdrop`; the app paints the component
 * registered for that value, through the provider's own apply and clear. */
function Dots() {
  return <div data-testid="dots-backdrop" />;
}

function Circles() {
  return <div data-testid="circles-backdrop" />;
}

const circled: ThemeDefinition = {
  version: 1,
  name: 'circled',
  modes: { light: { appearance: { welcomeBackdrop: 'circles' } } },
};

const applyClickHouse = () => applyResolvedTheme(resolveTheme(bundledThemes.clickhouse, 'light'));
const applyCircled = () => applyResolvedTheme(resolveTheme(circled, 'light'));

describe('WelcomeBackdrop', () => {
  afterEach(() => {
    clearAppliedTheme();
  });

  it('paints nothing under the stock theme, which asks for no backdrop', () => {
    const unregister = registerWelcomeBackdrop('circles', Circles);
    applyResolvedTheme(resolveTheme(bundledThemes.librechat, 'light'));
    const { container } = render(<WelcomeBackdrop />);
    expect(container).toBeEmptyDOMElement();
    unregister();
  });

  it('paints nothing when no theme has written the property', () => {
    const unregister = registerWelcomeBackdrop('circles', Circles);
    const { container } = render(<WelcomeBackdrop />);
    expect(container).toBeEmptyDOMElement();
    unregister();
  });

  it('paints the circles for a theme that asks for them', () => {
    const unregister = registerWelcomeBackdrop('circles', Circles);
    applyCircled();
    render(<WelcomeBackdrop />);
    expect(screen.getByTestId('circles-backdrop')).toBeInTheDocument();
    unregister();
  });

  it('keeps the plain surface when the build registers nothing for the asked value', () => {
    applyClickHouse();
    const { container } = render(<WelcomeBackdrop />);
    expect(container).toBeEmptyDOMElement();
  });

  it('paints the registered backdrop for the value the theme asks for', () => {
    const unregister = registerWelcomeBackdrop('dots', Dots);
    applyClickHouse();
    render(<WelcomeBackdrop />);
    expect(screen.getByTestId('dots-backdrop')).toBeInTheDocument();
    unregister();
  });

  it('follows a theme applied after mount and withdrawn again', async () => {
    const unregister = registerWelcomeBackdrop('dots', Dots);
    render(<WelcomeBackdrop />);
    expect(screen.queryByTestId('dots-backdrop')).toBeNull();

    await act(async () => {
      applyClickHouse();
      await Promise.resolve();
    });
    expect(screen.getByTestId('dots-backdrop')).toBeInTheDocument();

    await act(async () => {
      clearAppliedTheme();
      await Promise.resolve();
    });
    expect(screen.queryByTestId('dots-backdrop')).toBeNull();
    unregister();
  });

  it('stops painting a backdrop once it is unregistered', () => {
    const unregister = registerWelcomeBackdrop('dots', Dots);
    unregister();
    applyClickHouse();
    const { container } = render(<WelcomeBackdrop />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('CirclesBackdrop', () => {
  it('paints the mark as decoration the page can see through', () => {
    const { container } = render(<CirclesBackdrop />);
    const box = container.firstElementChild as HTMLElement;
    expect(box).toHaveAttribute('aria-hidden', 'true');
    expect(box.className).toContain('pointer-events-none');
    expect(box.className).toContain('absolute inset-0');
    const image = box.querySelector('img');
    expect(image).toHaveAttribute('src', 'assets/circles.svg');
    expect(image).toHaveAttribute('alt', '');
  });
});
