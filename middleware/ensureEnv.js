const fs = require("node:fs")
const path = require("node:path")
const crypto = require("node:crypto")

const { logEvents } = require("./logEvents")

const envPath = path.join(__dirname, "..", ".env")

function ensureEnv() {
  if (!fs.existsSync(envPath)) {
    const body =
      "ACCESS_TOKEN_SECRET=" +
      crypto.randomBytes(64).toString("hex") +
      "\nREFRESH_TOKEN_SECRET=" +
      crypto.randomBytes(64).toString("hex") +
      "\nsalt=12\n"
    fs.writeFileSync(envPath, body, { mode: 0o600 })
    logEvents(".env created")
  }

  require("dotenv").config({ path: envPath })

  if (!process.env.ACCESS_TOKEN_SECRET || !process.env.REFRESH_TOKEN_SECRET) {
    throw new Error("JWT secrets missing after env load")
  }
}

module.exports = { ensureEnv }
