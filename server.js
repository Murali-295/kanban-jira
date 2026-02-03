require('dotenv').config();

const express = require('express');
const path = require('path');
const fs = require('fs');

const uploadRouter = require('./routes/upload');
const trelloRouter = require('./routes/trello');
const jiraRouter = require('./routes/jira');

const app = express();
app.use(express.json());

// ensure uploads dir
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

// mount routers
app.use('/upload', uploadRouter);
app.use('/connect/trello', trelloRouter);
app.use('/connect/jira', jiraRouter);

app.get('/', (req, res) => res.send('Kanban AI Starter — alive'));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
