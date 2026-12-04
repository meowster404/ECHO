import { describe, it, expect, vi } from 'vitest';
import { CaptureController } from './capture-controller.js';
import { DEFAULT_RECORDING_OPTIONS } from '@echo/types';

function makeController() {
  const onStateChange = vi.fn();
  const onError = vi.fn();
  const ctrl = new CaptureController(DEFAULT_RECORDING_OPTIONS, { onStateChange, onError });
  return { ctrl, onStateChange, onError };
}

describe('CaptureController', () => {
  it('starts idle', () => {
    const { ctrl } = makeController();
    expect(ctrl.currentState).toBe('idle');
  });

  it('transitions idle → recording on start()', () => {
    const { ctrl, onStateChange } = makeController();
    ctrl.start();
    expect(ctrl.currentState).toBe('recording');
    expect(onStateChange).toHaveBeenCalledWith('recording');
  });

  it('transitions recording → paused on pause()', () => {
    const { ctrl } = makeController();
    ctrl.start();
    ctrl.pause();
    expect(ctrl.currentState).toBe('paused');
  });

  it('transitions paused → recording on resume()', () => {
    const { ctrl } = makeController();
    ctrl.start();
    ctrl.pause();
    ctrl.resume();
    expect(ctrl.currentState).toBe('recording');
  });

  it('transitions to stopped on stop()', () => {
    const { ctrl } = makeController();
    ctrl.start();
    ctrl.stop();
    expect(ctrl.currentState).toBe('stopped');
  });

  it('throws when starting from non-idle state', () => {
    const { ctrl } = makeController();
    ctrl.start();
    expect(() => ctrl.start()).toThrow();
  });

  it('throws when pausing from idle', () => {
    const { ctrl } = makeController();
    expect(() => ctrl.pause()).toThrow();
  });

  it('elapsed time is non-negative', () => {
    const { ctrl } = makeController();
    ctrl.start();
    expect(ctrl.elapsedMs).toBeGreaterThanOrEqual(0);
  });

  it('elapsed time is 0 when idle', () => {
    const { ctrl } = makeController();
    expect(ctrl.elapsedMs).toBe(0);
  });
});
