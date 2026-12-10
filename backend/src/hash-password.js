// Prints a bcrypt hash for USERS_JSON. The password is read from the keyboard, not the command line,
// so it does not end up in shell history. Usage: npm run hash-password
import bcrypt from "bcryptjs";
import readline from "node:readline";

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.question("Password to hash: ", async (pw) => {
  rl.close();
  if (!pw || pw.length < 10) {
    console.error("Use at least 10 characters.");
    process.exit(1);
  }
  console.log(await bcrypt.hash(pw, 12));
});
