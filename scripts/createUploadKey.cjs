/*
 * Crea la clave con la que se firma la app que se sube a Google Play. Se hace
 * una sola vez, y la ejecuta quien guarda la contraseña:
 *
 *   node scripts/createUploadKey.cjs
 *
 * Deja dos archivos en `~/.bintuitive`, fuera del repositorio a propósito: la
 * clave y la contraseña que lee `android/app/build.gradle`. Nunca pisa una clave
 * que ya exista: con otra distinta, Google rechaza las actualizaciones.
 */
const { spawnSync } = require("child_process");
const { existsSync, mkdirSync, readdirSync, writeFileSync } = require("fs");
const { homedir } = require("os");
const { join } = require("path");

const folder = process.env.BINTUITIVE_SIGNING_DIR || join(homedir(), ".bintuitive");
const keystore = join(folder, "upload-key.jks");
const properties = join(folder, "signing.properties");
const ALIAS = "upload";

function stop(message) {
  console.error(`\n${message}\n`);
  process.exit(1);
}

/** El keytool del Java 21 con el que se compila la app (ver CLAUDE.md). */
function findKeytool() {
  const name = process.platform === "win32" ? "keytool.exe" : "keytool";
  const jdks = join(homedir(), ".jdks");
  const homes = [
    process.env.JAVA_HOME,
    ...(existsSync(jdks) ? readdirSync(jdks).map((jdk) => join(jdks, jdk)) : []),
  ].filter(Boolean);
  return homes.map((home) => join(home, "bin", name)).find((path) => existsSync(path));
}

/** Pide un texto sin enseñarlo en pantalla. */
function askHidden(question) {
  return new Promise((resolve) => {
    const { stdin, stdout } = process;
    let value = "";
    stdout.write(question);
    stdin.setRawMode(true);
    stdin.setEncoding("utf8");
    stdin.resume();
    const onData = (chunk) => {
      for (const char of chunk) {
        if (char === "\u0003") {
          stdin.setRawMode(false);
          stop("Cancelado: no se ha creado nada.");
        } else if (char === "\r" || char === "\n") {
          stdin.off("data", onData);
          stdin.setRawMode(false);
          stdin.pause();
          stdout.write("\n");
          resolve(value);
          return;
        } else if (char === "\u007f" || char === "\b") {
          if (value) stdout.write("\b \b");
          value = value.slice(0, -1);
        } else {
          value += char;
          stdout.write("*");
        }
      }
    };
    stdin.on("data", onData);
  });
}

async function main() {
  if (existsSync(keystore) || existsSync(properties)) {
    stop(`Ya hay una clave en ${folder}. No se toca: es la que conoce Google.`);
  }
  const keytool = findKeytool();
  if (!keytool) stop("No encuentro Java 21. Tiene que estar en la carpeta .jdks (ver CLAUDE.md).");
  if (!process.stdin.isTTY) stop("Ejecútalo en una terminal: hay que escribir la contraseña.");

  console.log("\nElige una contraseña y guárdala en tu gestor de contraseñas.");
  console.log("Mínimo 12 caracteres: letras sin tilde, números y signos, sin espacios.\n");
  const password = await askHidden("Contraseña: ");
  // Sin tildes ni espacios: la leen dos programas que no los interpretan igual.
  if (!/^[\x21-\x7e]{12,}$/.test(password)) {
    stop("Esa contraseña no vale. Vuelve a ejecutar el comando y prueba con otra.");
  }
  if ((await askHidden("Repítela:   ")) !== password) {
    stop("No coinciden. Vuelve a ejecutar el comando.");
  }

  mkdirSync(folder, { recursive: true, mode: 0o700 });
  // La contraseña va por el entorno y no como argumento, que se ve en la lista de procesos.
  const result = spawnSync(
    keytool,
    [
      "-genkeypair", "-storetype", "PKCS12", "-keystore", keystore, "-alias", ALIAS,
      "-keyalg", "RSA", "-keysize", "4096", "-validity", "10000",
      "-dname", "CN=BIntuitive, O=AUM Creative Specialists LLC, C=US",
      "-storepass:env", "BINTUITIVE_KEY_PASSWORD",
    ],
    { stdio: "inherit", env: { ...process.env, BINTUITIVE_KEY_PASSWORD: password } },
  );
  if (result.status !== 0) stop("Java no pudo crear la clave.");

  // En este formato la barra invertida se escribe doble.
  const escape = (text) => text.replace(/\\/g, "\\\\");
  writeFileSync(
    properties,
    `storeFile=${escape(keystore)}\nkeyAlias=${ALIAS}\npassword=${escape(password)}\n`,
    { mode: 0o600, flag: "wx" },
  );

  console.log(`\nListo. La clave está en ${folder}`);
  console.log("Guarda una copia de upload-key.jks en un sitio seguro, fuera de este computador.");
  console.log("No la mandes por chat ni por correo, y no la pongas en el proyecto.\n");
}

main();
