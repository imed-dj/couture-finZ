const { app } = require("electron");
const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");
const net = require("net");

// ✅ Wait until MariaDB server is ready to accept connections
function waitForMariaDB(port = 3307, timeout = 5000) {
    return new Promise((resolve) => {
        const start = Date.now();

        const tryConnect = () => {
            const socket = net.createConnection(port, "127.0.0.1");

            socket.on("connect", () => {
                socket.end();
                resolve(true);
            });

            socket.on("error", () => {
                if (Date.now() - start > timeout) {
                    resolve(false);
                } else {
                    setTimeout(tryConnect, 300);
                }
            });
        };

        tryConnect();
    });
}

async function startMariaDB() {
    const isProd = app && app.isPackaged;

    const baseDir = isProd
        ? path.join(process.resourcesPath, "mariadb")
        : path.join(__dirname, "..", "mariadb");

    const binDir = path.join(baseDir, "bin");
    const dataDir = path.join(baseDir, "data");
    const mysqldPath = path.join(binDir, "mysqld.exe");

    if (!fs.existsSync(mysqldPath)) {
        console.error("❌ mysqld.exe not found at", mysqldPath);
        return false;
    }

    if (!fs.existsSync(dataDir)) {
        console.log("📁 Creating MariaDB data directory:", dataDir);
        fs.mkdirSync(dataDir, { recursive: true });
    }

    console.log("✅ Starting MariaDB from:", mysqldPath);
    const myIniPath = path.join(baseDir, "my.ini");


                         const args = [
                            '--defaults-file=${myIniPath}',
                             "--console",
                             '--basedir=${baseDir}',
                             '--datadir=${dataDir}',
                             "--port=3307",
                         ];
    /*

                                  const args = [
                                        `--defaults-file=${myIniPath}`,
                                        '--console',
                                        `--basedir=${baseDir}`,
                                        `--datadir=${dataDir}`,
                                        '--port=3307',
                                    ];


*/
    const mariaProcess = spawn(mysqldPath, args, {
        detached: true,
        stdio: "ignore", // use "inherit" to show logs
    });

    mariaProcess.unref();

    console.log("⏳ Waiting for MariaDB to become available...");
    const ready = await waitForMariaDB(3307, 10000);

    if (ready) {
        console.log("✅ MariaDB is ready and accepting connections!");
    } else {
        console.error("❌ MariaDB did not start in time or port is blocked");
    }

    return ready;
}

module.exports = startMariaDB;