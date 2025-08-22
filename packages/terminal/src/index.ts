#!/usr/bin/env node
import { Command } from "commander"
import userCommand from "./commands/user"

const program = new Command()

program
  .name("galaxy")
  .description("CLI tool for Galaxy")
  .version("0.1.0")

program.addCommand(userCommand);

program.parse()
