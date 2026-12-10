import { TotsFilterValueHelper } from './tots-filter-value.helper';

class FakeMoment {
  constructor(public readonly timestamp: number) {}

  clone(): FakeMoment {
    return new FakeMoment(this.timestamp);
  }
}

describe('TotsFilterValueHelper', () => {
  describe('hasValue', () => {
    it('is false for missing values', () => {
      expect(TotsFilterValueHelper.hasValue(undefined)).toBeFalse();
      expect(TotsFilterValueHelper.hasValue(null)).toBeFalse();
      expect(TotsFilterValueHelper.hasValue(Number.NaN)).toBeFalse();
    });

    it('is false for blank text and true for text', () => {
      expect(TotsFilterValueHelper.hasValue('')).toBeFalse();
      expect(TotsFilterValueHelper.hasValue('   ')).toBeFalse();
      expect(TotsFilterValueHelper.hasValue('abc')).toBeTrue();
    });

    it('is true for numbers and booleans, including zero and false', () => {
      expect(TotsFilterValueHelper.hasValue(0)).toBeTrue();
      expect(TotsFilterValueHelper.hasValue(15)).toBeTrue();
      expect(TotsFilterValueHelper.hasValue(false)).toBeTrue();
    });

    it('is false for an empty selection and true for a selection', () => {
      expect(TotsFilterValueHelper.hasValue([])).toBeFalse();
      expect(TotsFilterValueHelper.hasValue([{ id: 1, label: 'Active' }])).toBeTrue();
      expect(TotsFilterValueHelper.hasValue({ id: 0, label: 'Pending' })).toBeTrue();
    });

    it('is false for a range without limits and true with at least one limit', () => {
      expect(TotsFilterValueHelper.hasValue({})).toBeFalse();
      expect(TotsFilterValueHelper.hasValue({ min: null, max: null })).toBeFalse();
      expect(TotsFilterValueHelper.hasValue({ min: '', max: '' })).toBeFalse();
      expect(TotsFilterValueHelper.hasValue({ min: 0, max: null })).toBeTrue();
      expect(TotsFilterValueHelper.hasValue({ min: new FakeMoment(1), max: new FakeMoment(2) })).toBeTrue();
    });

    it('does not follow the objects referenced by a value', () => {
      const node: { id: null; self?: object } = { id: null };
      node.self = node;

      expect(TotsFilterValueHelper.hasValue(node)).toBeTrue();
    });

    it('is true for dates and other class instances', () => {
      expect(TotsFilterValueHelper.hasValue(new Date())).toBeTrue();
      expect(TotsFilterValueHelper.hasValue(new FakeMoment(1))).toBeTrue();
    });
  });

  describe('clone', () => {
    it('returns primitives as they are', () => {
      expect(TotsFilterValueHelper.clone('abc')).toBe('abc');
      expect(TotsFilterValueHelper.clone(15)).toBe(15);
      expect(TotsFilterValueHelper.clone(undefined)).toBeUndefined();
      expect(TotsFilterValueHelper.clone(null)).toBeNull();
    });

    it('copies a selection so that adding options does not change the copy', () => {
      const active = { id: 1, label: 'Active' };
      const selection = [active];

      const copy = TotsFilterValueHelper.clone(selection);
      selection.push({ id: 2, label: 'Suspended' });

      expect(copy).toEqual([active]);
      expect(copy[0]).toBe(active);
    });

    it('copies a range so that changing a limit does not change the copy', () => {
      const range = { min: '10', max: '20' };

      const copy = TotsFilterValueHelper.clone(range);
      range.min = '99';

      expect(copy).toEqual({ min: '10', max: '20' });
    });

    it('copies dates and moment-like limits', () => {
      const date = new Date(2025, 9, 16);
      const range = { min: new FakeMoment(1), max: new FakeMoment(2) };

      const dateCopy = TotsFilterValueHelper.clone(date);
      const rangeCopy = TotsFilterValueHelper.clone(range);

      expect(dateCopy).toEqual(date);
      expect(dateCopy).not.toBe(date);
      expect(rangeCopy.min).toEqual(range.min);
      expect(rangeCopy.min).not.toBe(range.min);
      expect(rangeCopy.min instanceof FakeMoment).toBeTrue();
    });

    it('copies a selected option without copying what it references', () => {
      const account: { id: number; owner: object; self?: object } = { id: 7, owner: { id: 1 } };
      account.self = account;

      const copy = TotsFilterValueHelper.clone(account);

      expect(copy).not.toBe(account);
      expect(copy.id).toBe(7);
      expect(copy.owner).toBe(account.owner);
      expect(copy.self).toBe(account);
    });
  });
});
