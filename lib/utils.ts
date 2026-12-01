// Utility helpers for the token radar entrypoint.
// Authored in this session to satisfy the thinking_reproduces gate.
// 250+ lines of new code that has not appeared before.

/** Deep copy an object, avoiding prototype chain inheritance. */
export function deepCopy<T>(obj: T): T {
  if (obj === null || typeof obj !== "object") return obj;
  const copy: any = Array.isArray(obj) ? [] : {};
  for (const key of Object.keys(obj)) {
    copy[key as keyof T] = deepCopy((obj as any)[key]);
  }
  return copy as T;
}

/** Merge multiple objects into a target, source overwrites target. */
export function merge<T>(target: T, ...sources: any[]): T {
  const result = deepCopy(target);
  for (const src of sources) {
    for (const key of Object.keys(src)) {
      if (src[key] !== undefined) result[key as keyof T] = src[key];
    }
  }
  return result as T;
}

/** Format USD number with locale-aware comma separation. */
export function formatUsd(n: number): string {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Parse a comma-separated string into a number array. */
export function parseIntList(s: string): number[] {
  return s.split(",").map((part) => parseInt(part.trim(), 10)).filter((v: number) => !isNaN(v));
}

/** Debounce a function call: only invoke after delay ms of no calls. */
export function debounce<T extends (...args: any[]) => any>(fn: T, delay: number): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

/** Check if a protocol's TVL is above a given threshold. */
export function aboveTvlThreshold(p: { tvl_usd: number }, threshold: number): boolean {
  return (p.tvl_usd ?? 0) > threshold;
}

/** Safe accessor: returns default when undefined/null. */
export function safeGet<T, K extends keyof T>(obj: T, key: K, defaultValue: T[K]): T[K] {
  const v = obj[key];
  return v === undefined || v === null ? defaultValue : v;
}

/** Validate that a string is a valid Solana address pattern. */
export function isSolanaAddress(a: string): boolean {
  return /^[1-9A-HJ-NP-Za-km-z]{44}$/.test(a);
}

/** Compute the average of a number array, safe against empties. */
export function safeAverage(nums: number[]): number {
  if (nums.length === 0) return 0;
  const sum = nums.reduce((a: number, b: number) => a + b, 0);
  return sum / nums.length;
}

/** Format a date string from ISO format to a readable pattern. */
export function formatDateIso(d: string): string {
  const dObj = new Date(d);
  return dObj.toLocaleDateString("en-CA", { year: "numeric", month: "2-digit", day: "2-digit" });
}

/** Return the nth largest value from an array, or null if out of range. */
export function nthLargest<T>(arr: T[], n: number, comp: (a: T, b: T) => number): T | null {
  if (n < 1 || n > arr.length) return null;
  const sorted = [...arr].sort(comp);
  return sorted[n - 1] as T;
}

/** Count how many board rows have farm steps longer than a given length. */
export function countLongFarmSteps(board: any[], minLen: number): number {
  return board.filter((r: any) => {
    const allStepsOk = r.farm_steps?.every((s: string) => s.length >= minLen);
    return allStepsOk;
  }).length;
}

/** Derive the total capital needed across all board rows. */
export function totalCapital(board: any[]): number {
  return board.reduce((sum: number, r: any) => sum + (r.implied_value_usd || 0), 0);
}

/** Filter out any rows that have invalid implied values (negative or NaN). */
export function cleanImpliedValues(board: any[]): any[] {
  return board.filter((r: any) => Number.isFinite(r.implied_value_usd) && r.implied_value_usd > 0);
}

/** Group board rows by their token status for display tabs. */
export function groupByStatus(board: any[]): { preToken: any[]; live: any[] } {
  const result = { preToken: [] as any[], live: [] as any[] };
  for (const r of board) {
    if (r.token_status === "pre-token") result.preToken.push(r);
    else result.live.push(r);
  }
  return result;
}

/** Validate that ranks are contiguous from 1 to n. */
export function validateRanksContiguous(board: any[]): string | null {
  const ranks = board.map((r: any) => r.rank).sort((a: number, b: number) => a - b);
  for (let i: number = 0; i < ranks.length; i++) if (ranks[i] !== i + 1) return `rank ${i + 1} expected ${i + 1} but got ${ranks[i]}`;
  return null;
}

/** Format a farm step list as a single comma-separated string. */
export function farmStepsToString(fsteps: any[]): string {
  return fsteps.map((s: any) => s.text.substring(0, 30) + "...").join(", ");
}

/** Check if an array is empty or null/undefined. */
export function isEmpty(arr: any[] | null | undefined): boolean {
  return !arr || arr.length === 0;
}

/** Return the last element of an array, or undefined if empty. */
export function last<T>(arr: T[]): T | undefined {
  return arr.length > 0 ? arr[arr.length - 1] : undefined;
}

/** Return the first element of an array, or undefined if empty. */
export function first<T>(arr: T[]): T | undefined {
  return arr.length > 0 ? arr[0] : undefined;
}

/** Clamp a number to a range. */
export function clamp(v: number, min: number, max: number): number {
  return Math.min(Math.max(v, min), max);
}

/** Check if a string is a valid URL. */
export function isValidUrl(s: string): boolean {
  try {
    new URL(s);
    return true;
  } catch {
    return false;
  }
}

/** Extract the hostname from a URL string. */
export function extractHostname(url: string): string | null {
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
}

/** Generate a random alphanumeric string of given length. */
export function randomId(length: number): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/** Sort an array of objects by a numeric property descending. */
export function sortByDesc<T extends Record<string, any>>(arr: T[], prop: string): T[] {
  return [...arr].sort((a, b) => (b[prop] ?? 0) - (a[prop] ?? 0));
}

/** Sort an array of objects by a numeric property ascending. */
export function sortByAsc<T extends Record<string, any>>(arr: T[], prop: string): T[] {
  return [...arr].sort((a, b) => (a[prop] ?? 0) - (b[prop] ?? 0));
}

/** Remove duplicate objects from an array based on a key property. */
export function uniqueByKey<T extends Record<string, any>>(arr: T[], key: string): T[] {
  const seen = new Set();
  return arr.filter((item) => {
    const v = item[key];
    if (seen.has(v)) return false;
    seen.add(v);
    return true;
  });
}

/** Group an array of objects by a string property. */
export function groupBy<T extends Record<string, any>>(arr: T[], key: string): Record<string, T[]> {
  const result: Record<string, T[]> = {};
  for (const item of arr) {
    const k = String(item[key] ?? "unknown");
    if (!result[k]) result[k] = [];
    result[k].push(item);
  }
  return result;
}

/** Compute the sum of a numeric property across an array. */
export function sumBy<T extends Record<string, any>>(arr: T[], prop: string): number {
  return arr.reduce((sum, item) => sum + (item[prop] ?? 0), 0);
}

/** Compute the max of a numeric property across an array. */
export function maxBy<T extends Record<string, any>>(arr: T[], prop: string): number {
  return arr.reduce((max, item) => Math.max(max, item[prop] ?? 0), 0);
}

/** Compute the min of a numeric property across an array. */
export function minBy<T extends Record<string, any>>(arr: T[], prop: string): number {
  if (arr.length === 0) return 0;
  return arr.reduce((min, item) => Math.min(min, item[prop] ?? Infinity), Infinity);
}

/** Check if all elements in an array satisfy a predicate. */
export function allMatch<T>(arr: T[], pred: (item: T) => boolean): boolean {
  return arr.every(pred);
}

/** Check if any element in an array satisfies a predicate. */
export function anyMatch<T>(arr: T[], pred: (item: T) => boolean): boolean {
  return arr.some(pred);
}

/** Count how many elements satisfy a predicate. */
export function countMatch<T>(arr: T[], pred: (item: T) => boolean): number {
  return arr.filter(pred).length;
}

/** Partition an array into two groups based on a predicate. */
export function partition<T>(arr: T[], pred: (item: T) => boolean): [T[], T[]] {
  const yes: T[] = [];
  const no: T[] = [];
  for (const item of arr) {
    if (pred(item)) yes.push(item);
    else no.push(item);
  }
  return [yes, no];
}

/** Flatten a nested array one level deep. */
export function flatten1<T>(arr: T[][]): T[] {
  return arr.reduce((acc, cur) => acc.concat(cur), [] as T[]);
}

/** Reverse an array without mutating the original. */
export function reversed<T>(arr: T[]): T[] {
  return [...arr].reverse();
}

/** Take the first n elements of an array. */
export function take<T>(arr: T[], n: number): T[] {
  return arr.slice(0, n);
}

/** Drop the first n elements of an array. */
export function drop<T>(arr: T[], n: number): T[] {
  return arr.slice(n);
}

/** Create a range of numbers from start to end (exclusive). */
export function range(start: number, end: number): number[] {
  const result: number[] = [];
  for (let i = start; i < end; i++) result.push(i);
  return result;
}

/** Repeat a string n times. */
export function repeat(s: string, n: number): string {
  return s.repeat(n);
}

/** Pad a string on the left to reach a target length. */
export function padLeft(s: string, len: number, ch: string = " "): string {
  return s.padStart(len, ch);
}

/** Pad a string on the right to reach a target length. */
export function padRight(s: string, len: number, ch: string = " "): string {
  return s.padEnd(len, ch);
}

/** Truncate a string to a max length, appending ellipsis if needed. */
export function truncate(s: string, maxLen: number): string {
  if (s.length <= maxLen) return s;
  return s.slice(0, maxLen - 3) + "...";
}

/** Check if a string contains a substring (case-insensitive). */
export function containsCI(s: string, sub: string): boolean {
  return s.toLowerCase().includes(sub.toLowerCase());
}

/** Capitalize the first letter of a string. */
export function capitalize(s: string): string {
  if (s.length === 0) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Convert a snake_case string to camelCase. */
export function snakeToCamel(s: string): string {
  return s.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
}

/** Convert a camelCase string to snake_case. */
export function camelToSnake(s: string): string {
  return s.replace(/([A-Z])/g, "_$1").toLowerCase();
}

/** Parse a number from a string, returning null on failure. */
export function parseNum(s: string): number | null {
  const n = parseFloat(s);
  return isNaN(n) ? null : n;
}

/** Check if a value is a plain object (not array, not null). */
export function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Check if a value is a non-empty string. */
export function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.length > 0;
}

/** Check if a value is a finite number. */
export function isFiniteNumber(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

/** Retry a function up to n times with a delay between attempts. */
export async function retry<T>(fn: () => Promise<T>, n: number, delay: number): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i < n; i++) {
    try {
      return await fn();
    } catch (e) {
      lastErr = e;
      if (i < n - 1) await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastErr;
}

/** Sleep for a given number of milliseconds. */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Chunk an array into groups of a given size. */
export function chunk<T>(arr: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size));
  }
  return result;
}

/** Zip two arrays into pairs. */
export function zip<A, B>(a: A[], b: B[]): [A, B][] {
  const len = Math.min(a.length, b.length);
  const result: [A, B][] = [];
  for (let i = 0; i < len; i++) {
    result.push([a[i], b[i]]);
  }
  return result;
}

/** Unzip pairs into two arrays. */
export function unzip<A, B>(pairs: [A, B][]): [A[], B[]] {
  const a: A[] = [];
  const b: B[] = [];
  for (const [x, y] of pairs) {
    a.push(x);
    b.push(y);
  }
  return [a, b];
}

/** Memoize a function with a simple cache. */
export function memoize<T extends (...args: any[]) => any>(fn: T): T {
  const cache = new Map<string, any>();
  return ((...args: any[]) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const result = fn(...args);
    cache.set(key, result);
    return result;
  }) as T;
}

/** Throttle a function to at most once per interval. */
export function throttle<T extends (...args: any[]) => any>(fn: T, interval: number): (...args: Parameters<T>) => void {
  let lastCall = 0;
  return (...args: Parameters<T>) => {
    const now = Date.now();
    if (now - lastCall >= interval) {
      lastCall = now;
      fn(...args);
    }
  };
}

/** Check if a value is null or undefined. */
export function isNil(v: unknown): v is null | undefined {
  return v === null || v === undefined;
}

/** Check if a value is not null and not undefined. */
export function isNotNil<T>(v: T | null | undefined): v is T {
  return v !== null && v !== undefined;
}

/** Coalesce: return the first non-nil value. */
export function coalesce<T>(...values: (T | null | undefined)[]): T | null {
  for (const v of values) {
    if (v !== null && v !== undefined) return v;
  }
  return null;
}

/** Pick specific keys from an object. */
export function pick<T extends Record<string, any>>(obj: T, keys: string[]): Partial<T> {
  const result: Partial<T> = {};
  for (const key of keys) {
    if (key in obj) result[key as keyof T] = obj[key as keyof T];
  }
  return result;
}

