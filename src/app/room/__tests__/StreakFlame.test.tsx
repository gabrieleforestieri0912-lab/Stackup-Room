// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import StreakFlame from '../StreakFlame';

afterEach(cleanup);

describe('StreakFlame', () => {
  it('accesa: piena (gradiente) e animata', () => {
    const { container } = render(<StreakFlame />);
    const paths = container.querySelectorAll('path');
    expect(paths).toHaveLength(2);
    expect(paths[0].getAttribute('fill')).toMatch(/^url\(#flame-body-/);
    expect(container.querySelector('.flame-anim')).toBeTruthy();
    expect(container.querySelector('.flame-anim-inner')).toBeTruthy();
  });
  it('spenta: ferma', () => {
    const { container } = render(<StreakFlame lit={false} />);
    expect(container.querySelector('.flame-anim')).toBeNull();
  });
  it("con title è un'immagine accessibile", () => {
    const { getByRole } = render(<StreakFlame title="Streak accesa oggi" />);
    expect(getByRole('img', { name: 'Streak accesa oggi' })).toBeTruthy();
  });
});
