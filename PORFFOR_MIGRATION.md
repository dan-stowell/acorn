# Acorn to Porffor Migration Notes

This document tracks the migration of Acorn JavaScript parser to Porffor-compatible JavaScript.

## Porffor Constraints (Summary)

Based on https://gist.github.com/dan-stowell/bfc5395bb5952497de050c0f8355f097

**Critical Constraint:**
- **No variables between scopes** (except function arguments and globals) - severely restricts closures

**Other Major Constraints:**
- No `eval()` or `Function()` constructor (AOT compilation)
- No `Proxy` objects
- No dynamic imports or top-level await
- Optional chaining is buggy
- Module exports/imports have limited support
- Async/await and Promises have known bugs

**Supported Features:**
- Variables (var, let, const), functions, classes, control structures
- All major Array and String methods
- Object, Math, Number, Date, RegExp, Collections (Map, Set, etc.)
- Template literals, destructuring, rest/spread, default parameters

## Migration Strategy

We're creating Porffor-compatible versions alongside the original code with `.porffor.js` extensions.
This allows side-by-side testing and gradual migration.

## Phase 1: Zero-Dependency Utilities (COMPLETED ✓)

### 1. whitespace.porffor.js
**Status:** ✓ Complete - No changes needed
**Issues:** None
**Notes:** Pure functions and RegExp constants work fine in Porffor

### 2. scopeflags.porffor.js
**Status:** ✓ Complete - No changes needed
**Issues:** None
**Notes:** Just constants and one pure function - trivial migration

### 3. util.porffor.js
**Status:** ✓ Complete - Modified
**Issues:** Module-level closure in `wordsRegexp()`
**Original Code:**
```javascript
const regexpCache = Object.create(null)
export function wordsRegexp(words) {
  return regexpCache[words] || (regexpCache[words] = new RegExp("^(?:" + words.replace(/ /g, "|") + ")$"))
}
```

**Porffor Solution:**
Removed the cache entirely to avoid closure:
```javascript
export function wordsRegexp(words) {
  return new RegExp("^(?:" + words.replace(/ /g, "|") + ")$")
}
```

**Trade-off:** Less efficient (creates new RegExp each call) but maintains same function signature

**Alternative Approaches:**
1. Use global cache object (breaks encapsulation)
2. Pass cache as parameter (changes function signature)
3. Accept performance trade-off (current approach) ✓

### 4. identifier.porffor.js
**Status:** ✓ Complete - Modified
**Issues:** Module-level RegExp objects closed over by functions
**Original Code:**
```javascript
const nonASCIIidentifierStart = new RegExp("[" + nonASCIIidentifierStartChars + "]")
const nonASCIIidentifier = new RegExp("[" + nonASCIIidentifierStartChars + nonASCIIidentifierChars + "]")

export function isIdentifierStart(code, astral) {
  // ... uses nonASCIIidentifierStart
}
```

**Porffor Solution:**
Moved RegExp creation inside functions:
```javascript
export function isIdentifierStart(code, astral) {
  if (code <= 0xffff) {
    const nonASCIIidentifierStart = new RegExp("[" + nonASCIIidentifierStartChars + "]")
    return code >= 0xaa && nonASCIIidentifierStart.test(String.fromCharCode(code))
  }
  // ...
}
```

**Trade-off:** Creates new RegExp on each call (only for code > 0xaa though, so not as bad as it seems)

**Future Optimization:** Consider caching strategy or global variables

## Common Patterns Discovered

### Pattern 1: Module-level Cache
**Problem:** Module-level variables closed over by functions
**Example:** `regexpCache` in util.js
**Solutions:**
- Remove cache (performance trade-off)
- Use global variable
- Pass cache as parameter

### Pattern 2: Module-level RegExp Objects
**Problem:** RegExp created at module init, used by functions
**Example:** `nonASCIIidentifierStart` in identifier.js
**Solutions:**
- Create inside function (current approach)
- Export as constant (may still have closure issues)
- Use global variable

### Pattern 3: Pure Functions
**Problem:** None!
**Example:** `isNewLine()`, `functionFlags()`
**Solution:** Direct copy - works perfectly

### Pattern 4: Simple Constants
**Problem:** None!
**Example:** SCOPE_* flags, keyword strings
**Solution:** Direct copy - works perfectly

## Testing (COMPLETED ✓)

### Test Suite: test-phase1-utils.js

We've created a comprehensive unit test suite that tests all Phase 1 utilities in parallel - comparing original vs Porffor implementations.

**Test Coverage:**
- **39 tests total** - all passing ✅
- Tests both original and Porffor versions side-by-side
- Verifies identical behavior between implementations
- Documents known differences (e.g., caching vs no caching in `wordsRegexp`)

**Running Tests:**
```bash
npm run test:porffor
```

**Test Results:**
```
Total:  39
Passed: 39 ✓
Failed: 0 ✗

✅ All tests passed!
```

**Test Organization:**
- **whitespace module**: 11 tests (line breaks, newlines, regexes)
- **scopeflags module**: 9 tests (constants and `functionFlags()`)
- **util module**: 9 tests (hasOwn, isArray, wordsRegexp, codePointToString)
- **identifier module**: 10 tests (isIdentifierStart, isIdentifierChar, keywords)

**Key Test Insights:**
1. **Behavioral Equivalence**: All exported functions produce identical results
2. **Documented Differences**: One test explicitly verifies that `wordsRegexp` caches in original but not in Porffor - both still work correctly
3. **Reference vs Value**: Tests check both reference equality (where relevant) and value equality

### Testing Strategy Going Forward

For each migrated file, we:
1. ✅ Create unit tests that call the exported functions directly
2. ✅ Compare outputs between original and Porffor versions
3. ⏳ Verify Porffor version compiles to WASM successfully (future step)
4. ⏳ Performance comparison (where relevant, future step)

## Next Steps: Phase 2

Phase 2 will tackle core infrastructure:
- `tokentype.js` (151 lines) - Token type definitions (mostly data)
- `locutil.js` (38 lines) - Position tracking
- `options.js` (160 lines) - Option parsing

**Expected Challenges:**
- `options.js` likely has more complex object manipulation
- May need to handle default options without closures
- Position tracking might need state management refactoring

## Notes & Observations

1. **Performance vs. Correctness:** We're prioritizing correctness and Porffor compatibility over performance in Phase 1. Optimization can come later.

2. **Function Signatures:** We've maintained the same function signatures wherever possible to make the Porffor versions drop-in compatible.

3. **Comments:** All Porffor files have detailed comments explaining changes and trade-offs.

4. **The Big Challenge Ahead:** The Parser class (`state.js`) and tokenizer (`tokenize.js`) heavily rely on instance state and methods. This will be the real test of whether the Porffor migration is feasible.

## Questions for Future Phases

1. **Class-based architecture:** Can Porffor handle classes with instance variables? Or will we need to convert to pure functional style with explicit state passing?

2. **Parser state:** The parser maintains complex state across many method calls. How to handle this without closures?

3. **Performance:** How much performance are we sacrificing by avoiding caches and creating new RegExps? Is it acceptable?

4. **Testing infrastructure:** Do we need a Porffor-compatible test harness?
