import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import RecoilTelemetryHud from './RecoilTelemetryHud.jsx';

describe('RecoilTelemetryHud', () => {
  it('shows the readout and a NOMINAL badge', () => {
    render(
      <RecoilTelemetryHud
        telemetry={{ fps: 60, verticalRecoilDeg: 14.2, syncOffsetMs: 0 }}
      />,
    );
    expect(
      screen.getByText('fps: 60.0 | verticalRecoilDeg: 14.2° | syncOffset: 0ms'),
    ).toBeTruthy();
    expect(screen.getByText('NOMINAL')).toBeTruthy();
  });

  it('shows MARGINAL and DESYNC badges as text, not only color', () => {
    const { rerender } = render(
      <RecoilTelemetryHud
        telemetry={{ fps: 57, verticalRecoilDeg: 10, syncOffsetMs: 12 }}
      />,
    );
    expect(screen.getByText('MARGINAL')).toBeTruthy();
    rerender(
      <RecoilTelemetryHud
        telemetry={{ fps: 40, verticalRecoilDeg: 10, syncOffsetMs: 80 }}
      />,
    );
    expect(screen.getByText('DESYNC')).toBeTruthy();
  });

  it('treats a missing syncOffsetMs as 0ms', () => {
    render(<RecoilTelemetryHud telemetry={{ fps: 60, verticalRecoilDeg: 12.4 }} />);
    expect(screen.getByText(/syncOffset: 0ms/)).toBeTruthy();
  });
});