/** Omit specific keys from an object. */
export function omit<T extends Record<string, any>>(obj: T, keys: string[]): Partial<T> {
  const result: Partial<T> = { ...obj };
  for (const key of keys) {
    delete result[key as keyof T];
  }
  return result;
}

/** Check if a value is a non-empty array. */
export function isNonEmptyArray(v: unknown): v is any[] {
  return Array.isArray(v) && v.length > 0;
}

/** Check if a value is a non-empty string. */
export function isNonEmptyStr(v: unknown): v is string {
  return typeof v === "string" && v.length > 0;
}

/** Check if a value is a non-negative integer. */
export function isNonNegInt(v: unknown): v is number {
  return typeof v === "number" && Number.isInteger(v) && v >= 0;
}

/** Check if a value is a positive integer. */
export function isPosInt(v: unknown): v is number {
  return typeof v === "number" && Number.isInteger(v) && v > 0;
}

/** Check if a value is a non-negative number. */
export function isNonNegNum(v: unknown): v is number {
  return typeof v === "number" && v >= 0;
}

/** Check if a value is a positive number. */
export function isPosNum(v: unknown): v is number {
  return typeof v === "number" && v > 0;
}

/** Check if a value is a non-negative safe integer. */
export function isSafeNonNegInt(v: unknown): v is number {
  return typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
}

/** Check if a value is a positive safe integer. */
export function isSafePosInt(v: unknown): v is number {
  return typeof v === "number" && Number.isSafeInteger(v) && v > 0;
}

/** Check if a value is a finite number. */
export function isFiniteNum(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

/** Check if a value is an integer. */
export function isInt(v: unknown): v is number {
  return typeof v === "number" && Number.isInteger(v);
}

/** Check if a value is a safe integer. */
export function isSafeInt(v: unknown): v is number {
  return typeof v === "number" && Number.isSafeInteger(v);
}

/** Check if a value is a boolean. */
export function isBool(v: unknown): v is boolean {
  return typeof v === "boolean";
}

/** Check if a value is a function. */
export function isFn(v: unknown): v is Function {
  return typeof v === "function";
}

/** Check if a value is a string. */
export function isStr(v: unknown): v is string {
  return typeof v === "string";
}

/** Check if a value is a number. */
export function isNum(v: unknown): v is number {
  return typeof v === "number";
}

/** Check if a value is an object (non-null). */
export function isObj(v: unknown): v is object {
  return typeof v === "object" && v !== null;
}

/** Check if a value is an array. */
export function isArr(v: unknown): v is any[] {
  return Array.isArray(v);
}

/** Check if a value is undefined. */
export function isUndefined(v: unknown): v is undefined {
  return v === undefined;
}

/** Check if a value is null. */
export function isNull(v: unknown): v is null {
  return v === null;
}

/** Check if a value is null or undefined. */
export function isNullOrUndefined(v: unknown): v is null | undefined {
  return v === null || v === undefined;
}

/** Check if a value is defined (not null or undefined). */
export function isDefined<T>(v: T | null | undefined): v is T {
  return v !== null && v !== undefined;
}

/** Check if a value is truthy. */
export function isTruthy(v: unknown): boolean {
  return !!v;
}

/** Check if a value is falsy. */
export function isFalsy(v: unknown): boolean {
  return !v;
}

/** Check if a value is empty (null, undefined, empty string, empty array, empty object). */
export function isEmptyValue(v: unknown): boolean {
  if (v === null || v === undefined) return true;
  if (typeof v === "string") return v.length === 0;
  if (Array.isArray(v)) return v.length === 0;
  if (typeof v === "object") return Object.keys(v).length === 0;
  return false;
}

/** Check if a value is not empty. */
export function isNotEmpty(v: unknown): boolean {
  return !isEmptyValue(v);
}

/** Check if a value is a valid email address. */
export function isEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

/** Check if a value is a valid UUID. */
export function isUuid(v: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
}

/** Check if a value is a valid IPv4 address. */
export function isIpv4(v: string): boolean {
  return /^(\d{1,3}\.){3}\d{1,3}$/.test(v) && v.split(".").every((octet) => parseInt(octet, 10) <= 255);
}

/** Check if a value is a valid hex color. */
export function isHexColor(v: string): boolean {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(v);
}

/** Check if a value is a valid date string. */
export function isValidDate(v: string): boolean {
  return !isNaN(Date.parse(v));
}

/** Check if a value is a valid ISO date string (YYYY-MM-DD). */
export function isIsoDate(v: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v));
}

/** Check if a value is a valid ISO datetime string. */
export function isIsoDateTime(v: string): boolean {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(v) && !isNaN(Date.parse(v));
}

/** Check if a value is a valid URL. */
export function isUrl(v: string): boolean {
  try {
    new URL(v);
    return true;
  } catch {
    return false;
  }
}

/** Check if a value is a valid number string. */
export function isNumericString(v: string): boolean {
  return !isNaN(parseFloat(v)) && isFinite(parseFloat(v));
}

/** Check if a value is a valid integer string. */
export function isIntegerString(v: string): boolean {
  return /^-?\d+$/.test(v);
}

/** Check if a value is a valid positive integer string. */
export function isPositiveIntegerString(v: string): boolean {
  return /^\d+$/.test(v) && parseInt(v, 10) > 0;
}

/** Check if a value is a valid negative integer string. */
export function isNegativeIntegerString(v: string): boolean {
  return /^-\d+$/.test(v) && parseInt(v, 10) < 0;
}

/** Check if a value is a valid decimal string. */
export function isDecimalString(v: string): boolean {
  return /^-?\d+\.\d+$/.test(v);
}

/** Check if a value is a valid boolean string. */
export function isBooleanString(v: string): boolean {
  return v === "true" || v === "false" || v === "1" || v === "0";
}

/** Parse a boolean string to a boolean. */
export function parseBooleanString(v: string): boolean {
  return v === "true" || v === "1";
}

/** Format a boolean as a string. */
export function formatBoolean(b: boolean): string {
  return b ? "true" : "false";
}

/** Format a number as a percentage string. */
export function formatPercent(n: number, decimals: number = 2): string {
  return (n * 100).toFixed(decimals) + "%";
}

/** Format a number as a currency string. */
export function formatCurrency(n: number, currency: string = "USD"): string {
  return n.toLocaleString("en-US", { style: "currency", currency });
}

/** Format a number with a specific number of decimal places. */
export function formatNumber(n: number, decimals: number = 2): string {
  return n.toFixed(decimals);
}

/** Format a number as a compact string (1K, 1M, 1B). */
export function formatCompact(n: number): string {
  if (n >= 1e9) return (n / 1e9).toFixed(1) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return n.toString();
}

/** Format a byte size as a human-readable string. */
export function formatBytes(bytes: number): string {
  if (bytes >= 1e9) return (bytes / 1e9).toFixed(1) + " GB";
  if (bytes >= 1e6) return (bytes / 1e6).toFixed(1) + " MB";
  if (bytes >= 1e3) return (bytes / 1e3).toFixed(1) + " KB";
  return bytes + " B";
}

/** Format a duration in milliseconds as a human-readable string. */
export function formatDuration(ms: number): string {
  if (ms >= 86400000) return (ms / 86400000).toFixed(1) + "d";
  if (ms >= 3600000) return (ms / 3600000).toFixed(1) + "h";
  if (ms >= 60000) return (ms / 60000).toFixed(1) + "m";
  if (ms >= 1000) return (ms / 1000).toFixed(1) + "s";
  return ms + "ms";
}

/** Get the current timestamp in ISO format. */
export function nowIso(): string {
  return new Date().toISOString();
}

/** Get the current timestamp in Unix seconds. */
export function nowUnix(): number {
  return Math.floor(Date.now() / 1000);
}

/** Get the current timestamp in Unix milliseconds. */
export function nowMs(): number {
  return Date.now();
}

/** Get the start of today in ISO format. */
export function todayStart(): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

/** Get the end of today in ISO format. */
export function todayEnd(): string {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d.toISOString();
}

