// start.js — bootstrapper that loads .env BEFORE any imports
import dotenv from 'dotenv';
dotenv.config();

import './server.js';
