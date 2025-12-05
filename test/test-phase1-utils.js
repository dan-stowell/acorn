// Unit tests for Phase 1 Porffor migration utilities
// Tests both original and Porffor versions to ensure compatibility

const assert = require("assert");

// Test both versions
function testBothVersions(moduleName) {
  const original = require(`../acorn/src/${moduleName}.js`);
  const porffor = require(`../acorn/src/${moduleName}.porffor.js`);
  return { original, porffor };
}

console.log("Testing Phase 1 Utility Modules\n");
console.log("================================\n");

let testCount = 0;
let passCount = 0;
let failCount = 0;

function test(name, fn) {
  testCount++;
  try {
    fn();
    passCount++;
    console.log(`✓ ${name}`);
  } catch (e) {
    failCount++;
    console.log(`✗ ${name}`);
    console.log(`  ${e.message}`);
  }
}

// ============================================================================
// WHITESPACE TESTS
// ============================================================================

console.log("\n--- Testing whitespace module ---\n");

const whitespace = testBothVersions("whitespace");

test("isNewLine() - line feed (original)", () => {
  assert.strictEqual(whitespace.original.isNewLine(10), true);
});

test("isNewLine() - line feed (porffor)", () => {
  assert.strictEqual(whitespace.porffor.isNewLine(10), true);
});

test("isNewLine() - carriage return (both)", () => {
  assert.strictEqual(whitespace.original.isNewLine(13), true);
  assert.strictEqual(whitespace.porffor.isNewLine(13), true);
});

test("isNewLine() - line separator U+2028 (both)", () => {
  assert.strictEqual(whitespace.original.isNewLine(0x2028), true);
  assert.strictEqual(whitespace.porffor.isNewLine(0x2028), true);
});

test("isNewLine() - paragraph separator U+2029 (both)", () => {
  assert.strictEqual(whitespace.original.isNewLine(0x2029), true);
  assert.strictEqual(whitespace.porffor.isNewLine(0x2029), true);
});

test("isNewLine() - space is not newline (both)", () => {
  assert.strictEqual(whitespace.original.isNewLine(32), false);
  assert.strictEqual(whitespace.porffor.isNewLine(32), false);
});

test("nextLineBreak() - finds LF (both)", () => {
  const code = "hello\nworld";
  assert.strictEqual(whitespace.original.nextLineBreak(code, 0), 6);
  assert.strictEqual(whitespace.porffor.nextLineBreak(code, 0), 6);
});

test("nextLineBreak() - finds CRLF as single break (both)", () => {
  const code = "hello\r\nworld";
  assert.strictEqual(whitespace.original.nextLineBreak(code, 0), 7);
  assert.strictEqual(whitespace.porffor.nextLineBreak(code, 0), 7);
});

test("nextLineBreak() - returns -1 when no break found (both)", () => {
  const code = "hello world";
  assert.strictEqual(whitespace.original.nextLineBreak(code, 0), -1);
  assert.strictEqual(whitespace.porffor.nextLineBreak(code, 0), -1);
});

test("lineBreak regex exists (both)", () => {
  assert.ok(whitespace.original.lineBreak instanceof RegExp);
  assert.ok(whitespace.porffor.lineBreak instanceof RegExp);
});

test("lineBreakG regex exists and is global (both)", () => {
  assert.ok(whitespace.original.lineBreakG instanceof RegExp);
  assert.ok(whitespace.porffor.lineBreakG instanceof RegExp);
  assert.strictEqual(whitespace.original.lineBreakG.global, true);
  assert.strictEqual(whitespace.porffor.lineBreakG.global, true);
});

// ============================================================================
// SCOPEFLAGS TESTS
// ============================================================================

console.log("\n--- Testing scopeflags module ---\n");

const scopeflags = testBothVersions("scopeflags");

test("SCOPE_TOP constant (both)", () => {
  assert.strictEqual(scopeflags.original.SCOPE_TOP, 1);
  assert.strictEqual(scopeflags.porffor.SCOPE_TOP, 1);
});

