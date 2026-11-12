/** The wall clock. In server components, call it only after request-time data has loaded (e.g. `connection()`). */
export function realNow(): Date {
  return new Date();
}
