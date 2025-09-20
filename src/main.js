const { app, BrowserWindow } = require("electron");
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");


function isActivated() {
  const localAppData = process.env.LOCALAPPDATA;
  if (!localAppData) return false;

  const flagPath = path.join(localAppData, "elc-app", "activator.flag");
  return fs.existsSync(flagPath);
}
// -- Utility: Get embedded node path if needed
function getNodePath() {
  const nodePath = app.isPackaged
      ? path.join(process.resourcesPath, "nodejs", "node.exe")
      : path.join(__dirname, "..", "nodejs", "node.exe");

  if (!fs.existsSync(nodePath)) {
    throw new Error("❌ node.exe not found at: " + nodePath);
  }
  return nodePath;
}

// -- Start MariaDB silently
function startMariaDB() {
  return new Promise((resolve) => {
    const baseDir = app.isPackaged
        ? path.join(process.resourcesPath, "mariadb")
        : path.join(__dirname, "..", "mariadb");

    const binDir = path.join(baseDir, "bin");
    const dataDir = path.join(baseDir, "data");
    const mysqld = path.join(binDir, "mysqld.exe");

    if (!fs.existsSync(mysqld)) {
      console.error("❌ mysqld.exe not found:", mysqld);
      return resolve(false);
    }

    const args = [
      "--console",
      `--basedir=${baseDir}`,
      `--datadir=${dataDir}`,
      "--port=3307",
    ];

    const subprocess = spawn(mysqld, args, {
      detached: true,
      stdio: "ignore",
    });

    subprocess.unref();
    console.log("✅ MariaDB is starting in background");
    resolve(true);
  });
}

// -- Start backend executable (native compiled)
function startBackend() {
  return new Promise((resolve) => {
    const backendExePath = app.isPackaged
        ? path.join(process.resourcesPath, "backend.exe")
        : path.join(__dirname, "..", "backend.exe");

    if (!fs.existsSync(backendExePath)) {
      console.error("❌ backend.exe not found at:", backendExePath);
      return resolve(false);
    }

    const outLogPath = path.join(app.getPath("userData"), "backend-out.log");
    const errLogPath = path.join(app.getPath("userData"), "backend-err.log");

    const outLog = fs.openSync(outLogPath, "a");
    const errLog = fs.openSync(errLogPath, "a");

    const uploadDir = path.join(app.getPath("userData"), "uploads");

    const subprocess = spawn(backendExePath, {
      env: {
        ...process.env,
        UPLOAD_DIR: uploadDir,
      },
      detached: true,
      stdio: ["ignore", outLog, errLog],
    });

    subprocess.on("error", (err) => {
      console.error("❌ Failed to start backend.exe:", err.message);
      resolve(false);
    });

    subprocess.unref();
    console.log("✅ backend.exe started from:", backendExePath);

    setTimeout(() => {
      const errContent = fs.existsSync(errLogPath)
          ? fs.readFileSync(errLogPath, "utf-8")
          : "";

      if (errContent.includes("EADDRINUSE")) {
        console.warn("⚠️ Backend port already in use. Assuming it's already running.");
      }

      resolve(true);
    }, 1500);
  });
}

// -- Create the main application window
function createWindow(backendOK, mariadbOK) {
  const indexPath = path.join(
      app.isPackaged ? process.resourcesPath : path.join(__dirname, ".."),
      "frontend",
      "index.html"
  );

  const win = new BrowserWindow({
    width: 1920,
    height: 1080,
    fullscreen: false,
    frame: true,
    fullscreenable: true,
    icon: path.join(__dirname, "../assets/logo.ico"),
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
    },
  });
// -- Activation Check
  function isActivated() {
    const localAppData = process.env.LOCALAPPDATA;
    const flagPath = path.join(localAppData, "elc-app", "activator.flag");

    return fs.existsSync(flagPath);
  }

  if (fs.existsSync(indexPath)) {
    win.loadFile(indexPath).then(() => {
      if (!backendOK || !mariadbOK) {
        const warnMsg = `
          <div style="padding: 1em; background: #333; color: #ffc107; font-family: sans-serif;">
            ${!backendOK ? "⚠️ Backend failed to start.<br>" : ""}
            ${!mariadbOK ? "⚠️ MariaDB failed to start.<br>" : ""}
          </div>
        `;
        win.webContents.executeJavaScript(`
          document.body.insertAdjacentHTML('afterbegin', \`${warnMsg}\`);
        `);
      }
    });
  } else {
    const errorHtml = `
      <html>
        <body style="font-family: sans-serif; background-color: #1e1e1e; color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0;">
          <h1 style="color: #f77;">⚠️ Frontend Not Found</h1>
          <p>Expected file:</p>
          <code style="color: #ffa;">${indexPath.replace(/\\/g, "/")}</code>
          ${!backendOK || !mariadbOK ? `
            <div style="margin-top: 2em; color: #ffc107;">
              ${!backendOK ? "⚠️ Backend failed to start.<br>" : ""}
              ${!mariadbOK ? "⚠️ MariaDB failed to start.<br>" : ""}
            </div>` : ""}
        </body>
      </html>
    `;
    win.loadURL("data:text/html;charset=utf-8," + encodeURIComponent(errorHtml));
  }
}
app.whenReady().then(async () => {
  console.log("🚀 App is ready");

  if (!isActivated()) {
    const win = new BrowserWindow({
      width: 480,
      height: 320,
      resizable: false,
      autoHideMenuBar: true,
      icon: path.join(__dirname, "../assets/logo.ico"),
      title: "Couture dominosoft",
      webPreferences: {
        contextIsolation: true,
      },
    });


    const messageHTML = `
    <html>
  <head>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500&display=swap" rel="stylesheet">
    <style>
      body {
        background: #1a1a2e;
        color: white;
        font-family: 'Poppins', sans-serif;
        margin: 0;
        padding: 20px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 100%;
        box-sizing: border-box;
      }
      .container {
        background: rgba(255, 255, 255, 0.05);
        border-radius: 12px;
        padding: 20px;
        width: 100%;
        max-width: 300px;
        text-align: center;
        border: 1px solid rgba(255, 255, 255, 0.1);
      }
      .icon {
        font-size: 40px;
        color: #ff6b6b;
        margin-bottom: 10px;
      }
      h2 {
        color: #ff6b6b;
        font-size: 18px;
        margin: 0 0 8px 0;
      }
      p {
        font-size: 13px;
        margin: 0 0 15px 0;
        line-height: 1.4;
      }
      .contact-btn {
        background: #ff6b6b;
        color: white;
        text-decoration: none;
        padding: 8px 16px;
        border-radius: 20px;
        font-size: 12px;
        display: inline-block;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="icon">🔒</div>
      <h2>Activation Required</h2>
      <p>Contact Dominosoft to activate this application.</p>
      <a href="#" class="contact-btn">Contact Support</a>
    </div>
  </body>
</html>
  `;

    win.loadURL("data:text/html;charset=utf-8," + encodeURIComponent(messageHTML));
    return;  // 👈 Prevent app from continuing
  }


  const [mariadbOK, backendOK] = await Promise.all([
    startMariaDB(),
    startBackend(),
  ]);

  console.log(`MariaDB Ok: ${mariadbOK}, Backend Ok: ${backendOK}`);

  createWindow(backendOK, mariadbOK);

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow(backendOK, mariadbOK);
    }
  });
});