test("SCOPE_FUNCTION constant (both)", () => {
  assert.strictEqual(scopeflags.original.SCOPE_FUNCTION, 2);
  assert.strictEqual(scopeflags.porffor.SCOPE_FUNCTION, 2);
});

test("SCOPE_ASYNC constant (both)", () => {
  assert.strictEqual(scopeflags.original.SCOPE_ASYNC, 4);
  assert.strictEqual(scopeflags.porffor.SCOPE_ASYNC, 4);
});

test("SCOPE_VAR combined constant (both)", () => {
  assert.strictEqual(scopeflags.original.SCOPE_VAR, 1 | 2 | 256);
  assert.strictEqual(scopeflags.porffor.SCOPE_VAR, 1 | 2 | 256);
});

test("functionFlags() - sync non-generator (both)", () => {
  assert.strictEqual(scopeflags.original.functionFlags(false, false), 2);
  assert.strictEqual(scopeflags.porffor.functionFlags(false, false), 2);
});

test("functionFlags() - async non-generator (both)", () => {
  assert.strictEqual(scopeflags.original.functionFlags(true, false), 2 | 4);
  assert.strictEqual(scopeflags.porffor.functionFlags(true, false), 2 | 4);
});

test("functionFlags() - sync generator (both)", () => {
  assert.strictEqual(scopeflags.original.functionFlags(false, true), 2 | 8);
  assert.strictEqual(scopeflags.porffor.functionFlags(false, true), 2 | 8);
});

test("functionFlags() - async generator (both)", () => {
  assert.strictEqual(scopeflags.original.functionFlags(true, true), 2 | 4 | 8);
  assert.strictEqual(scopeflags.porffor.functionFlags(true, true), 2 | 4 | 8);
});

test("BIND_VAR constant (both)", () => {
  assert.strictEqual(scopeflags.original.BIND_VAR, 1);
  assert.strictEqual(scopeflags.porffor.BIND_VAR, 1);
});

// ============================================================================
// UTIL TESTS
// ============================================================================

console.log("\n--- Testing util module ---\n");

const util = testBothVersions("util");

test("hasOwn() - existing property (both)", () => {
  const obj = { foo: 42 };
  assert.strictEqual(util.original.hasOwn(obj, "foo"), true);
  assert.strictEqual(util.porffor.hasOwn(obj, "foo"), true);
});

test("hasOwn() - missing property (both)", () => {
  const obj = { foo: 42 };
  assert.strictEqual(util.original.hasOwn(obj, "bar"), false);
  assert.strictEqual(util.porffor.hasOwn(obj, "bar"), false);
});

test("isArray() - array (both)", () => {
  assert.strictEqual(util.original.isArray([1, 2, 3]), true);
  assert.strictEqual(util.porffor.isArray([1, 2, 3]), true);
});

test("isArray() - not array (both)", () => {
  assert.strictEqual(util.original.isArray({ length: 3 }), false);
  assert.strictEqual(util.porffor.isArray({ length: 3 }), false);
});

test("wordsRegexp() - creates regex (both)", () => {
  const orig = util.original.wordsRegexp("foo bar baz");
  const porf = util.porffor.wordsRegexp("foo bar baz");
  assert.ok(orig instanceof RegExp);
  assert.ok(porf instanceof RegExp);
  assert.strictEqual(orig.test("foo"), true);
  assert.strictEqual(porf.test("foo"), true);
  assert.strictEqual(orig.test("bar"), true);
  assert.strictEqual(porf.test("bar"), true);
  assert.strictEqual(orig.test("quux"), false);
  assert.strictEqual(porf.test("quux"), false);
});

test("wordsRegexp() - different behavior note: caching vs no caching", () => {
  // Original caches, Porffor doesn't - but they should produce equivalent results
  const orig1 = util.original.wordsRegexp("foo bar");
  const orig2 = util.original.wordsRegexp("foo bar");
  const porf1 = util.porffor.wordsRegexp("foo bar");
  const porf2 = util.porffor.wordsRegexp("foo bar");

  // Original returns same object (cached)
  assert.strictEqual(orig1 === orig2, true, "Original should cache");
  // Porffor returns different objects (no cache)
  assert.strictEqual(porf1 === porf2, false, "Porffor should NOT cache");
  // But both should work the same
  assert.strictEqual(porf1.test("foo"), true);
  assert.strictEqual(porf2.test("bar"), true);
});

