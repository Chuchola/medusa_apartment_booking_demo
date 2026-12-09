const os = require("os");
const path = require("path");
const { loadEnv } = require("@medusajs/utils");
loadEnv("test", process.cwd());

// Files the tests upload go here (see medusa-config.ts), not to ./static;
// integration-tests/teardown.js removes the folder after the run
process.env.TEST_UPLOAD_DIR ??= path.join(
  os.tmpdir(),
  `medusa-test-uploads-${process.pid}`
);

module.exports = {
  transform: {
    "^.+\\.[jt]s$": [
      "@swc/jest",
      {
        jsc: {
          parser: { syntax: "typescript", decorators: true },
        },
      },
    ],
  },
  testEnvironment: "node",
  moduleFileExtensions: ["js", "ts", "json"],
  modulePathIgnorePatterns: ["dist/", "<rootDir>/.medusa/"],
  setupFiles: ["./integration-tests/setup.js"],
  globalTeardown: "./integration-tests/teardown.js",
};

if (process.env.TEST_TYPE === "integration:http") {
  module.exports.testMatch = ["**/integration-tests/http/*.spec.[jt]s"];
} else if (process.env.TEST_TYPE === "integration:modules") {
  module.exports.testMatch = ["**/src/modules/*/__tests__/**/*.[jt]s"];
} else if (process.env.TEST_TYPE === "unit") {
  module.exports.testMatch = ["**/src/**/__tests__/**/*.unit.spec.[jt]s"];
}
