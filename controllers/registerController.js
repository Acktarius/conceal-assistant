//Copyright © 2022-2025, @Acktarius, All Rights Reserved
const usersDB = {
  users: require("../data/users.json"),
  setUsers: function (data) {
    this.users = data
  },
}
const fsPromises = require("node:fs").promises
const path = require("node:path")
const bcrypt = require("bcrypt")

const { logEvents } = require("../middleware/logEvents")

const validatePassword = (pwd) => {
  if (pwd.length < 12) return "Password must be at least 12 characters."
  if (!/[a-z]/.test(pwd)) return "Password must contain a lowercase letter."
  if (!/[A-Z]/.test(pwd)) return "Password must contain an uppercase letter."
  if (!/[0-9]/.test(pwd)) return "Password must contain a number."
  if (!/[^A-Za-z0-9]/.test(pwd)) return "Password must contain a special character."
  return null
}

const handleNewUser = async (req, res) => {
  // Set security headers
  res.set({
    "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
    Pragma: "no-cache",
    Expires: "0",
    "Surrogate-Control": "no-store",
  })

  const { user, pwd } = req.body
  if (!user || !pwd) return res.status(400).json({ message: "Username and password are required." })
  const pwdError = validatePassword(pwd)
  if (pwdError) return res.status(400).render("register", { erreur: pwdError })
  //check for duplicate in the db
  const duplicate = usersDB.users.find((person) => person.username === user)
  if (duplicate)
    return res.status(409).render("register", { erreur: `conflict: ${user} already exist` }) //conflict
  try {
    //encrypt pwd
    const rounds = Math.max(12, parseInt(process.env.salt, 10) || 12)
    const hashedPwd = await bcrypt.hash(pwd, rounds)
    //store new user
    const newUser = { username: user, password: hashedPwd }
    usersDB.setUsers([...usersDB.users, newUser])
    await fsPromises.writeFile(
      path.join(__dirname, "..", "data", "users.json"),
      JSON.stringify(usersDB.users),
    )
    //console.log(usersDB.users)
    console.log(`success! New user ${user} created`)
    logEvents(`${user} created`)
    res.status(201).redirect("/index")
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

module.exports = { handleNewUser }
