import { Command } from "commander"
import { galaxyGreetings } from "galaxy-core"

const galaxyCommand = new Command("galaxy")

galaxyCommand
  .description("Galaxy test command")
  .option("-n, --name <name>", "your name")
  .action(async (opts) => {
    let name = opts.name || "";
    console.log(galaxyGreetings(name));
  })

export default galaxyCommand
