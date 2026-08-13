/**
 * Razorpay SDK singleton — server-side only.
 *
 * razorpay@2.9.x is a CommonJS package (module.exports = Razorpay).
 * Its declaration file uses `export = Razorpay`, which requires the
 * `import Razorpay = require(...)` form in TypeScript.  The alternative
 * ESM-style `import Razorpay from "razorpay"` resolves to the module
 * wrapper object with `esModuleInterop: true` and causes `new Razorpay()`
 * to receive `undefined` credentials → 401 Authentication failed.
 */

// eslint-disable-next-line @typescript-eslint/no-require-imports
const Razorpay = require("razorpay");

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;

if (!keyId || !keySecret) {
  throw new Error(
    "[razorpay] Missing environment variable(s): " +
      [!keyId && "RAZORPAY_KEY_ID", !keySecret && "RAZORPAY_KEY_SECRET"]
        .filter(Boolean)
        .join(", ") +
      ". Check your .env.local file."
  );
}

// Log key diagnostics at startup (safe — never logs the secret value).
console.log(
  `[razorpay] Initialising with key_id="${keyId}" | key_secret present=${true} | key_secret length=${keySecret.length}`
);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const razorpay: any = new Razorpay({ key_id: keyId, key_secret: keySecret });

export default razorpay;
