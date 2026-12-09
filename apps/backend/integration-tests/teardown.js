const fs = require("fs")

// Removes the folder the tests uploaded files to (TEST_UPLOAD_DIR, set in
// jest.config.js)
module.exports = async () => {
  const dir = process.env.TEST_UPLOAD_DIR
  if (dir) {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}
