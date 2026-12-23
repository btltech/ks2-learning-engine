import { beforeEach, describe, expect, it, vi } from 'vitest';
import { forgetDeviceChild, switchDeviceChild } from './childDeviceData';

const get = (key: string) => localStorage.getItem(key);

describe('rewards on a shared device', () => {
  beforeEach(() => localStorage.clear());

  it('gives each child their own rewards and brings them back later', () => {
    expect(switchDeviceChild('ada')).toBe(false);
    localStorage.setItem('ks2_virtual_pet', 'ada-pet');
    localStorage.setItem('ks2_accessibility_settings', 'large text');

    expect(switchDeviceChild('ben')).toBe(true);
    expect(get('ks2_virtual_pet')).toBeNull();
    expect(get('ks2_accessibility_settings')).toBe('large text');
    localStorage.setItem('ks2_virtual_pet', 'ben-pet');

    expect(switchDeviceChild('ada')).toBe(true);
    expect(get('ks2_virtual_pet')).toBe('ada-pet');
    expect(switchDeviceChild('ada')).toBe(false);
    expect(switchDeviceChild('ben')).toBe(true);
    expect(get('ks2_virtual_pet')).toBe('ben-pet');
  });

  it('keeps rewards from before this change with the first child seen', () => {
    localStorage.setItem('ks2_virtual_pet', 'old-pet');
    expect(switchDeviceChild('ada')).toBe(false);
    expect(get('ks2_virtual_pet')).toBe('old-pet');
    switchDeviceChild('ben');
    expect(get('ks2_virtual_pet')).toBeNull();
  });

  it('loses nothing if the device runs out of space', () => {
    switchDeviceChild('ada');
    localStorage.setItem('ks2_virtual_pet', 'ada-pet');
    const full = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
    expect(switchDeviceChild('ben')).toBe(false);
    full.mockRestore();
    expect(get('ks2_virtual_pet')).toBe('ada-pet');
  });

  it('removes a deleted child from the device and nobody else', () => {
    switchDeviceChild('ada');
    localStorage.setItem('ks2_virtual_pet', 'ada-pet');
    switchDeviceChild('ben');
    localStorage.setItem('ks2_virtual_pet', 'ben-pet');
    forgetDeviceChild('ada');
    expect(JSON.stringify({ ...localStorage })).not.toContain('ada-pet');
    expect(get('ks2_virtual_pet')).toBe('ben-pet');
    forgetDeviceChild('ben');
    expect(get('ks2_virtual_pet')).toBeNull();
  });
});
