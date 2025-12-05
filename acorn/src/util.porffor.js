// Porffor-compatible version of util.js
//
// PORFFOR MIGRATION NOTE:
// The original util.js has a regexpCache that is closed over by wordsRegexp().
// This violates Porffor's "no variables between scopes" constraint.
// For now, we've removed the cache and create a new RegExp each time.
// This is less efficient but maintains the same function signature.
//
// Alternative approaches:
// 1. Use a global cache object (breaks encapsulation)
// 2. Pass cache as parameter (changes function signature)
// 3. Accept the performance trade-off (current approach)

const {hasOwnProperty, toString} = Object.prototype

export const hasOwn = Object.hasOwn || ((obj, propName) => (
  hasOwnProperty.call(obj, propName)
))

export const isArray = Array.isArray || ((obj) => (
  toString.call(obj) === "[object Array]"
))

// Porffor version: No cache to avoid closure
export function wordsRegexp(words) {
  return new RegExp("^(?:" + words.replace(/ /g, "|") + ")$")
}

export function codePointToString(code) {
  // UTF-16 Decoding
  if (code <= 0xFFFF) return String.fromCharCode(code)
  code -= 0x10000
  return String.fromCharCode((code >> 10) + 0xD800, (code & 1023) + 0xDC00)
}

export const loneSurrogate = /[\uD800-\uDFFF]/u