test("codePointToString() - ASCII (both)", () => {
  assert.strictEqual(util.original.codePointToString(65), "A");
  assert.strictEqual(util.porffor.codePointToString(65), "A");
});

test("codePointToString() - BMP (both)", () => {
  assert.strictEqual(util.original.codePointToString(0x2764), "❤");
  assert.strictEqual(util.porffor.codePointToString(0x2764), "❤");
});

test("codePointToString() - astral (emoji) (both)", () => {
  const orig = util.original.codePointToString(0x1F600);
  const porf = util.porffor.codePointToString(0x1F600);
  assert.strictEqual(orig, porf);
  assert.strictEqual(orig.length, 2); // Surrogate pair
});

// ============================================================================
// IDENTIFIER TESTS
// ============================================================================

console.log("\n--- Testing identifier module ---\n");

const identifier = testBothVersions("identifier");

test("isIdentifierStart() - dollar sign (both)", () => {
  assert.strictEqual(identifier.original.isIdentifierStart(36), true);
  assert.strictEqual(identifier.porffor.isIdentifierStart(36), true);
});

test("isIdentifierStart() - underscore (both)", () => {
  assert.strictEqual(identifier.original.isIdentifierStart(95), true);
  assert.strictEqual(identifier.porffor.isIdentifierStart(95), true);
});

test("isIdentifierStart() - uppercase letter (both)", () => {
  assert.strictEqual(identifier.original.isIdentifierStart(65), true); // A
  assert.strictEqual(identifier.porffor.isIdentifierStart(65), true);
});

test("isIdentifierStart() - lowercase letter (both)", () => {
  assert.strictEqual(identifier.original.isIdentifierStart(97), true); // a
  assert.strictEqual(identifier.porffor.isIdentifierStart(97), true);
});

test("isIdentifierStart() - digit not allowed (both)", () => {
  assert.strictEqual(identifier.original.isIdentifierStart(48), false); // 0
  assert.strictEqual(identifier.porffor.isIdentifierStart(48), false);
});

test("isIdentifierChar() - dollar sign (both)", () => {
  assert.strictEqual(identifier.original.isIdentifierChar(36), true);
  assert.strictEqual(identifier.porffor.isIdentifierChar(36), true);
});

test("isIdentifierChar() - digit allowed (both)", () => {
  assert.strictEqual(identifier.original.isIdentifierChar(48), true); // 0
  assert.strictEqual(identifier.porffor.isIdentifierChar(48), true);
});

test("isIdentifierChar() - uppercase letter (both)", () => {
  assert.strictEqual(identifier.original.isIdentifierChar(65), true); // A
  assert.strictEqual(identifier.porffor.isIdentifierChar(65), true);
});

test("reservedWords object exists (both)", () => {
  assert.ok(identifier.original.reservedWords);
  assert.ok(identifier.porffor.reservedWords);
  assert.strictEqual(typeof identifier.original.reservedWords[5], "string");
  assert.strictEqual(typeof identifier.porffor.reservedWords[5], "string");
});

test("keywords object exists (both)", () => {
  assert.ok(identifier.original.keywords);
  assert.ok(identifier.porffor.keywords);
  assert.ok(identifier.original.keywords[5].includes("function"));
  assert.ok(identifier.porffor.keywords[5].includes("function"));
});

// ============================================================================
// SUMMARY
// ============================================================================

console.log("\n================================");
console.log("Test Summary");
console.log("================================");
console.log(`Total:  ${testCount}`);
console.log(`Passed: ${passCount} ✓`);
console.log(`Failed: ${failCount} ✗`);

if (failCount > 0) {
  console.log("\n❌ Some tests failed!");
  process.exit(1);
} else {
  console.log("\n✅ All tests passed!");
  process.exit(0);
}
