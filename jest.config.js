module.exports = {
  preset: "jest-expo",
  testMatch: ["**/tests/**/*.test.ts"],
  collectCoverageFrom: ["src/**/*.ts", "!src/**/*.d.ts"],
  testPathIgnorePatterns: ["/node_modules/", "/android/", "/ios/"]
};