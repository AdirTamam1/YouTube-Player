const express = require('express');
const app = express();

const bodyParser = require('body-parser');
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const cors = require('cors');
app.use(cors());

const customEnv = require('custom-env');
customEnv.env(process.env.NODE_ENV, './env');

const mongoose = require('mongoose');
mongoose.connect(process.env.MONGO_CONNECTION_STRING);

app.use((req, res, next) => {
    console.log(`Request: ${req.method} ${req.path}`);
    console.log(`Body: ${JSON.stringify(req.body)}`);
    next();
});
app.use(express.static('./build'));
app.use("/", require('./routes/index'));

app.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT}`);
});