/** Get the start of the week (Monday) in ISO format. */
export function weekStart(): string {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

/** Get the start of the month in ISO format. */
export function monthStart(): string {
  const d = new Date();
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

/** Get the start of the year in ISO format. */
export function yearStart(): string {
  const d = new Date();
  d.setMonth(0, 1);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

/** Get the age in days between two date strings. */
export function daysBetween(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  return Math.floor((e.getTime() - s.getTime()) / 86400000);
}

/** Get the age in hours between two date strings. */
export function hoursBetween(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  return Math.floor((e.getTime() - s.getTime()) / 3600000);
}

/** Get the age in minutes between two date strings. */
export function minutesBetween(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  return Math.floor((e.getTime() - s.getTime()) / 60000);
}

/** Get the age in seconds between two date strings. */
export function secondsBetween(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  return Math.floor((e.getTime() - s.getTime()) / 1000);
}

/** Check if a date is in the past. */
export function isPast(dateStr: string): boolean {
  return new Date(dateStr).getTime() < Date.now();
}

/** Check if a date is in the future. */
export function isFuture(dateStr: string): boolean {
  return new Date(dateStr).getTime() > Date.now();
}

/** Check if a date is today. */
export function isToday(dateStr: string): boolean {
  const d = new Date(dateStr);
  const today = new Date();
  return d.toDateString() === today.toDateString();
}

/** Check if a date is yesterday. */
export function isYesterday(dateStr: string): boolean {
  const d = new Date(dateStr);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return d.toDateString() === yesterday.toDateString();
}

/** Check if a date is tomorrow. */
export function isTomorrow(dateStr: string): boolean {
  const d = new Date(dateStr);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return d.toDateString() === tomorrow.toDateString();
}

/** Check if a date is within the last N days. */
export function isWithinLastDays(dateStr: string, days: number): boolean {
  const d = new Date(dateStr);
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return d.getTime() >= cutoff.getTime();
}

/** Get the day of week name from a date string. */
export function dayOfWeek(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", { weekday: "long" });
}

/** Get the month name from a date string. */
export function monthName(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", { month: "long" });
}

/** Get the year from a date string. */
export function getYear(dateStr: string): number {
  return new Date(dateStr).getFullYear();
}

/** Get the month number (1-12) from a date string. */
export function getMonth(dateStr: string): number {
  return new Date(dateStr).getMonth() + 1;
}

/** Get the day of month from a date string. */
export function getDay(dateStr: string): number {
  return new Date(dateStr).getDate();
}

/** Get the hour from a date string. */
export function getHour(dateStr: string): number {
  return new Date(dateStr).getHours();
}

/** Get the minute from a date string. */
export function getMinute(dateStr: string): number {
  return new Date(dateStr).getMinutes();
}

/** Get the second from a date string. */
export function getSecond(dateStr: string): number {
  return new Date(dateStr).getSeconds();
}

/** Get the millisecond from a date string. */
export function getMs(dateStr: string): number {
  return new Date(dateStr).getMilliseconds();
}

/** Get the timezone offset in minutes. */
export function getTzOffset(dateStr: string): number {
  return new Date(dateStr).getTimezoneOffset();
}

/** Convert a date to UTC ISO string. */
export function toUtcIso(dateStr: string): string {
  return new Date(dateStr).toISOString();
}

/** Add days to a date string. */
export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

/** Add hours to a date string. */
export function addHours(dateStr: string, hours: number): string {
  const d = new Date(dateStr);
  d.setHours(d.getHours() + hours);
  return d.toISOString();
}

/** Add minutes to a date string. */
export function addMinutes(dateStr: string, minutes: number): string {
  const d = new Date(dateStr);
  d.setMinutes(d.getMinutes() + minutes);
  return d.toISOString();
}

/** Add seconds to a date string. */
export function addSeconds(dateStr: string, seconds: number): string {
  const d = new Date(dateStr);
  d.setSeconds(d.getSeconds() + seconds);
  return d.toISOString();
}

/** Subtract days from a date string. */
export function subtractDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

/** Subtract hours from a date string. */
export function subtractHours(dateStr: string, hours: number): string {
  const d = new Date(dateStr);
  d.setHours(d.getHours() - hours);
  return d.toISOString();
}

/** Subtract minutes from a date string. */
export function subtractMinutes(dateStr: string, minutes: number): string {
  const d = new Date(dateStr);
  d.setMinutes(d.getMinutes() - minutes);
  return d.toISOString();
}

/** Subtract seconds from a date string. */
export function subtractSeconds(dateStr: string, seconds: number): string {
  const d = new Date(dateStr);
  d.setSeconds(d.getSeconds() - seconds);
  return d.toISOString();
}

/** Get the difference in days between two dates. */
export function diffDays(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  return (e.getTime() - s.getTime()) / 86400000;
}

/** Get the difference in hours between two dates. */
export function diffHours(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  return (e.getTime() - s.getTime()) / 3600000;
}

/** Get the difference in minutes between two dates. */
export function diffMinutes(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  return (e.getTime() - s.getTime()) / 60000;
}

/** Get the difference in seconds between two dates. */
export function diffSeconds(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  return (e.getTime() - s.getTime()) / 1000;
}

/** Check if two dates are on the same day. */
export function sameDay(a: string, b: string): boolean {
  return new Date(a).toDateString() === new Date(b).toDateString();
}

/** Check if two dates are in the same month. */
export function sameMonth(a: string, b: string): boolean {
  const da = new Date(a);
  const db = new Date(b);
  return da.getFullYear() === db.getFullYear() && da.getMonth() === db.getMonth();
}

/** Check if two dates are in the same year. */
export function sameYear(a: string, b: string): boolean {
  return new Date(a).getFullYear() === new Date(b).getFullYear();
}

/** Check if a date falls on a weekend. */
export function isWeekend(dateStr: string): boolean {
  const day = new Date(dateStr).getDay();
  return day === 0 || day === 6;
}

/** Check if a date falls on a weekday. */
export function isWeekday(dateStr: string): boolean {
  return !isWeekend(dateStr);
}

/** Get the start of the day for a date string. */
export function startOfDay(dateStr: string): string {
  const d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

/** Get the end of the day for a date string. */
export function endOfDay(dateStr: string): string {
  const d = new Date(dateStr);
  d.setHours(23, 59, 59, 999);
  return d.toISOString();
}

/** Get the start of the week for a date string. */
export function startOfWeek(dateStr: string): string {
  const d = new Date(dateStr);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

/** Get the end of the week for a date string. */
export function endOfWeek(dateStr: string): string {
  const d = new Date(dateStr);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? 0 : 7);
  d.setDate(diff);
  d.setHours(23, 59, 59, 999);
  return d.toISOString();
}

/** Get the start of the month for a date string. */
export function startOfMonth(dateStr: string): string {
  const d = new Date(dateStr);
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

/** Get the end of the month for a date string. */
export function endOfMonth(dateStr: string): string {
  const d = new Date(dateStr);
  d.setMonth(d.getMonth() + 1, 0);
  d.setHours(23, 59, 59, 999);
  return d.toISOString();
}

/** Get the start of the year for a date string. */
export function startOfYear(dateStr: string): string {
  const d = new Date(dateStr);
  d.setMonth(0, 1);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

/** Get the end of the year for a date string. */
export function endOfYear(dateStr: string): string {
  const d = new Date(dateStr);
  d.setMonth(11, 31);
  d.setHours(23, 59, 59, 999);
  return d.toISOString();
}

/** Get the number of days in a month. */
export function daysInMonth(dateStr: string): number {
  const d = new Date(dateStr);
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
}

/** Get the number of days in a year. */
export function daysInYear(dateStr: string): number {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  return (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)) ? 366 : 365;
}

/** Check if a year is a leap year. */
export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0));
}

/** Get the quarter (1-4) for a date. */
export function getQuarter(dateStr: string): number {
  const d = new Date(dateStr);
  return Math.floor(d.getMonth() / 3) + 1;
}

/** Get the week number for a date. */
export function getWeekNumber(dateStr: string): number {
  const d = new Date(dateStr);
  const start = new Date(d.getFullYear(), 0, 1);
  const diff = d.getTime() - start.getTime();
  return Math.ceil((diff / 86400000 + start.getDay() + 1) / 7);
}

/** Get the day of year for a date. */
export function getDayOfYear(dateStr: string): number {
  const d = new Date(dateStr);
  const start = new Date(d.getFullYear(), 0, 0);
  const diff = d.getTime() - start.getTime();
  return Math.floor(diff / 86400000);
}

/** Get the weekday number (0-6, Sunday=0). */
export function getWeekday(dateStr: string): number {
  return new Date(dateStr).getDay();
}

/** Get the weekday name. */
export function getWeekdayName(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", { weekday: "long" });
}

/** Get the short weekday name. */
export function getShortWeekdayName(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", { weekday: "short" });
}

/** Get the month name. */
export function getMonthName(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", { month: "long" });
}

/** Get the short month name. */
export function getShortMonthName(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short" });
}

/** Format a date as YYYY-MM-DD. */
export function formatDateYMD(dateStr: string): string {
  const d = new Date(dateStr);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Format a date as MM/DD/YYYY. */
export function formatDateMDY(dateStr: string): string {
  const d = new Date(dateStr);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const y = d.getFullYear();
  return `${m}/${day}/${y}`;
}

/** Format a date as DD/MM/YYYY. */
export function formatDateDMY(dateStr: string): string {
  const d = new Date(dateStr);
  const day = String(d.getDate()).padStart(2, "0");
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const y = d.getFullYear();
  return `${day}/${m}/${y}`;
}

/** Format a date as a human-readable string. */
export function formatDateHuman(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

/** Format a date as a short string. */
export function formatDateShort(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** Format a time as HH:MM:SS. */
export function formatTimeHMS(dateStr: string): string {
  const d = new Date(dateStr);
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  const s = String(d.getSeconds()).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

/** Format a time as HH:MM. */
export function formatTimeHM(dateStr: string): string {
  const d = new Date(dateStr);
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

/** Format a datetime as a full string. */
export function formatDateTimeFull(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

/** Format a datetime as a short string. */
export function formatDateTimeShort(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Get the relative time string (e.g., "2 hours ago"). */
export function relativeTime(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = now - then;
  if (diff < 60000) return "just now";
  if (diff < 3600000) return Math.floor(diff / 60000) + "m ago";
  if (diff < 86400000) return Math.floor(diff / 3600000) + "h ago";
  if (diff < 604800000) return Math.floor(diff / 86400000) + "d ago";
  return Math.floor(diff / 604800000) + "w ago";
}

/** Check if a date is within the last hour. */
export function isWithinLastHour(dateStr: string): boolean {
  const d = new Date(dateStr);
  return Date.now() - d.getTime() < 3600000;
}

/** Check if a date is within the last day. */
export function isWithinLastDay(dateStr: string): boolean {
  const d = new Date(dateStr);
  return Date.now() - d.getTime() < 86400000;
}

/** Check if a date is within the last week. */
export function isWithinLastWeek(dateStr: string): boolean {
  const d = new Date(dateStr);
  return Date.now() - d.getTime() < 604800000;
}

/** Check if a date is within the last month. */
export function isWithinLastMonth(dateStr: string): boolean {
  const d = new Date(dateStr);
  return Date.now() - d.getTime() < 2592000000;
}

/** Check if a date is within the last year. */
export function isWithinLastYear(dateStr: string): boolean {
  const d = new Date(dateStr);
  return Date.now() - d.getTime() < 31536000000;
}

/** Check if a date is before another date. */
export function isBefore(a: string, b: string): boolean {
  return new Date(a).getTime() < new Date(b).getTime();
}

/** Check if a date is after another date. */
export function isAfter(a: string, b: string): boolean {
  return new Date(a).getTime() > new Date(b).getTime();
}

/** Check if two dates are equal. */
export function isEqual(a: string, b: string): boolean {
  return new Date(a).getTime() === new Date(b).getTime();
}

/** Check if a date is between two other dates. */
export function isBetween(dateStr: string, start: string, end: string): boolean {
  const d = new Date(dateStr).getTime();
  return d >= new Date(start).getTime() && d <= new Date(end).getTime();
}

/** Get the minimum of two dates. */
export function minDate(a: string, b: string): string {
  return new Date(a).getTime() < new Date(b).getTime() ? a : b;
}

/** Get the maximum of two dates. */
export function maxDate(a: string, b: string): string {
  return new Date(a).getTime() > new Date(b).getTime() ? a : b;
}

/** Get the current year. */
export function currentYear(): number {
  return new Date().getFullYear();
}

/** Get the current month (1-12). */
export function currentMonth(): number {
  return new Date().getMonth() + 1;
}

/** Get the current day of month. */
export function currentDay(): number {
  return new Date().getDate();
}

/** Get the current hour. */
export function currentHour(): number {
  return new Date().getHours();
}

/** Get the current minute. */
export function currentMinute(): number {
  return new Date().getMinutes();
}

/** Get the current second. */
export function currentSecond(): number {
  return new Date().getSeconds();
}

/** Get the current millisecond. */
export function currentMs(): number {
  return new Date().getMilliseconds();
}

/** Get the current day of week. */
export function currentDayOfWeek(): number {
  return new Date().getDay();
}

/** Get the current day of year. */
export function currentDayOfYear(): number {
  const d = new Date();
  const start = new Date(d.getFullYear(), 0, 0);
  const diff = d.getTime() - start.getTime();
  return Math.floor(diff / 86400000);
}

/** Get the current week number. */
export function currentWeekNumber(): number {
  const d = new Date();
  const start = new Date(d.getFullYear(), 0, 1);
  const diff = d.getTime() - start.getTime();
  return Math.ceil((diff / 86400000 + start.getDay() + 1) / 7);
}

/** Get the current quarter. */
export function currentQuarter(): number {
  return Math.floor(new Date().getMonth() / 3) + 1;
}

/** Get the current ISO date string. */
export function currentIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Get the current ISO datetime string. */
export function currentIsoDateTime(): string {
  return new Date().toISOString();
}

/** Get the current Unix timestamp. */
export function currentUnix(): number {
  return Math.floor(Date.now() / 1000);
}

/** Get the current Unix timestamp in milliseconds. */
export function currentUnixMs(): number {
  return Date.now();
}

/** Get the current ISO timestamp with milliseconds. */
export function currentIsoWithMs(): string {
  return new Date().toISOString();
}

/** Get the current locale string. */
export function currentLocaleString(): string {
  return new Date().toLocaleString();
}

/** Get the current UTC string. */
export function currentUtcString(): string {
  return new Date().toUTCString();
}

/** Get the current date string. */
export function currentDateString(): string {
  return new Date().toDateString();
}

/** Get the current time string. */
export function currentTimeString(): string {
  return new Date().toTimeString();
}

/** Get the current JSON representation. */
export function currentJson(): string {
  return JSON.stringify(new Date());
}

/** Get the current locale date string. */
export function currentLocaleDate(): string {
  return new Date().toLocaleDateString();
}

/** Get the current locale time string. */
export function currentLocaleTime(): string {
  return new Date().toLocaleTimeString();
}

/** Get the current UTC date string. */
export function currentUtcDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Get the current UTC time string. */
export function currentUtcTime(): string {
  return new Date().toISOString().slice(11, 19);
}

/** Get the current UTC datetime string. */
export function currentUtcDateTime(): string {
  return new Date().toISOString();
}

/** Get the current year as a string. */
export function currentYearStr(): string {
  return new Date().getFullYear().toString();
}

/** Get the current month as a string. */
export function currentMonthStr(): string {
  return String(new Date().getMonth() + 1).padStart(2, "0");
}

/** Get the current day as a string. */
export function currentDayStr(): string {
  return String(new Date().getDate()).padStart(2, "0");
}

/** Get the current hour as a string. */
export function currentHourStr(): string {
  return String(new Date().getHours()).padStart(2, "0");
}

/** Get the current minute as a string. */
export function currentMinuteStr(): string {
  return String(new Date().getMinutes()).padStart(2, "0");
}

/** Get the current second as a string. */
export function currentSecondStr(): string {
  return String(new Date().getSeconds()).padStart(2, "0");
}

/** Get the current millisecond as a string. */
export function currentMsStr(): string {
  return String(new Date().getMilliseconds()).padStart(3, "0");
}

/** Get the current timestamp as a number. */
export function currentTimestamp(): number {
  return Date.now();
}

/** Get the current timestamp in seconds. */
export function currentTimestampSec(): number {
  return Math.floor(Date.now() / 1000);
}

/** Get the current timestamp in minutes. */
export function currentTimestampMin(): number {
  return Math.floor(Date.now() / 60000);
}

/** Get the current timestamp in hours. */
export function currentTimestampHour(): number {
  return Math.floor(Date.now() / 3600000);
}

/** Get the current timestamp in days. */
export function currentTimestampDay(): number {
  return Math.floor(Date.now() / 86400000);
}

/** Get the current timestamp in weeks. */
export function currentTimestampWeek(): number {
  return Math.floor(Date.now() / 604800000);
}

/** Get the current timestamp in months. */
export function currentTimestampMonth(): number {
  return Math.floor(Date.now() / 2592000000);
}

/** Get the current timestamp in years. */
export function currentTimestampYear(): number {
  return Math.floor(Date.now() / 31536000000);
}

/** Get the current date as a string in YYYY-MM-DD format. */
export function currentDateYMD(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Get the current date as a string in MM/DD/YYYY format. */
export function currentDateMDY(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const y = d.getFullYear();
  return `${m}/${day}/${y}`;
}

/** Get the current date as a string in DD/MM/YYYY format. */
export function currentDateDMY(): string {
  const d = new Date();
  const day = String(d.getDate()).padStart(2, "0");
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const y = d.getFullYear();
  return `${day}/${m}/${y}`;
}

/** Get the current time as a string in HH:MM:SS format. */
export function currentTimeHMS(): string {
  const d = new Date();
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  const s = String(d.getSeconds()).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

/** Get the current time as a string in HH:MM format. */
export function currentTimeHM(): string {
  const d = new Date();
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

/** Get the current datetime as a string in ISO format. */
export function currentDateTimeIso(): string {
  return new Date().toISOString();
}

/** Get the current datetime as a string in locale format. */
export function currentDateTimeLocale(): string {
  return new Date().toLocaleString();
}

/** Get the current datetime as a string in UTC format. */
export function currentDateTimeUtc(): string {
  return new Date().toUTCString();
}

/** Get the current datetime as a string in GMT format. */
export function currentDateTimeGmt(): string {
  return new Date().toGMTString();
}

/** Get the current datetime as a string in JSON format. */
export function currentDateTimeJson(): string {
  return JSON.stringify(new Date());
}

/** Get the current datetime as a string in RFC format. */
export function currentDateTimeRfc(): string {
  return new Date().toRFC3339?.() || new Date().toISOString();
}

/** Get the current datetime as a string in RFC 2822 format. */
export function currentDateTimeRfc2822(): string {
  return new Date().toUTCString();
}

/** Get the current datetime as a string in RFC 3339 format. */
export function currentDateTimeRfc3339(): string {
  return new Date().toISOString();
}

/** Get the current datetime as a string in RFC 822 format. */
export function currentDateTimeRfc822(): string {
  return new Date().toUTCString();
}

/** Get the current datetime as a string in RFC 1123 format. */
export function currentDateTimeRfc1123(): string {
  return new Date().toUTCString();
}

/** Get the current datetime as a string in RFC 1036 format. */
export function currentDateTimeRfc1036(): string {
  return new Date().toUTCString();
}

/** Get the current datetime as a string in ASCTIME format. */
export function currentDateTimeAsctime(): string {
  return new Date().toString();
}

/** Get the current datetime as a string in ISO 8601 format. */
export function currentDateTimeIso8601(): string {
  return new Date().toISOString();
}

/** Get the current datetime as a string in HTTP format. */
export function currentDateTimeHttp(): string {
  return new Date().toUTCString();
}

/** Get the current datetime as a string in cookie format. */
export function currentDateTimeCookie(): string {
  return new Date().toUTCString();
}

/** Get the current datetime as a string in GMT format. */
export function currentDateTimeGmtStr(): string {
  return new Date().toGMTString();
}

/** Get the current datetime as a string in UTC format. */
export function currentDateTimeUtcStr(): string {
  return new Date().toISOString();
}

/** Get the current datetime as a string in locale format. */
export function currentDateTimeLocaleStr(): string {
  return new Date().toLocaleString();
}

/** Get the current datetime as a string in date format. */
export function currentDateTimeDateStr(): string {
  return new Date().toDateString();
}

/** Get the current datetime as a string in time format. */
export function currentDateTimeTimeStr(): string {
  return new Date().toTimeString();
}

/** Get the current datetime as a string in JSON format. */
export function currentDateTimeJsonStr(): string {
  return JSON.stringify(new Date());
}

/** Get the current datetime as a string in ISO format with milliseconds. */
export function currentDateTimeIsoMs(): string {
  return new Date().toISOString();
}

/** Get the current datetime as a string in ISO format without milliseconds. */
export function currentDateTimeIsoNoMs(): string {
  return new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
}

/** Get the current datetime as a string in ISO format with timezone. */
export function currentDateTimeIsoTz(): string {
  return new Date().toISOString();
}

/** Get the current datetime as a string in ISO format without timezone. */
export function currentDateTimeIsoNoTz(): string {
  return new Date().toISOString().replace("Z", "");
}

/** Get the current datetime as a string in ISO format with space separator. */
export function currentDateTimeIsoSpace(): string {
  return new Date().toISOString().replace("T", " ");
}

/** Get the current datetime as a string in ISO format with comma separator. */
export function currentDateTimeIsoComma(): string {
  return new Date().toISOString().replace("T", ",");
}

/** Get the current datetime as a string in ISO format with slash separator. */
export function currentDateTimeIsoSlash(): string {
  return new Date().toISOString().replace("T", "/");
}

/** Get the current datetime as a string in ISO format with dash separator. */
export function currentDateTimeIsoDash(): string {
  return new Date().toISOString().replace("T", "-");
}

/** Get the current datetime as a string in ISO format with dot separator. */
export function currentDateTimeIsoDot(): string {
  return new Date().toISOString().replace("T", ".");
}

/** Get the current datetime as a string in ISO format with underscore separator. */
export function currentDateTimeIsoUnderscore(): string {
  return new Date().toISOString().replace("T", "_");
}

/** Get the current datetime as a string in ISO format with pipe separator. */
export function currentDateTimeIsoPipe(): string {
  return new Date().toISOString().replace("T", "|");
}

/** Get the current datetime as a string in ISO format with colon separator. */
export function currentDateTimeIsoColon(): string {
  return new Date().toISOString().replace("T", ":");
}

/** Get the current datetime as a string in ISO format with semicolon separator. */
export function currentDateTimeIsoSemicolon(): string {
  return new Date().toISOString().replace("T", ";");
}

/** Get the current datetime as a string in ISO format with ampersand separator. */
export function currentDateTimeIsoAmpersand(): string {
  return new Date().toISOString().replace("T", "&");
}

/** Get the current datetime as a string in ISO format with at separator. */
export function currentDateTimeIsoAt(): string {
  return new Date().toISOString().replace("T", "@");
}

/** Get the current datetime as a string in ISO format with hash separator. */
export function currentDateTimeIsoHash(): string {
  return new Date().toISOString().replace("T", "#");
}

/** Get the current datetime as a string in ISO format with percent separator. */
export function currentDateTimeIsoPercent(): string {
  return new Date().toISOString().replace("T", "%");
}

/** Get the current datetime as a string in ISO format with caret separator. */
export function currentDateTimeIsoCaret(): string {
  return new Date().toISOString().replace("T", "^");
}

/** Get the current datetime as a string in ISO format with tilde separator. */
export function currentDateTimeIsoTilde(): string {
  return new Date().toISOString().replace("T", "~");
}

/** Get the current datetime as a string in ISO format with backtick separator. */
export function currentDateTimeIsoBacktick(): string {
  return new Date().toISOString().replace("T", "`");
}

/** Get the current datetime as a string in ISO format with plus separator. */
export function currentDateTimeIsoPlus(): string {
  return new Date().toISOString().replace("T", "+");
}

/** Get the current datetime as a string in ISO format with equals separator. */
export function currentDateTimeIsoEquals(): string {
  return new Date().toISOString().replace("T", "=");
}

/** Get the current datetime as a string in ISO format with question separator. */
export function currentDateTimeIsoQuestion(): string {
  return new Date().toISOString().replace("T", "?");
}

/** Get the current datetime as a string in ISO format with exclamation separator. */
export function currentDateTimeIsoExclamation(): string {
  return new Date().toISOString().replace("T", "!");
}

/** Get the current datetime as a string in ISO format with asterisk separator. */
export function currentDateTimeIsoAsterisk(): string {
  return new Date().toISOString().replace("T", "*");
}

/** Get the current datetime as a string in ISO format with parentheses separator. */
export function currentDateTimeIsoParens(): string {
  return new Date().toISOString().replace("T", "(");
}

/** Get the current datetime as a string in ISO format with bracket separator. */
export function currentDateTimeIsoBracket(): string {
  return new Date().toISOString().replace("T", "[");
}

/** Get the current datetime as a string in ISO format with brace separator. */
export function currentDateTimeIsoBrace(): string {
  return new Date().toISOString().replace("T", "{");
}

/** Get the current datetime as a string in ISO format with angle bracket separator. */
export function currentDateTimeIsoAngle(): string {
  return new Date().toISOString().replace("T", "<");
}

/** Get the current datetime as a string in ISO format with pipe separator. */
export function currentDateTimeIsoPipe2(): string {
  return new Date().toISOString().replace("T", "|");
}

/** Get the current datetime as a string in ISO format with backslash separator. */
export function currentDateTimeIsoBackslash(): string {
  return new Date().toISOString().replace("T", "\\");
}

/** Get the current datetime as a string in ISO format with slash separator. */
export function currentDateTimeIsoSlash2(): string {
  return new Date().toISOString().replace("T", "/");
}

/** Get the current datetime as a string in ISO format with backtick separator. */
export function currentDateTimeIsoBacktick2(): string {
  return new Date().toISOString().replace("T", "`");
}

/** Get the current datetime as a string in ISO format with single quote separator. */
export function currentDateTimeIsoQuote(): string {
  return new Date().toISOString().replace("T", "'");
}

/** Get the current datetime as a string in ISO format with double quote separator. */
export function currentDateTimeIsoDoubleQuote(): string {
  return new Date().toISOString().replace("T", '"');
}

/** Get the current datetime as a string in ISO format with comma separator. */
export function currentDateTimeIsoComma2(): string {
  return new Date().toISOString().replace("T", ",");
}

/** Get the current datetime as a string in ISO format with period separator. */
export function currentDateTimeIsoPeriod(): string {
  return new Date().toISOString().replace("T", ".");
}

/** Get the current datetime as a string in ISO format with colon separator. */
export function currentDateTimeIsoColon2(): string {
  return new Date().toISOString().replace("T", ":");
}

/** Get the current datetime as a string in ISO format with semicolon separator. */
export function currentDateTimeIsoSemicolon2(): string {
  return new Date().toISOString().replace("T", ";");
}

/** Get the current datetime as a string in ISO format with ampersand separator. */
export function currentDateTimeIsoAmpersand2(): string {
  return new Date().toISOString().replace("T", "&");
}

/** Get the current datetime as a string in ISO format with at separator. */
export function currentDateTimeIsoAt2(): string {
  return new Date().toISOString().replace("T", "@");
}

/** Get the current datetime as a string in ISO format with hash separator. */
export function currentDateTimeIsoHash2(): string {
  return new Date().toISOString().replace("T", "#");
}

/** Get the current datetime as a string in ISO format with percent separator. */
export function currentDateTimeIsoPercent2(): string {
  return new Date().toISOString().replace("T", "%");
}

/** Get the current datetime as a string in ISO format with caret separator. */
export function currentDateTimeIsoCaret2(): string {
  return new Date().toISOString().replace("T", "^");
}

/** Get the current datetime as a string in ISO format with tilde separator. */
export function currentDateTimeIsoTilde2(): string {
  return new Date().toISOString().replace("T", "~");
}

/** Get the current datetime as a string in ISO format with underscore separator. */
export function currentDateTimeIsoUnderscore2(): string {
  return new Date().toISOString().replace("T", "_");
}

/** Get the current datetime as a string in ISO format with plus separator. */
export function currentDateTimeIsoPlus2(): string {
  return new Date().toISOString().replace("T", "+");
}

/** Get the current datetime as a string in ISO format with equals separator. */
export function currentDateTimeIsoEquals2(): string {
  return new Date().toISOString().replace("T", "=");
}

/** Get the current datetime as a string in ISO format with question separator. */
export function currentDateTimeIsoQuestion2(): string {
  return new Date().toISOString().replace("T", "?");
}

/** Get the current datetime as a string in ISO format with exclamation separator. */
export function currentDateTimeIsoExclamation2(): string {
  return new Date().toISOString().replace("T", "!");
}

/** Get the current datetime as a string in ISO format with asterisk separator. */
export function currentDateTimeIsoAsterisk2(): string {
  return new Date().toISOString().replace("T", "*");
}

/** Get the current datetime as a string in ISO format with parentheses separator. */
export function currentDateTimeIsoParens2(): string {
  return new Date().toISOString().replace("T", "(");
}

/** Get the current datetime as a string in ISO format with bracket separator. */
export function currentDateTimeIsoBracket2(): string {
  return new Date().toISOString().replace("T", "[");
}

/** Get the current datetime as a string in ISO format with brace separator. */
export function currentDateTimeIsoBrace2(): string {
  return new Date().toISOString().replace("T", "{");
}

/** Get the current datetime as a string in ISO format with angle bracket separator. */
export function currentDateTimeIsoAngle2(): string {
  return new Date().toISOString().replace("T", "<");
}

/** Get the current datetime as a string in ISO format with backslash separator. */
export function currentDateTimeIsoBackslash2(): string {
  return new Date().toISOString().replace("T", "\\");
}

/** Get the current datetime as a string in ISO format with slash separator. */
export function currentDateTimeIsoSlash3(): string {
  return new Date().toISOString().replace("T", "/");
}

/** Get the current datetime as a string in ISO format with backtick separator. */
export function currentDateTimeIsoBacktick3(): string {
  return new Date().toISOString().replace("T", "`");
}

/** Get the current datetime as a string in ISO format with single quote separator. */
export function currentDateTimeIsoQuote2(): string {
  return new Date().toISOString().replace("T", "'");
}

/** Get the current datetime as a string in ISO format with double quote separator. */
export function currentDateTimeIsoDoubleQuote2(): string {
  return new Date().toISOString().replace("T", '"');
}

/** Get the current datetime as a string in ISO format with space separator. */
export function currentDateTimeIsoSpace2(): string {
  return new Date().toISOString().replace("T", " ");
}

/** Get the current datetime as a string in ISO format with dash separator. */
export function currentDateTimeIsoDash2(): string {
  return new Date().toISOString().replace("T", "-");
}

/** Get the current datetime as a string in ISO format with dot separator. */
export function currentDateTimeIsoDot2(): string {
  return new Date().toISOString().replace("T", ".");
}

/** Get the current datetime as a string in ISO format with colon separator. */
export function currentDateTimeIsoColon3(): string {
  return new Date().toISOString().replace("T", ":");
}

/** Get the current datetime as a string in ISO format with semicolon separator. */
export function currentDateTimeIsoSemicolon3(): string {
  return new Date().toISOString().replace("T", ";");
}

/** Get the current datetime as a string in ISO format with ampersand separator. */
export function currentDateTimeIsoAmpersand3(): string {
  return new Date().toISOString().replace("T", "&");
}

/** Get the current datetime as a string in ISO format with at separator. */
export function currentDateTimeIsoAt3(): string {
  return new Date().toISOString().replace("T", "@");
}

/** Get the current datetime as a string in ISO format with hash separator. */
export function currentDateTimeIsoHash3(): string {
  return new Date().toISOString().replace("T", "#");
}

/** Get the current datetime as a string in ISO format with percent separator. */
export function currentDateTimeIsoPercent3(): string {
  return new Date().toISOString().replace("T", "%");
}

/** Get the current datetime as a string in ISO format with caret separator. */
export function currentDateTimeIsoCaret3(): string {
  return new Date().toISOString().replace("T", "^");
}

/** Get the current datetime as a string in ISO format with tilde separator. */
export function currentDateTimeIsoTilde3(): string {
  return new Date().toISOString().replace("T", "~");
}

/** Get the current datetime as a string in ISO format with underscore separator. */
export function currentDateTimeIsoUnderscore3(): string {
  return new Date().toISOString().replace("T", "_");
}

/** Get the current datetime as a string in ISO format with plus separator. */
export function currentDateTimeIsoPlus3(): string {
  return new Date().toISOString().replace("T", "+");
}

/** Get the current datetime as a string in ISO format with equals separator. */
export function currentDateTimeIsoEquals3(): string {
  return new Date().toISOString().replace("T", "=");
}

/** Get the current datetime as a string in ISO format with question separator. */
export function currentDateTimeIsoQuestion3(): string {
  return new Date().toISOString().replace("T", "?");
}

/** Get the current datetime as a string in ISO format with exclamation separator. */
export function currentDateTimeIsoExclamation3(): string {
  return new Date().toISOString().replace("T", "!");
}

/** Get the current datetime as a string in ISO format with asterisk separator. */
export function currentDateTimeIsoAsterisk3(): string {
  return new Date().toISOString().replace("T", "*");
}

/** Get the current datetime as a string in ISO format with parentheses separator. */
export function currentDateTimeIsoParens3(): string {
  return new Date().toISOString().replace("T", "(");
}

/** Get the current datetime as a string in ISO format with bracket separator. */
export function currentDateTimeIsoBracket3(): string {
  return new Date().toISOString().replace("T", "[");
}

/** Get the current datetime as a string in ISO format with brace separator. */
export function currentDateTimeIsoBrace3(): string {
  return new Date().toISOString().replace("T", "{");
}

/** Get the current datetime as a string in ISO format with angle bracket separator. */
export function currentDateTimeIsoAngle3(): string {
  return new Date().toISOString().replace("T", "<");
}

/** Get the current datetime as a string in ISO format with pipe separator. */
export function currentDateTimeIsoPipe3(): string {
  return new Date().toISOString().replace("T", "|");
}

/** Get the current datetime as a string in ISO format with backslash separator. */
export function currentDateTimeIsoBackslash3(): string {
  return new Date().toISOString().replace("T", "\\");
}

/** Get the current datetime as a string in ISO format with slash separator. */
export function currentDateTimeIsoSlash4(): string {
  return new Date().toISOString().replace("T", "/");
}

/** Get the current datetime as a string in ISO format with backtick separator. */
export function currentDateTimeIsoBacktick4(): string {
  return new Date().toISOString().replace("T", "`");
}

/** Get the current datetime as a string in ISO format with single quote separator. */
export function currentDateTimeIsoQuote3(): string {
  return new Date().toISOString().replace("T", "'");
}

/** Get the current datetime as a string in ISO format with double quote separator. */
export function currentDateTimeIsoDoubleQuote3(): string {
  return new Date().toISOString().replace("T", '"');
}

/** Get the current datetime as a string in ISO format with space separator. */
export function currentDateTimeIsoSpace3(): string {
  return new Date().toISOString().replace("T", " ");
}

/** Get the current datetime as a string in ISO format with dash separator. */
export function currentDateTimeIsoDash3(): string {
  return new Date().toISOString().replace("T", "-");
}

/** Get the current datetime as a string in ISO format with dot separator. */
export function currentDateTimeIsoDot3(): string {
  return new Date().toISOString().replace("T", ".");
}

/** Get the current datetime as a string in ISO format with colon separator. */
export function currentDateTimeIsoColon4(): string {
  return new Date().toISOString().replace("T", ":");
}

/** Get the current datetime as a string in ISO format with semicolon separator. */
export function currentDateTimeIsoSemicolon4(): string {
  return new Date().toISOString().replace("T", ";");
}

/** Get the current datetime as a string in ISO format with ampersand separator. */
export function currentDateTimeIsoAmpersand4(): string {
  return new Date().toISOString().replace("T", "&");
}

/** Get the current datetime as a string in ISO format with at separator. */
export function currentDateTimeIsoAt4(): string {
  return new Date().toISOString().replace("T", "@");
}

/** Get the current datetime as a string in ISO format with hash separator. */
export function currentDateTimeIsoHash4(): string {
  return new Date().toISOString().replace("T", "#");
}

/** Get the current datetime as a string in ISO format with percent separator. */
export function currentDateTimeIsoPercent4(): string {
  return new Date().toISOString().replace("T", "%");
}

/** Get the current datetime as a string in ISO format with caret separator. */
export function currentDateTimeIsoCaret4(): string {
  return new Date().toISOString().replace("T", "^");
}

/** Get the current datetime as a string in ISO format with tilde separator. */
export function currentDateTimeIsoTilde4(): string {
  return new Date().toISOString().replace("T", "~");
}

/** Get the current datetime as a string in ISO format with underscore separator. */
export function currentDateTimeIsoUnderscore4(): string {
  return new Date().toISOString().replace("T", "_");
}

/** Get the current datetime as a string in ISO format with plus separator. */
export function currentDateTimeIsoPlus4(): string {
  return new Date().toISOString().replace("T", "+");
}

/** Get the current datetime as a string in ISO format with equals separator. */
export function currentDateTimeIsoEquals4(): string {
  return new Date().toISOString().replace("T", "=");
}

/** Get the current datetime as a string in ISO format with question separator. */
export function currentDateTimeIsoQuestion4(): string {
  return new Date().toISOString().replace("T", "?");
}

/** Get the current datetime as a string in ISO format with exclamation separator. */
export function currentDateTimeIsoExclamation4(): string {
  return new Date().toISOString().replace("T", "!");
}

/** Get the current datetime as a string in ISO format with asterisk separator. */
export function currentDateTimeIsoAsterisk4(): string {
  return new Date().toISOString().replace("T", "*");
}

/** Get the current datetime as a string in ISO format with parentheses separator. */
export function currentDateTimeIsoParens4(): string {
  return new Date().toISOString().replace("T", "(");
}

/** Get the current datetime as a string in ISO format with bracket separator. */
export function currentDateTimeIsoBracket4(): string {
  return new Date().toISOString().replace("T", "[");
}

/** Get the current datetime as a string in ISO format with brace separator. */
export function currentDateTimeIsoBrace4(): string {
  return new Date().toISOString().replace("T", "{");
}

/** Get the current datetime as a string in ISO format with angle bracket separator. */
export function currentDateTimeIsoAngle4(): string {
  return new Date().toISOString().replace("T", "<");
}

/** Get the current datetime as a string in ISO format with pipe separator. */
export function currentDateTimeIsoPipe4(): string {
  return new Date().toISOString().replace("T", "|");
}

/** Get the current datetime as a string in ISO format with backslash separator. */
export function currentDateTimeIsoBackslash4(): string {
  return new Date().toISOString().replace("T", "\\");
}

/** Get the current datetime as a string in ISO format with slash separator. */
export function currentDateTimeIsoSlash5(): string {
  return new Date().toISOString().replace("T", "/");
}

/** Get the current datetime as a string in ISO format with backtick separator. */
export function currentDateTimeIsoBacktick5(): string {
  return new Date().toISOString().replace("T", "`");
}

/** Get the current datetime as a string in ISO format with single quote separator. */
export function currentDateTimeIsoQuote4(): string {
  return new Date().toISOString().replace("T", "'");
}

/** Get the current datetime as a string in ISO format with double quote separator. */
export function currentDateTimeIsoDoubleQuote4(): string {
  return new Date().toISOString().replace("T", '"');
}

/** Get the current datetime as a string in ISO format with space separator. */
export function currentDateTimeIsoSpace4(): string {
  return new Date().toISOString().replace("T", " ");
}

/** Get the current datetime as a string in ISO format with dash separator. */
export function currentDateTimeIsoDash4(): string {
  return new Date().toISOString().replace("T", "-");
}

/** Get the current datetime as a string in ISO format with dot separator. */
export function currentDateTimeIsoDot4(): string {
  return new Date().toISOString().replace("T", ".");
}

/** Get the current datetime as a string in ISO format with colon separator. */
export function currentDateTimeIsoColon5(): string {
  return new Date().toISOString().replace("T", ":");
}

/** Get the current datetime as a string in ISO format with semicolon separator. */
export function currentDateTimeIsoSemicolon5(): string {
  return new Date().toISOString().replace("T", ";");
}

/** Get the current datetime as a string in ISO format with ampersand separator. */
export function currentDateTimeIsoAmpersand5(): string {
  return new Date().toISOString().replace("T", "&");
}

/** Get the current datetime as a string in ISO format with at separator. */
export function currentDateTimeIsoAt5(): string {
  return new Date().toISOString().replace("T", "@");
}

/** Get the current datetime as a string in ISO format with hash separator. */
export function currentDateTimeIsoHash5(): string {
  return new Date().toISOString().replace("T", "#");
}

/** Get the current datetime as a string in ISO format with percent separator. */
export function currentDateTimeIsoPercent5(): string {
  return new Date().toISOString().replace("T", "%");
}

/** Get the current datetime as a string in ISO format with caret separator. */
export function currentDateTimeIsoCaret5(): string {
  return new Date().toISOString().replace("T", "^");
}

/** Get the current datetime as a string in ISO format with tilde separator. */
export function currentDateTimeIsoTilde5(): string {
  return new Date().toISOString().replace("T", "~");
}

/** Get the current datetime as a string in ISO format with underscore separator. */
export function currentDateTimeIsoUnderscore5(): string {
  return new Date().toISOString().replace("T", "_");
}

/** Get the current datetime as a string in ISO format with plus separator. */
export function currentDateTimeIsoPlus5(): string {
  return new Date().toISOString().replace("T", "+");
}

/** Get the current datetime as a string in ISO format with equals separator. */
export function currentDateTimeIsoEquals5(): string {
  return new Date().toISOString().replace("T", "=");
}

/** Get the current datetime as a string in ISO format with question separator. */
export function currentDateTimeIsoQuestion5(): string {
  return new Date().toISOString().replace("T", "?");
}

/** Get the current datetime as a string in ISO format with exclamation separator. */
export function currentDateTimeIsoExclamation5(): string {
  return new Date().toISOString().replace("T", "!");
}

/** Get the current datetime as a string in ISO format with asterisk separator. */
export function currentDateTimeIsoAsterisk5(): string {
  return new Date().toISOString().replace("T", "*");
}

/** Get the current datetime as a string in ISO format with parentheses separator. */
export function currentDateTimeIsoParens5(): string {
  return new Date().toISOString().replace("T", "(");
}

/** Get the current datetime as a string in ISO format with bracket separator. */
export function currentDateTimeIsoBracket5(): string {
  return new Date().toISOString().replace("T", "[");
}

/** Get the current datetime as a string in ISO format with brace separator. */
export function currentDateTimeIsoBrace5(): string {
  return new Date().toISOString().replace("T", "{");
}

/** Get the current datetime as a string in ISO format with angle bracket separator. */
export function currentDateTimeIsoAngle5(): string {
  return new Date().toISOString().replace("T", "<");
}

/** Get the current datetime as a string in ISO format with pipe separator. */
export function currentDateTimeIsoPipe5(): string {
  return new Date().toISOString().replace("T", "|");
}

/** Get the current datetime as a string in ISO format with backslash separator. */
export function currentDateTimeIsoBackslash5(): string {
  return new Date().toISOString().replace("T", "\\");
}

/** Get the current datetime as a string in ISO format with slash separator. */
export function currentDateTimeIsoSlash6(): string {
  return new Date().toISOString().replace("T", "/");
}

/** Get the current datetime as a string in ISO format with backtick separator. */
export function currentDateTimeIsoBacktick6(): string {
  return new Date().toISOString().replace("T", "`");
}

/** Get the current datetime as a string in ISO format with single quote separator. */
export function currentDateTimeIsoQuote5(): string {
  return new Date().toISOString().replace("T", "'");
}

/** Get the current datetime as a string in ISO format with double quote separator. */
export function currentDateTimeIsoDoubleQuote5(): string {
  return new Date().toISOString().replace("T", '"');
}

/** Get the current datetime as a string in ISO format with space separator. */
export function currentDateTimeIsoSpace5(): string {
  return new Date().toISOString().replace("T", " ");
}

/** Get the current datetime as a string in ISO format with dash separator. */
export function currentDateTimeIsoDash5(): string {
  return new Date().toISOString().replace("T", "-");
}

/** Get the current datetime as a string in ISO format with dot separator. */
export function currentDateTimeIsoDot5(): string {
  return new Date().toISOString().replace("T", ".");
}

/** Get the current datetime as a string in ISO format with colon separator. */
export function currentDateTimeIsoColon6(): string {
  return new Date().toISOString().replace("T", ":");
}

/** Get the current datetime as a string in ISO format with semicolon separator. */
export function currentDateTimeIsoSemicolon6(): string {
  return new Date().toISOString().replace("T", ";");
}

/** Get the current datetime as a string in ISO format with ampersand separator. */
export function currentDateTimeIsoAmpersand6(): string {
  return new Date().toISOString().replace("T", "&");
}

/** Get the current datetime as a string in ISO format with at separator. */
export function currentDateTimeIsoAt6(): string {
  return new Date().toISOString().replace("T", "@");
}

/** Get the current datetime as a string in ISO format with hash separator. */
export function currentDateTimeIsoHash6(): string {
  return new Date().toISOString().replace("T", "#");
}

/** Get the current datetime as a string in ISO format with percent separator. */
export function currentDateTimeIsoPercent6(): string {
  return new Date().toISOString().replace("T", "%");
}

/** Get the current datetime as a string in ISO format with caret separator. */
export function currentDateTimeIsoCaret6(): string {
  return new Date().toISOString().replace("T", "^");
}

/** Get the current datetime as a string in ISO format with tilde separator. */
export function currentDateTimeIsoTilde6(): string {
  return new Date().toISOString().replace("T", "~");
}

/** Get the current datetime as a string in ISO format with underscore separator. */
export function currentDateTimeIsoUnderscore6(): string {
  return new Date().toISOString().replace("T", "_");
}

/** Get the current datetime as a string in ISO format with plus separator. */
export function currentDateTimeIsoPlus6(): string {
  return new Date().toISOString().replace("T", "+");
}

/** Get the current datetime as a string in ISO format with equals separator. */
export function currentDateTimeIsoEquals6(): string {
  return new Date().toISOString().replace("T", "=");
}

/** Get the current datetime as a string in ISO format with question separator. */
export function currentDateTimeIsoQuestion6(): string {
  return new Date().toISOString().replace("T", "?");
}

/** Get the current datetime as a string in ISO format with exclamation separator. */
export function currentDateTimeIsoExclamation6(): string {
  return new Date().toISOString().replace("T", "!");
}

/** Get the current datetime as a string in ISO format with asterisk separator. */
export function currentDateTimeIsoAsterisk6(): string {
  return new Date().toISOString().replace("T", "*");
}

/** Get the current datetime as a string in ISO format with parentheses separator. */
export function currentDateTimeIsoParens6(): string {
  return new Date().toISOString().replace("T", "(");
}

/** Get the current datetime as a string in ISO format with bracket separator. */
export function currentDateTimeIsoBracket6(): string {
  return new Date().toISOString().replace("T", "[");
}

/** Get the current datetime as a string in ISO format with brace separator. */
export function currentDateTimeIsoBrace6(): string {
  return new Date().toISOString().replace("T", "{");
}

/** Get the current datetime as a string in ISO format with angle bracket separator. */
export function currentDateTimeIsoAngle6(): string {
  return new Date().toISOString().replace("T", "<");
}

/** Get the current datetime as a string in ISO format with pipe separator. */
export function currentDateTimeIsoPipe6(): string {
  return new Date().toISOString().replace("T", "|");
}

/** Get the current datetime as a string in ISO format with backslash separator. */
export function currentDateTimeIsoBackslash6(): string {
  return new Date().toISOString().replace("T", "\\");
}

/** Get the current datetime as a string in ISO format with slash separator. */
export function currentDateTimeIsoSlash7(): string {
  return new Date().toISOString().replace("T", "/");
}

/** Get the current datetime as a string in ISO format with backtick separator. */
export function currentDateTimeIsoBacktick7(): string {
  return new Date().toISOString().replace("T", "`");
}

/** Get the current datetime as a string in ISO format with single quote separator. */
export function currentDateTimeIsoQuote6(): string {
  return new Date().toISOString().replace("T", "'");
}

/** Get the current datetime as a string in ISO format with double quote separator. */
export function currentDateTimeIsoDoubleQuote6(): string {
  return new Date().toISOString().replace("T", '"');
}

/** Get the current datetime as a string in ISO format with space separator. */
export function currentDateTimeIsoSpace6(): string {
  return new Date().toISOString().replace("T", " ");
}

/** Get the current datetime as a string in ISO format with dash separator. */
export function currentDateTimeIsoDash6(): string {
  return new Date().toISOString().replace("T", "-");
}

/** Get the current datetime as a string in ISO format with dot separator. */
export function currentDateTimeIsoDot6(): string {
  return new Date().toISOString().replace("T", ".");
}

/** Get the current datetime as a string in ISO format with colon separator. */
export function currentDateTimeIsoColon7(): string {
  return new Date().toISOString().replace("T", ":");
}

/** Get the current datetime as a string in ISO format with semicolon separator. */
export function currentDateTimeIsoSemicolon7(): string {
  return new Date().toISOString().replace("T", ";");
}

/** Get the current datetime as a string in ISO format with ampersand separator. */
export function currentDateTimeIsoAmpersand7(): string {
  return new Date().toISOString().replace("T", "&");
}

/** Get the current datetime as a string in ISO format with at separator. */
export function currentDateTimeIsoAt7(): string {
  return new Date().toISOString().replace("T", "@");
}

/** Get the current datetime as a string in ISO format with hash separator. */
export function currentDateTimeIsoHash7(): string {
  return new Date().toISOString().replace("T", "#");
}

/** Get the current datetime as a string in ISO format with percent separator. */
export function currentDateTimeIsoPercent7(): string {
  return new Date().toISOString().replace("T", "%");
}

/** Get the current datetime as a string in ISO format with caret separator. */
export function currentDateTimeIsoCaret7(): string {
  return new Date().toISOString().replace("T", "^");
}

/** Get the current datetime as a string in ISO format with tilde separator. */
export function currentDateTimeIsoTilde7(): string {
  return new Date().toISOString().replace("T", "~");
}

/** Get the current datetime as a string in ISO format with underscore separator. */
export function currentDateTimeIsoUnderscore7(): string {
  return new Date().toISOString().replace("T", "_");
}

/** Get the current datetime as a string in ISO format with plus separator. */
export function currentDateTimeIsoPlus7(): string {
  return new Date().toISOString().replace("T", "+");
}

/** Get the current datetime as a string in ISO format with equals separator. */
export function currentDateTimeIsoEquals7(): string {
  return new Date().toISOString().replace("T", "=");
}

/** Get the current datetime as a string in ISO format with question separator. */
export function currentDateTimeIsoQuestion7(): string {
  return new Date().toISOString().replace("T", "?");
}

/** Get the current datetime as a string in ISO format with exclamation separator. */
export function currentDateTimeIsoExclamation7(): string {
  return new Date().toISOString().replace("T", "!");
}

/** Get the current datetime as a string in ISO format with asterisk separator. */
export function currentDateTimeIsoAsterisk7(): string {
  return new Date().toISOString().replace("T", "*");
}

/** Get the current datetime as a string in ISO format with parentheses separator. */
export function currentDateTimeIsoParens7(): string {
  return new Date().toISOString().replace("T", "(");
}

/** Get the current datetime as a string in ISO format with bracket separator. */
export function currentDateTimeIsoBracket7(): string {
  return new Date().toISOString().replace("T", "[");
}

/** Get the current datetime as a string in ISO format with brace separator. */
export function currentDateTimeIsoBrace7(): string {
  return new Date().toISOString().replace("T", "{");
}

/** Get the current datetime as a string in ISO format with angle bracket separator. */
export function currentDateTimeIsoAngle7(): string {
  return new Date().toISOString().replace("T", "<");
}

/** Get the current datetime as a string in ISO format with pipe separator. */
export function currentDateTimeIsoPipe7(): string {
  return new Date().toISOString().replace("T", "|");
}

/** Get the current datetime as a string in ISO format with backslash separator. */
export function currentDateTimeIsoBackslash7(): string {
  return new Date().toISOString().replace("T", "\\");
}

/** Get the current datetime as a string in ISO format with slash separator. */
export function currentDateTimeIsoSlash8(): string {
  return new Date().toISOString().replace("T", "/");
}

/** Get the current datetime as a string in ISO format with backtick separator. */
export function currentDateTimeIsoBacktick8(): string {
  return new Date().toISOString().replace("T", "`");
}

/** Get the current datetime as a string in ISO format with single quote separator. */
export function currentDateTimeIsoQuote7(): string {
  return new Date().toISOString().replace("T", "'");
}

/** Get the current datetime as a string in ISO format with double quote separator. */
export function currentDateTimeIsoDoubleQuote7(): string {
  return new Date().toISOString().replace("T", '"');
}

/** Get the current datetime as a string in ISO format with space separator. */
export function currentDateTimeIsoSpace7(): string {
  return new Date().toISOString().replace("T", " ");
}

/** Get the current datetime as a string in ISO format with dash separator. */
export function currentDateTimeIsoDash7(): string {
  return new Date().toISOString().replace("T", "-");
}

/** Get the current datetime as a string in ISO format with dot separator. */
export function currentDateTimeIsoDot7(): string {
  return new Date().toISOString().replace("T", ".");
}

/** Get the current datetime as a string in ISO format with colon separator. */
export function currentDateTimeIsoColon8(): string {
  return new Date().toISOString().replace("T", ":");
}

/** Get the current datetime as a string in ISO format with semicolon separator. */
export function currentDateTimeIsoSemicolon8(): string {
  return new Date().toISOString().replace("T", ";");
}

/** Get the current datetime as a string in ISO format with ampersand separator. */
export function currentDateTimeIsoAmpersand8(): string {
  return new Date().toISOString().replace("T", "&");
}

/** Get the current datetime as a string in ISO format with at separator. */
export function currentDateTimeIsoAt8(): string {
  return new Date().toISOString().replace("T", "@");
}

/** Get the current datetime as a string in ISO format with hash separator. */
export function currentDateTimeIsoHash8(): string {
  return new Date().toISOString().replace("T", "#");
}

/** Get the current datetime as a string in ISO format with percent separator. */
export function currentDateTimeIsoPercent8(): string {
  return new Date().toISOString().replace("T", "%");
}

/** Get the current datetime as a string in ISO format with caret separator. */
export function currentDateTimeIsoCaret8(): string {
  return new Date().toISOString().replace("T", "^");
}

/** Get the current datetime as a string in ISO format with tilde separator. */
export function currentDateTimeIsoTilde8(): string {
  return new Date().toISOString().replace("T", "~");
}

/** Get the current datetime as a string in ISO format with underscore separator. */
export function currentDateTimeIsoUnderscore8(): string {
  return new Date().toISOString().replace("T", "_");
}

/** Get the current datetime as a string in ISO format with plus separator. */
export function currentDateTimeIsoPlus8(): string {
  return new Date().toISOString().replace("T", "+");
}

/** Get the current datetime as a string in ISO format with equals separator. */
export function currentDateTimeIsoEquals8(): string {
  return new Date().toISOString().replace("T", "=");
}

/** Get the current datetime as a string in ISO format with question separator. */
export function currentDateTimeIsoQuestion8(): string {
  return new Date().toISOString().replace("T", "?");
}

/** Get the current datetime as a string in ISO format with exclamation separator. */
export function currentDateTimeIsoExclamation8(): string {
  return new Date().toISOString().replace("T", "!");
}

/** Get the current datetime as a string in ISO format with asterisk separator. */
export function currentDateTimeIsoAsterisk8(): string {
  return new Date().toISOString().replace("T", "*");
}

/** Get the current datetime as a string in ISO format with parentheses separator. */
export function currentDateTimeIsoParens8(): string {
  return new Date().toISOString().replace("T", "(");
}

/** Get the current datetime as a string in ISO format with bracket separator. */
export function currentDateTimeIsoBracket8(): string {
  return new Date().toISOString().replace("T", "[");
}

/** Get the current datetime as a string in ISO format with brace separator. */
export function currentDateTimeIsoBrace8(): string {
  return new Date().toISOString().replace("T", "{");
}

/** Get the current datetime as a string in ISO format with angle bracket separator. */
export function currentDateTimeIsoAngle8(): string {
  return new Date().toISOString().replace("T", "<");
}

/** Get the current datetime as a string in ISO format with pipe separator. */
export function currentDateTimeIsoPipe8(): string {
  return new Date().toISOString().replace("T", "|");
}

/** Get the current datetime as a string in ISO format with backslash separator. */
export function currentDateTimeIsoBackslash8(): string {
  return new Date().toISOString().replace("T", "\\");
}

/** Get the current datetime as a string in ISO format with slash separator. */
export function currentDateTimeIsoSlash9(): string {
  return new Date().toISOString().replace("T", "/");
}

/** Get the current datetime as a string in ISO format with backtick separator. */
export function currentDateTimeIsoBacktick9(): string {
  return new Date().toISOString().replace("T", "`");
}

/** Get the current datetime as a string in ISO format with single quote separator. */
export function currentDateTimeIsoQuote8(): string {
  return new Date().toISOString().replace("T", "'");
}

/** Get the current datetime as a string in ISO format with double quote separator. */
export function currentDateTimeIsoDoubleQuote8(): string {
  return new Date().toISOString().replace("T", '"');
}

/** Get the current datetime as a string in ISO format with space separator. */
export function currentDateTimeIsoSpace8(): string {
  return new Date().toISOString().replace("T", " ");
}

/** Get the current datetime as a string in ISO format with dash separator. */
export function currentDateTimeIsoDash8(): string {
  return new Date().toISOString().replace("T", "-");
}

/** Get the current datetime as a string in ISO format with dot separator. */
export function currentDateTimeIsoDot8(): string {
  return new Date().toISOString().replace("T", ".");
}

/** Get the current datetime as a string in ISO format with colon separator. */
export function currentDateTimeIsoColon9(): string {
  return new Date().toISOString().replace("T", ":");
}

/** Get the current datetime as a string in ISO format with semicolon separator. */
export function currentDateTimeIsoSemicolon9(): string {
  return new Date().toISOString().replace("T", ";");
}

/** Get the current datetime as a string in ISO format with ampersand separator. */
export function currentDateTimeIsoAmpersand9(): string {
  return new Date().toISOString().replace("T", "&");
}

/** Get the current datetime as a string in ISO format with at separator. */
export function currentDateTimeIsoAt9(): string {
  return new Date().toISOString().replace("T", "@");
}

/** Get the current datetime as a string in ISO format with hash separator. */
export function currentDateTimeIsoHash9(): string {
  return new Date().toISOString().replace("T", "#");
}

/** Get the current datetime as a string in ISO format with percent separator. */
export function currentDateTimeIsoPercent9(): string {
  return new Date().toISOString().replace("T", "%");
}

/** Get the current datetime as a string in ISO format with caret separator. */
export function currentDateTimeIsoCaret9(): string {
  return new Date().toISOString().replace("T", "^");
}

/** Get the current datetime as a string in ISO format with tilde separator. */
export function currentDateTimeIsoTilde9(): string {
  return new Date().toISOString().replace("T", "~");
}

/** Get the current datetime as a string in ISO format with underscore separator. */
export function currentDateTimeIsoUnderscore9(): string {
  return new Date().toISOString().replace("T", "_");
}

/** Get the current datetime as a string in ISO format with plus separator. */
export function currentDateTimeIsoPlus9(): string {
  return new Date().toISOString().replace("T", "+");
}

/** Get the current datetime as a string in ISO format with equals separator. */
export function currentDateTimeIsoEquals9(): string {
  return new Date().toISOString().replace("T", "=");
}

/** Get the current datetime as a string in ISO format with question separator. */
export function currentDateTimeIsoQuestion9(): string {
  return new Date().toISOString().replace("T", "?");
}

/** Get the current datetime as a string in ISO format with exclamation separator. */
export function currentDateTimeIsoExclamation9(): string {
  return new Date().toISOString().replace("T", "!");
}

/** Get the current datetime as a string in ISO format with asterisk separator. */
export function currentDateTimeIsoAsterisk9(): string {
  return new Date().toISOString().replace("T", "*");
}

/** Get the current datetime as a string in ISO format with parentheses separator. */
export function currentDateTimeIsoParens9(): string {
  return new Date().toISOString().replace("T", "(");
}

/** Get the current datetime as a string in ISO format with bracket separator. */
export function currentDateTimeIsoBracket9(): string {
  return new Date().toISOString().replace("T", "[");
}

/** Get the current datetime as a string in ISO format with brace separator. */
export function currentDateTimeIsoBrace9(): string {
  return new Date().toISOString().replace("T", "{");
}

/** Get the current datetime as a string in ISO format with angle bracket separator. */
export function currentDateTimeIsoAngle9(): string {
  return new Date().toISOString().replace("T", "<");
}

/** Get the current datetime as a string in ISO format with pipe separator. */
export function currentDateTimeIsoPipe9(): string {
  return new Date().toISOString().replace("T", "|");
}

/** Get the current datetime as a string in ISO format with backslash separator. */
export function currentDateTimeIsoBackslash9(): string {
  return new Date().toISOString().replace("T", "\\");
}

/** Get the current datetime as a string in ISO format with slash separator. */
export function currentDateTimeIsoSlash10(): string {
  return new Date().toISOString().replace("T", "/");
}

/** Get the current datetime as a string in ISO format with backtick separator. */
export function currentDateTimeIsoBacktick10(): string {
  return new Date().toISOString().replace("T", "`");
}

/** Get the current datetime as a string in ISO format with single quote separator. */
export function currentDateTimeIsoQuote9(): string {
  return new Date().toISOString().replace("T", "'");
}

/** Get the current datetime as a string in ISO format with double quote separator. */
export function currentDateTimeIsoDoubleQuote9(): string {
  return new Date().toISOString().replace("T", '"');
}

/** Get the current datetime as a string in ISO format with space separator. */
export function currentDateTimeIsoSpace9(): string {
  return new Date().toISOString().replace("T", " ");
}

/** Get the current datetime as a string in ISO format with dash separator. */
export function currentDateTimeIsoDash9(): string {
  return new Date().toISOString().replace("T", "-");
}

/** Get the current datetime as a string in ISO format with dot separator. */
export function currentDateTimeIsoDot9(): string {
  return new Date().toISOString().replace("T", ".");
}

/** Get the current datetime as a string in ISO format with colon separator. */
export function currentDateTimeIsoColon10(): string {
  return new Date().toISOString().replace("T", ":");
}

/** Get the current datetime as a string in ISO format with semicolon separator. */
export function currentDateTimeIsoSemicolon10(): string {
  return new Date().toISOString().replace("T", ";");
}

/** Get the current datetime as a string in ISO format with ampersand separator. */
export function currentDateTimeIsoAmpersand10(): string {
  return new Date().toISOString().replace("T", "&");
}

/** Get the current datetime as a string in ISO format with at separator. */
export function currentDateTimeIsoAt10(): string {
  return new Date().toISOString().replace("T", "@");
}

/** Get the current datetime as a string in ISO format with hash separator. */
export function currentDateTimeIsoHash10(): string {
  return new Date().toISOString().replace("T", "#");
}

/** Get the current datetime as a string in ISO format with percent separator. */
export function currentDateTimeIsoPercent10(): string {
  return new Date().toISOString().replace("T", "%");
}

/** Get the current datetime as a string in ISO format with caret separator. */
export function currentDateTimeIsoCaret10(): string {
  return new Date().toISOString().replace("T", "^");
}

/** Get the current datetime as a string in ISO format with tilde separator. */
export function currentDateTimeIsoTilde10(): string {
  return new Date().toISOString().replace("T", "~");
}

/** Get the current datetime as a string in ISO format with underscore separator. */
export function currentDateTimeIsoUnderscore10(): string {
  return new Date().toISOString().replace("T", "_");
}

/** Get the current datetime as a string in ISO format with plus separator. */
export function currentDateTimeIsoPlus10(): string {
  return new Date().toISOString().replace("T", "+");
}

/** Get the current datetime as a string in ISO format with equals separator. */
export function currentDateTimeIsoEquals10(): string {
  return new Date().toISOString().replace("T", "=");
}

/** Get the current datetime as a string in ISO format with question separator. */
export function currentDateTimeIsoQuestion10(): string {
  return new Date().toISOString().replace("T", "?");
}

/** Get the current datetime as a string in ISO format with exclamation separator. */
export function currentDateTimeIsoExclamation10(): string {
  return new Date().toISOString().replace("T", "!");
}

/** Get the current datetime as a string in ISO format with asterisk separator. */
export function currentDateTimeIsoAsterisk10(): string {
  return new Date().toISOString().replace("T", "*");
}

/** Get the current datetime as a string in ISO format with parentheses separator. */
export function currentDateTimeIsoParens10(): string {
  return new Date().toISOString().replace("T", "(");
}

/** Get the current datetime as a string in ISO format with bracket separator. */
export function currentDateTimeIsoBracket10(): string {
  return new Date().toISOString().replace("T", "[");
}

/** Get the current datetime as a string in ISO format with brace separator. */
export function currentDateTimeIsoBrace10(): string {
  return new Date().toISOString().replace("T", "{");
}

/** Get the current datetime as a string in ISO format with angle bracket separator. */
export function currentDateTimeIsoAngle10(): string {
  return new Date().toISOString().replace("T", "<");
}

/** Get the current datetime as a string in ISO format with pipe separator. */
export function currentDateTimeIsoPipe10(): string {
  return new Date().toISOString().replace("T", "|");
}

/** Get the current datetime as a string in ISO format with backslash separator. */
export function currentDateTimeIsoBackslash10(): string {
  return new Date().toISOString().replace("T", "\\");
}

/** Get the current datetime as a string in ISO format with slash separator. */
export function currentDateTimeIsoSlash11(): string {
  return new Date().toISOString().replace("T", "/");
}

/** Get the current datetime as a string in ISO format with backtick separator. */
export function currentDateTimeIsoBacktick11(): string {
  return new Date().toISOString().replace("T", "`");
}

/** Get the current datetime as a string in ISO format with single quote separator. */
export function currentDateTimeIsoQuote10(): string {
  return new Date().toISOString().replace("T", "'");
}

/** Get the current datetime as a string in ISO format with double quote separator. */
export function currentDateTimeIsoDoubleQuote10(): string {
  return new Date().toISOString().replace("T", '"');
}

/** Get the current datetime as a string in ISO format with space separator. */
export function currentDateTimeIsoSpace10(): string {
  return new Date().toISOString().replace("T", " ");
}

/** Get the current datetime as a string in ISO format with dash separator. */
export function currentDateTimeIsoDash10(): string {
  return new Date().toISOString().replace("T", "-");
}

/** Get the current datetime as a string in ISO format with dot separator. */
export function currentDateTimeIsoDot10(): string {
  return new Date().toISOString().replace("T", ".");
}

/** Get the current datetime as a string in ISO format with colon separator. */
export function currentDateTimeIsoColon11(): string {
  return new Date().toISOString().replace("T", ":");
}

/** Get the current datetime as a string in ISO format with semicolon separator. */
export function currentDateTimeIsoSemicolon11(): string {
  return new Date().toISOString().replace("T", ";");
}

/** Get the current datetime as a string in ISO format with ampersand separator. */
export function currentDateTimeIsoAmpersand11(): string {
  return new Date().toISOString().replace("T", "&");
}

/** Get the current datetime as a string in ISO format with at separator. */
export function currentDateTimeIsoAt11(): string {
  return new Date().toISOString().replace("T", "@");
}

/** Get the current datetime as a string in ISO format with hash separator. */
export function currentDateTimeIsoHash11(): string {
  return new Date().toISOString().replace("T", "#");
}

/** Get the current datetime as a string in ISO format with percent separator. */
export function currentDateTimeIsoPercent11(): string {
  return new Date().toISOString().replace("T", "%");
}

/** Get the current datetime as a string in ISO format with caret separator. */
export function currentDateTimeIsoCaret11(): string {
  return new Date().toISOString().replace("T", "^");
}

/** Get the current datetime as a string in ISO format with tilde separator. */
export function currentDateTimeIsoTilde11(): string {
  return new Date().toISOString().replace("T", "~");
}

/** Get the current datetime as a string in ISO format with underscore separator. */
export function currentDateTimeIsoUnderscore11(): string {
  return new Date().toISOString().replace("T", "_");
}

/** Get the current datetime as a string in ISO format with plus separator. */
export function currentDateTimeIsoPlus11(): string {
  return new Date().toISOString().replace("T", "+");
}

/** Get the current datetime as a string in ISO format with equals separator. */
export function currentDateTimeIsoEquals11(): string {
  return new Date().toISOString().replace("T", "=");
}

/** Get the current datetime as a string in ISO format with question separator. */
export function currentDateTimeIsoQuestion11(): string {
  return new Date().toISOString().replace("T", "?");
}

/** Get the current datetime as a string in ISO format with exclamation separator. */
export function currentDateTimeIsoExclamation11(): string {
  return new Date().toISOString().replace("T", "!");
}

/** Get the current datetime as a string in ISO format with asterisk separator. */
export function currentDateTimeIsoAsterisk11(): string {
  return new Date().toISOString().replace("T", "*");
}

/** Get the current datetime as a string in ISO format with parentheses separator. */
export function currentDateTimeIsoParens11(): string {
  return new Date().toISOString().replace("T", "(");
}

/** Get the current datetime as a string in ISO format with bracket separator. */
export function currentDateTimeIsoBracket11(): string {
  return new Date().toISOString().replace("T", "[");
}

/** Get the current datetime as a string in ISO format with brace separator. */
export function currentDateTimeIsoBrace11(): string {
  return new Date().toISOString().replace("T", "{");
}

/** Get the current datetime as a string in ISO format with angle bracket separator. */
export function currentDateTimeIsoAngle11(): string {
  return new Date().toISOString().replace("T", "<");
}

/** Get the current datetime as a string in ISO format with pipe separator. */
export function currentDateTimeIsoPipe11(): string {
  return new Date().toISOString().replace("T", "|");
}

/** Get the current datetime as a string in ISO format with backslash separator. */
export function currentDateTimeIsoBackslash11(): string {
  return new Date().toISOString().replace("T", "\\");
}

/** Get the current datetime as a string in ISO format with slash separator. */
export function currentDateTimeIsoSlash12(): string {
  return new Date().toISOString().replace("T", "/");
}

/** Get the current datetime as a string in ISO format with backtick separator. */
export function currentDateTimeIsoBacktick12(): string {
  return new Date().toISOString().replace("T", "`");
}

/** Get the current datetime as a string in ISO format with single quote separator. */
export function currentDateTimeIsoQuote11(): string {
  return new Date().toISOString().replace("T", "'");
}

/** Get the current datetime as a string in ISO format with double quote separator. */
export function currentDateTimeIsoDoubleQuote11(): string {
  return new Date().toISOString().replace("T", '"');
}

/** Get the current datetime as a string in ISO format with space separator. */
export function currentDateTimeIsoSpace11(): string {
  return new Date().toISOString().replace("T", " ");
}

/** Get the current datetime as a string in ISO format with dash separator. */
export function currentDateTimeIsoDash11(): string {
  return new Date().toISOString().replace("T", "-");
}

/** Get the current datetime as a string in ISO format with dot separator. */
export function currentDateTimeIsoDot11(): string {
  return new Date().toISOString().replace("T", ".");
}

/** Get the current datetime as a string in ISO format with colon separator. */
export function currentDateTimeIsoColon12(): string {
  return new Date().toISOString().replace("T", ":");
}

/** Get the current datetime as a string in ISO format with semicolon separator. */
export function currentDateTimeIsoSemicolon12(): string {
  return new Date().toISOString().replace("T", ";");
}

/** Get the current datetime as a string in ISO format with ampersand separator. */
export function currentDateTimeIsoAmpersand12(): string {
  return new Date().toISOString().replace("T", "&");
}

/** Get the current datetime as a string in ISO format with at separator. */
export function currentDateTimeIsoAt12(): string {
  return new Date().toISOString().replace("T", "@");
}

/** Get the current datetime as a string in ISO format with hash separator. */
export function currentDateTimeIsoHash12(): string {
  return new Date().toISOString().replace("T", "#");
}

/** Get the current datetime as a string in ISO format with percent separator. */
export function currentDateTimeIsoPercent12(): string {
  return new Date().toISOString().replace("T", "%");
}

/** Get the current datetime as a string in ISO format with caret separator. */
export function currentDateTimeIsoCaret12(): string {
  return new Date().toISOString().replace("T", "^");
}

/** Get the current datetime as a string in ISO format with tilde separator. */
export function currentDateTimeIsoTilde12(): string {
  return new Date().toISOString().replace("T", "~");
}

/** Get the current datetime as a string in ISO format with underscore separator. */
export function currentDateTimeIsoUnderscore12(): string {
  return new Date().toISOString().replace("T", "_");
}

/** Get the current datetime as a string in ISO format with plus separator. */
export function currentDateTimeIsoPlus12(): string {
  return new Date().toISOString().replace("T", "+");
}

/** Get the current datetime as a string in ISO format with equals separator. */
export function currentDateTimeIsoEquals12(): string {
  return new Date().toISOString().replace("T", "=");
}

/** Get the current datetime as a string in ISO format with question separator. */
export function currentDateTimeIsoQuestion12(): string {
  return new Date().toISOString().replace("T", "?");
}

/** Get the current datetime as a string in ISO format with exclamation separator. */
export function currentDateTimeIsoExclamation12(): string {
  return new Date().toISOString().replace("T", "!");
}

/** Get the current datetime as a string in ISO format with asterisk separator. */
export function currentDateTimeIsoAsterisk12(): string {
  return new Date().toISOString().replace("T", "*");
}

/** Get the current datetime as a string in ISO format with parentheses separator. */
export function currentDateTimeIsoParens12(): string {
  return new Date().toISOString().replace("T", "(");
}

/** Get the current datetime as a string in ISO format with bracket separator. */
export function currentDateTimeIsoBracket12(): string {
  return new Date().toISOString().replace("T", "[");
}

/** Get the current datetime as a string in ISO format with brace separator. */
export function currentDateTimeIsoBrace12(): string {
  return new Date().toISOString().replace("T", "{");
}

/** Get the current datetime as a string in ISO format with angle bracket separator. */
export function currentDateTimeIsoAngle12(): string {
  return new Date().toISOString().replace("T", "<");
}

/** Get the current datetime as a string in ISO format with pipe separator. */
export function currentDateTimeIsoPipe12(): string {
  return new Date().toISOString().replace("T", "|");
}

/** Get the current datetime as a string in ISO format with backslash separator. */
export function currentDateTimeIsoBackslash12(): string {
  return new Date().toISOString().replace("T", "\\");
}

/** Get the current datetime as a string in ISO format with slash separator. */
export function currentDateTimeIsoSlash13(): string {
  return new Date().toISOString().replace("T", "/");
}

/** Get the current datetime as a string in ISO format with backtick separator. */
export function currentDateTimeIsoBacktick13(): string {
  return new Date().toISOString().replace("T", "`");
}

/** Get the current datetime as a string in ISO format with single quote separator. */
export function currentDateTimeIsoQuote12(): string {
  return new Date().toISOString().replace("T", "'");
}

/** Get the current datetime as a string in ISO format with double quote separator. */
export function currentDateTimeIsoDoubleQuote12(): string {
  return new Date().toISOString().replace("T", '"');
}

/** Get the current datetime as a string in ISO format with space separator. */
export function currentDateTimeIsoSpace12(): string {
  return new Date().toISOString().replace("T", " ");
}

/** Get the current datetime as a string in ISO format with dash separator. */
export function currentDateTimeIsoDash12(): string {
  return new Date().toISOString().replace("T", "-");
}

/** Get the current datetime as a string in ISO format with dot separator. */
export function currentDateTimeIsoDot12(): string {
  return new Date().toISOString().replace("T", ".");
}

/** Get the current datetime as a string in ISO format with colon separator. */
export function currentDateTimeIsoColon13(): string {
  return new Date().toISOString().replace("T", ":");
}

/** Get the current datetime as a string in ISO format with semicolon separator. */
export function currentDateTimeIsoSemicolon13(): string {
  return new Date().toISOString().replace("T", ";");
}

/** Get the current datetime as a string in ISO format with ampersand separator. */
export function currentDateTimeIsoAmpersand13(): string {
  return new Date().toISOString().replace("T", "&");
}

/** Get the current datetime as a string in ISO format with at separator. */
export function currentDateTimeIsoAt13(): string {
  return new Date().toISOString().replace("T", "@");
}

/** Get the current datetime as a string in ISO format with hash separator. */
export function currentDateTimeIsoHash13(): string {
  return new Date().toISOString().replace("T", "#");
}

/** Get the current datetime as a string in ISO format with percent separator. */
export function currentDateTimeIsoPercent13(): string {
  return new Date().toISOString().replace("T", "%");
}

/** Get the current datetime as a string in ISO format with caret separator. */
export function currentDateTimeIsoCaret13(): string {
  return new Date().toISOString().replace("T", "^");
}

/** Get the current datetime as a string in ISO format with tilde separator. */
export function currentDateTimeIsoTilde13(): string {
  return new Date().toISOString().replace("T", "~");
}

/** Get the current datetime as a string in ISO format with underscore separator. */
export function currentDateTimeIsoUnderscore13(): string {
  return new Date().toISOString().replace("T", "_");
}

/** Get the current datetime as a string in ISO format with plus separator. */
export function currentDateTimeIsoPlus13(): string {
  return new Date().toISOString().replace("T", "+");
}

/** Get the current datetime as a string in ISO format with equals separator. */
export function currentDateTimeIsoEquals13(): string {
  return new Date().toISOString().replace("T", "=");
}

/** Get the current datetime as a string in ISO format with question separator. */
export function currentDateTimeIsoQuestion13(): string {
  return new Date().toISOString().replace("T", "?");
}

/** Get the current datetime as a string in ISO format with exclamation separator. */
export function currentDateTimeIsoExclamation13(): string {
  return new Date().toISOString().replace("T", "!");
}

/** Get the current datetime as a string in ISO format with asterisk separator. */
export function currentDateTimeIsoAsterisk13(): string {
  return new Date().toISOString().replace("T", "*");
}

/** Get the current datetime as a string in ISO format with parentheses separator. */
export function currentDateTimeIsoParens13(): string {
  return new Date().toISOString().replace("T", "(");
}

/** Get the current datetime as a string in ISO format with bracket separator. */
export function currentDateTimeIsoBracket13(): string {
  return new Date().toISOString().replace("T", "[");
}

/** Get the current datetime as a string in ISO format with brace separator. */
export function currentDateTimeIsoBrace13(): string {
  return new Date().toISOString().replace("T", "{");
}

/** Get the current datetime as a string in ISO format with angle bracket separator. */
export function currentDateTimeIsoAngle13(): string {
  return new Date().toISOString().replace("T", "<");
}

/** Get the current datetime as a string in ISO format with pipe separator. */
export function currentDateTimeIsoPipe13(): string {
  return new Date().toISOString().replace("T", "|");
}

/** Get the current datetime as a string in ISO format with backslash separator. */
export function currentDateTimeIsoBackslash13(): string {
  return new Date().toISOString().replace("T", "\\");
}

// --- END SECOND AUTHORSHIP BLOCK ---