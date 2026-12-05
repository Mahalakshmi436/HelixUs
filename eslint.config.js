const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    rules: {
      "import/namespace": "off",
    },
  },
  {
    ignores: ["dist/**", "node_modules/**", ".agents/**"],
  },
]);
