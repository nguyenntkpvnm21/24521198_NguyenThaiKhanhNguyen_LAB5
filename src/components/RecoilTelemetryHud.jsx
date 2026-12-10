import { getFpsStatus } from '../lib/fpsStatus.js';
import styles from './RecoilTelemetryHud.module.css';

export default function RecoilTelemetryHud({ telemetry }) {
  const { fps, verticalRecoilDeg, syncOffsetMs } = telemetry;
  const status = getFpsStatus(fps);
  const readout = `fps: ${Number(fps).toFixed(1)} | verticalRecoilDeg: ${Number(
    verticalRecoilDeg,
  ).toFixed(1)}° | syncOffset: ${syncOffsetMs ?? 0}ms`;

  return (
    <p className={styles.hud}>
      <strong className={`${styles.badge} ${styles[status.toLowerCase()]}`}>
        {status}
      </strong>
      <span className={styles.readout}>{readout}</span>
    </p>
  );
}
