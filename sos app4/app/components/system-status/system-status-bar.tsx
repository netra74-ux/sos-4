import { Battery, BatteryLow, BatteryCharging, Wifi, WifiOff, Bluetooth, BluetoothOff, MessageSquare } from 'lucide-react';
import type { BatteryState } from '~/hooks/use-battery';
import type { OfflineState } from '~/hooks/use-offline';
import styles from './system-status-bar.module.css';

interface SystemStatusBarProps {
  battery: BatteryState;
  offline: OfflineState;
}

export function SystemStatusBar({ battery, offline }: SystemStatusBarProps) {
  const batteryPct = Math.round(battery.level * 100);
  const isLowBattery = battery.lowPower;
  const isCritical = battery.criticalPower;

  return (
    <div className={[styles.bar, isCritical ? styles.critical : isLowBattery ? styles.warning : ''].join(' ')}>
      {/* Battery */}
      <div className={[styles.item, isCritical ? styles.critical : isLowBattery ? styles.itemWarning : styles.itemOk].join(' ')}>
        {battery.charging
          ? <BatteryCharging size={13} />
          : isCritical || isLowBattery
          ? <BatteryLow size={13} />
          : <Battery size={13} />}
        <span className={styles.val}>{batteryPct}%</span>
        {isCritical && <span className={styles.critLabel}>LOW POWER MODE</span>}
      </div>

      <div className={styles.sep} />

      {/* Connectivity */}
      <div className={[styles.item, offline.isOnline ? styles.itemOk : styles.itemWarn].join(' ')}>
        {offline.isOnline ? <Wifi size={13} /> : <WifiOff size={13} />}
        <span className={styles.val}>{offline.isOnline ? 'Online' : 'Offline'}</span>
      </div>

      <div className={styles.sep} />

      {/* Bluetooth */}
      <div className={[styles.item, offline.bluetoothAvailable ? styles.itemOk : styles.itemMuted].join(' ')}>
        {offline.bluetoothAvailable ? <Bluetooth size={13} /> : <BluetoothOff size={13} />}
        <span className={styles.val}>{offline.bluetoothAvailable ? 'BT Relay' : 'No BT'}</span>
      </div>

      {/* Pending messages */}
      {offline.pendingMessages > 0 && (
        <>
          <div className={styles.sep} />
          <div className={[styles.item, styles.itemWarning].join(' ')}>
            <MessageSquare size={13} />
            <span className={styles.val}>{offline.pendingMessages} queued</span>
          </div>
        </>
      )}

      {/* SMS indicator */}
      {!offline.isOnline && offline.smsReady && (
        <>
          <div className={styles.sep} />
          <div className={[styles.item, styles.itemOk].join(' ')}>
            <MessageSquare size={13} />
            <span className={styles.val}>SMS Active</span>
          </div>
        </>
      )}
    </div>
  );
}
