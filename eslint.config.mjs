import nextVitals from "eslint-config-next/core-web-vitals"
import nextTypescript from "eslint-config-next/typescript"

const config = [
  { ignores: [".next/**", "out/**", "next-env.d.ts"] },
  ...nextVitals,
  ...nextTypescript,
  { files: ["scripts/**/*.js"], rules: { "@typescript-eslint/no-require-imports": "off" } },
]

export default config
