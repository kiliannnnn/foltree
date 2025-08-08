#!/usr/bin/env node
import { Command } from "commander"
import galaxyCommand from "./commands/galaxy"

const program = new Command()

program
  .name("galaxy")
  .description("CLI tool for Galaxy data extraction")
  .version("0.1.0")

program.addCommand(galaxyCommand)

program.parse()
