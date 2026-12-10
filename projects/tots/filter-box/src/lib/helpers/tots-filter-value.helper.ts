interface Cloneable {
  clone(): unknown;
}

type PlainObject = Record<string, unknown>;

export class TotsFilterValueHelper {

  /**
   * Indicates if a filter value holds something the user actually selected.
   * Blank text, empty selections and ranges without limits count as no value.
   */
  static hasValue(value: unknown): boolean {
    if (value === undefined || value === null) {
      return false;
    }
    if (typeof value === 'string') {
      return value.trim().length > 0;
    }
    if (typeof value === 'number') {
      return !Number.isNaN(value);
    }
    if (Array.isArray(value)) {
      return value.length > 0;
    }
    if (TotsFilterValueHelper.isPlainObject(value)) {
      // Only the first level is inspected: a nested object is taken as a value
      return Object.values(value).some(inner => TotsFilterValueHelper.isPlainObject(inner) || TotsFilterValueHelper.hasValue(inner));
    }

    return true;
  }

  /**
   * Copies a filter value so the copy is not affected by later edits in the filter component.
   * Only the container and its dates are copied: a list keeps its options and
   * an object keeps its nested objects by reference.
   */
  static clone<T>(value: T): T {
    if (Array.isArray(value)) {
      return [...value] as T;
    }
    if (TotsFilterValueHelper.isPlainObject(value)) {
      const entries = Object.entries(value).map(([key, inner]) => [key, TotsFilterValueHelper.cloneDate(inner)]);
      return Object.fromEntries(entries) as T;
    }

    return TotsFilterValueHelper.cloneDate(value);
  }

  private static cloneDate<T>(value: T): T {
    if (value instanceof Date) {
      return new Date(value.getTime()) as T;
    }
    if (TotsFilterValueHelper.isCloneable(value)) {
      return value.clone() as T;
    }

    return value;
  }

  private static isPlainObject(value: unknown): value is PlainObject {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const prototype = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
  }

  /** Moment and similar date libraries expose their own `clone()` */
  private static isCloneable(value: unknown): value is Cloneable {
    return typeof value === 'object' && value !== null && typeof (value as Partial<Cloneable>).clone === 'function';
  }
}
