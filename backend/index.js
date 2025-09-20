const express = require('express');
const path = require('path');
const cors = require('cors');

// MariaDB
const startMariaDB = require('./mariadb-start');
const db = require('./db');

// App setup
const app = express();
const PORT = 5000;

// Routes
const authRoutes = require('./routes/authRoutes');
const {uploadDir} = require("./middleware/upload");
const MatlaRoutes = require('./routes/matlaRoutes');
const fsalaRoutes = require('./routes/fsalaRoutes');
const employeeYRoutes = require('./routes/employeeYRoutes');
const employeeJRoutes = require('./routes/employeeJRoutes');
const employeeHRoutes = require('./routes/employeeHRoutes');

const employeePaymentRoutes = require('./routes/employeePaymentRoutes');
const employee2PaymentRoutes = require('./routes/employee2PaymentRoutes');

const produitRoutes = require('./routes/produitRoutes');
const achatRoutes = require('./routes/achatRoutes');
const stockRoutes = require('./routes/stockRoutes');
const employeeJPaymentRoutes = require('./routes/employeeJPaymentRoutes');
const employeeSummaryRoutes = require('./routes/employeeSummaryRoutes');
const employeeYSummaryRoutes = require('./routes/employeeYSummaryRoutes');
const employeeHSummaryRoutes = require('./routes/employeeHSummaryRoutes');

const employeePresenceRoutes = require('./routes/employeePresenceRoutes');
const presenceSummaryRoutes = require('./routes/employeePresenceSummaryRoutes');
const historyJ = require('./routes/historyJ');
const historyY = require('./routes/historyY');
const historyH = require('./routes/historyH');

const employeeYPaymentRoutes = require('./routes/employeeYPaymentRoutes');
const employeeHPaymentRoutes = require('./routes/employeeHPaymentRoutes');
const retardRoutes = require('./routes/retardRoutes');
// Middleware
app.use(cors());

// Determine safe upload directory
app.use('/uploads', express.static(uploadDir));

app.use(express.json());



// Start MariaDB server (portable)
startMariaDB();

// Wait for MariaDB to boot (adjust 5000ms if needed)
setTimeout(async () => {
    try {
        global.db = db;

        // Register routes
        app.use('/api', authRoutes);
        app.use('/api/matlas', MatlaRoutes);
        app.use('/api/fsala', fsalaRoutes);
        app.use('/api/employee-y', employeeYRoutes);
        app.use('/api/employee-j', employeeJRoutes);
        app.use('/api/employee-h', employeeHRoutes);

        app.use('/api/employeey-payment', employeePaymentRoutes);
        app.use('/api/employeeh-payment', employee2PaymentRoutes);

        app.use('/api/achats', achatRoutes);
        app.use('/api/produits', produitRoutes);
        app.use('/api/stocks', stockRoutes);
        app.use('/api/employee-payments', employeeJPaymentRoutes);
        app.use('/api/employee-summary', employeeSummaryRoutes);
        app.use('/api/employee-y-summary', employeeYSummaryRoutes);
        app.use('/api/employee-h-summary', employeeHSummaryRoutes);

        app.use('/api/presences', employeePresenceRoutes);
        app.use('/api/presence-summaries', presenceSummaryRoutes);
        app.use('/api/employee-y-payments', employeeYPaymentRoutes);
        app.use('/api/employee-h-payments', employeeHPaymentRoutes);

        app.use('/api/history-payments-J', historyJ);
        app.use('/api/history-payments-Y', historyY);
        app.use('/api/history-payments-H', historyH);


        app.use('/api/retards', retardRoutes);

        app.get('/ping', (req, res) => {
            res.send('pong');
        });

        app.listen(PORT, () => {
            console.log(`✅ Express backend running at http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error('❌ MariaDB connection error:', err);
    }
}, 5000);