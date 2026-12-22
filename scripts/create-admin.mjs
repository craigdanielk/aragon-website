// Prints the SQL that creates (or resets) a review desk account.
//   node scripts/create-admin.mjs you@example.com "Your Name" [owner|editor]
// The password is asked for here and never leaves this machine: the SQL holds
// only a one-way hash. Run the SQL as the database owner. Needs Node 22.18+.
import { deriveVerifier, verifierHash } from "../src/lib/aragon/password.ts";

const [email, name, role = "owner"] = process.argv.slice(2);
if (!email?.includes("@") || !name || !["owner", "editor"].includes(role)) {
  console.error('Usage: node scripts/create-admin.mjs you@example.com "Your Name" [owner|editor]');
  process.exit(1);
}

function ask(question) {
  const { stdin, stderr } = process;
  stderr.write(question);
  return new Promise((resolve) => {
    let typed = "";
    const done = () => {
      stdin.off("data", onData).off("end", done);
      if (stdin.isTTY) stdin.setRawMode(false);
      stdin.pause();
      stderr.write("\n");
      resolve(typed);
    };
    const onData = (chunk) => {
      for (const key of chunk) {
        if (key === "\r" || key === "\n") return done();
        if (key === "\u0003") process.exit(130);
        typed = key === "\u007f" ? typed.slice(0, -1) : typed + key;
      }
    };
    if (stdin.isTTY) stdin.setRawMode(true); // Hides what is typed.
    stdin.setEncoding("utf8").on("data", onData).on("end", done).resume();
  });
}

const password = await ask("Password (12 characters or more, not shown): ");
if (password.length < 12 || password.length > 200) {
  console.error("Use between 12 and 200 characters.");
  process.exit(1);
}
if (process.stdin.isTTY && (await ask("The same again: ")) !== password) {
  console.error("Those did not match.");
  process.exit(1);
}

const quote = (value) => `'${value.replaceAll("'", "''")}'`;
const hash = verifierHash(await deriveVerifier(email, password));
console.log(`select public.aragon_set_admin_user(${[email.trim().toLowerCase(), name, role, hash].map(quote).join(", ")});`);
