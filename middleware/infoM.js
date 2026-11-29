//get Miner path

const fs = require("node:fs")
const fsPromises = require("node:fs").promises
const path = require("node:path")
const winsc = require("winsc")
const semver = require("semver")
const fetch = require("node-fetch")
const { afterUntil, beforeUntil, inBetween } = require("./forMiner/tools.js")
const { smName, osN } = require("./checkOs.js")
//Declaration

//Functions
const wDir = async () => {
  if (osN() == "linux") {
    if (!fs.existsSync("/etc/systemd/system/ccx-mining.service")) {
      console.log("file doesn't exist")
    } else {
      try {
        const data = await fsPromises.readFile("/etc/systemd/system/ccx-mining.service", "utf8")
        const begin = data.search("ExecStart=")
        if (!begin) {
          console.log("can't find path")
        } else {
          //const { afterUntil, beforeUntil } = require('./tools.js');
          let wdir = afterUntil(data, "WorkingDirectory=", "\n")
          wdir = wdir.charAt(wdir.length - 1) != "/" ? wdir + "/" : wdir
          return wdir
        }
      } catch (err) {
        console.error(err)
      }
    }
  } else if (osN() == "win") {
    //for Windows, xml file with its Path
    try {
      const miningDetails = await winsc.details(smName(osN()))
      const wdir = `${inBetween(miningDetails.exePath, '.exe" "', ".xml")}.xml`
      return wdir
    } catch (err) {
      console.error(err)
    }
  } else {
    console.log("OS unknown, file doesn't exist")
  }
}

const mPath = async () => {
  if (osN() == "linux") {
    if (!fs.existsSync("/etc/systemd/system/ccx-mining.service")) {
      console.log("file doesn't exist")
    } else {
      try {
        const data = await fsPromises.readFile("/etc/systemd/system/ccx-mining.service", "utf8")
        const begin = data.search("ExecStart=")
        if (!begin) {
          console.log("can't find path")
        } else {
          //const { afterUntil, beforeUntil } = require('./tools.js');
          const mpath = afterUntil(data, "ExecStart=", "\n")
          return mpath
        }
      } catch (err) {
        console.error(err)
      }
    }
  } else if (osN() == "win") {
    //for Windows, xml file with its Path
    try {
      const miningDetails = await winsc.details(smName(osN()))
      const mpath = `${inBetween(miningDetails.exePath, '.exe" "', ".xml")}.xml`
      return mpath
    } catch (err) {
      console.error(err)
    }
  } else {
    console.log("OS unknown, file doesn't exist")
  }
}

module.exports = { wDir, mPath }
